const canUseWebAudio = typeof window !== 'undefined' && ('AudioContext' in window || 'webkitAudioContext' in window);
const audioBufferCache = new Map<string, Promise<AudioBuffer | null>>();
let audioContext: AudioContext | null = null;
let silentMediaAudio: HTMLAudioElement | null = null;
let needsUnlock = true;

export type LoopingAudioHandle = {
  stop: () => void;
};

const getAudioContext = (): AudioContext | null => {
  if (!canUseWebAudio) return null;
  if (!audioContext) {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    audioContext = new AudioContextClass();
  }
  return audioContext;
};

const decodeAudioUrl = (url: string): Promise<AudioBuffer | null> => {
  if (audioBufferCache.has(url)) return audioBufferCache.get(url) ?? Promise.resolve(null);

  const promise = fetch(url)
    .then((response) => (response.ok ? response.arrayBuffer() : null))
    .then(async (arrayBuffer) => {
      if (!arrayBuffer) return null;
      const context = getAudioContext();
      if (!context) return null;
      return context.decodeAudioData(arrayBuffer.slice(0));
    })
    .catch(() => null);

  audioBufferCache.set(url, promise);
  return promise;
};

const playActivationBuffer = (context: AudioContext) => {
  const buffer = context.createBuffer(1, Math.max(1, Math.floor(context.sampleRate * 0.25)), context.sampleRate);
  const source = context.createBufferSource();
  const gain = context.createGain();
  gain.gain.value = 0.00001;
  source.buffer = buffer;
  source.connect(gain).connect(context.destination);
  source.start(0);
};

const keepSilentMediaSessionAlive = () => {
  if (typeof Audio === 'undefined') return;
  if (!silentMediaAudio) {
    silentMediaAudio = new Audio('data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA');
    silentMediaAudio.loop = true;
    silentMediaAudio.volume = 0.001;
    silentMediaAudio.preload = 'auto';
  }
  void silentMediaAudio.play().catch(() => undefined);
};

export const unlockAudioEngine = (): Promise<boolean> => {
  const context = getAudioContext();
  if (!context) return Promise.resolve(false);

  try {
    const resumePromise = context.state === 'running' ? Promise.resolve() : context.resume();
    keepSilentMediaSessionAlive();

    return resumePromise
      .then(() => {
        if (context.state !== 'running') return false;
        playActivationBuffer(context);
        needsUnlock = false;
        return true;
      })
      .catch(() => false);
  } catch {
    return Promise.resolve(false);
  }
};

export const installAudioUnlockHandlers = (): (() => void) => {
  if (typeof window === 'undefined') return () => {};

  const unlock = () => {
    void unlockAudioEngine();
  };
  const markNeedsUnlock = () => {
    if (document.visibilityState === 'visible') needsUnlock = true;
  };
  const options: AddEventListenerOptions = { capture: true, passive: true };
  window.addEventListener('touchend', unlock, options);
  window.addEventListener('click', unlock, options);
  window.addEventListener('keydown', unlock, { capture: true });
  window.addEventListener('focus', markNeedsUnlock);
  document.addEventListener('visibilitychange', markNeedsUnlock);

  return () => {
    window.removeEventListener('touchend', unlock, options);
    window.removeEventListener('click', unlock, options);
    window.removeEventListener('keydown', unlock, { capture: true });
    window.removeEventListener('focus', markNeedsUnlock);
    document.removeEventListener('visibilitychange', markNeedsUnlock);
  };
};

export const playBufferedAudio = async (url: string, volume: number, rate = 1): Promise<boolean> => {
  const context = getAudioContext();
  if (!context) return false;
  if (needsUnlock || context.state !== 'running') await unlockAudioEngine();
  if (context.state !== 'running') return false;

  const buffer = await decodeAudioUrl(url);
  if (!buffer) return false;

  return new Promise((resolve) => {
    const source = context.createBufferSource();
    const gain = context.createGain();
    source.buffer = buffer;
    source.playbackRate.value = rate;
    gain.gain.value = volume;
    source.connect(gain).connect(context.destination);
    source.onended = () => resolve(true);
    try {
      source.start();
    } catch {
      resolve(false);
    }
  });
};

export const startLoopingBufferedAudio = async (url: string, volume: number): Promise<LoopingAudioHandle | null> => {
  const context = getAudioContext();
  if (!context) return null;
  if (needsUnlock || context.state !== 'running') await unlockAudioEngine();
  if (context.state !== 'running') return null;

  const buffer = await decodeAudioUrl(url);
  if (!buffer) return null;

  const source = context.createBufferSource();
  const gain = context.createGain();
  source.buffer = buffer;
  source.loop = true;
  gain.gain.value = volume;
  source.connect(gain).connect(context.destination);

  try {
    source.start();
    return {
      stop: () => {
        try {
          source.stop();
        } catch {
          // The source may already be stopped by the browser.
        }
        source.disconnect();
        gain.disconnect();
      },
    };
  } catch {
    source.disconnect();
    gain.disconnect();
    return null;
  }
};
