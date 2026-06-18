import { useEffect, useRef, useState } from 'react';
import { BallDisplay } from '../components/BallDisplay';
import { HistoryPanel } from '../components/HistoryPanel';
import { fetchTvSession, type TvSessionState } from '../services/tvSessionService';
import { playAfterBallPhraseById, playBingoWinPhraseById, playLocalBallAudio } from '../services/localAudioService';
import { installAudioUnlockHandlers, startLoopingBufferedAudio, type LoopingAudioHandle } from '../services/audioEngine';

export function LinkedTV({ code }: { code: string }) {
  const [session, setSession] = useState<TvSessionState | null>(null);
  const [missing, setMissing] = useState(false);
  const [offline, setOffline] = useState(false);
  const lastEventRef = useRef(0);
  const queueRef = useRef(Promise.resolve());
  const fireworksPlayersRef = useRef<HTMLAudioElement[]>([]);
  const fireworksLoopHandlesRef = useRef<LoopingAudioHandle[]>([]);
  const fireworksAudioRef = useRef<AudioContext | null>(null);
  const fireworksTimerRef = useRef<number | null>(null);

  // Desbloqueo silencioso al hacer cualquier interacción con la página de TV
  useEffect(() => {
    const unlock = () => {
      const audio = new Audio('data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA');
      audio.play().catch(() => {});
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  useEffect(() => installAudioUnlockHandlers(), []);

  const playSessionAudio = (next: TvSessionState) => {
    queueRef.current = queueRef.current
      .catch(() => undefined)
      .then(async () => {
        if (next.audioEvent === 'bingo') {
          if (next.phraseId) await playBingoWinPhraseById(next.phraseId, 1);
          return;
        }

        if (next.currentBall) await playLocalBallAudio(next.currentBall, next.voice, 1);
        if (next.audioEvent === 'ball' && next.phraseId) await playAfterBallPhraseById(next.phraseId, 1);
      });
  };

  const stopFireworksAudio = () => {
    fireworksLoopHandlesRef.current.forEach((handle) => handle.stop());
    fireworksLoopHandlesRef.current = [];
    fireworksPlayersRef.current.forEach((audio) => {
      audio.pause();
      audio.currentTime = 0;
    });
    fireworksPlayersRef.current = [];
    if (fireworksTimerRef.current) {
      window.clearInterval(fireworksTimerRef.current);
      fireworksTimerRef.current = null;
    }
    if (fireworksAudioRef.current) {
      void fireworksAudioRef.current.close();
      fireworksAudioRef.current = null;
    }
  };

  const playFireworkBurst = (context: AudioContext) => {
    const duration = 0.95;
    const buffer = context.createBuffer(1, context.sampleRate * duration, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let index = 0; index < data.length; index += 1) {
      const progress = index / data.length;
      data[index] = (Math.random() * 2 - 1) * Math.pow(1 - progress, 2.2);
    }

    const noise = context.createBufferSource();
    noise.buffer = buffer;

    const filter = context.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 820 + Math.random() * 900;
    filter.Q.value = 0.75;

    const gain = context.createGain();
    const now = context.currentTime;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.42, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    const thump = context.createOscillator();
    const thumpGain = context.createGain();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(76 + Math.random() * 38, now);
    thump.frequency.exponentialRampToValueAtTime(38, now + 0.22);
    thumpGain.gain.setValueAtTime(0.34, now);
    thumpGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);

    noise.connect(filter).connect(gain).connect(context.destination);
    thump.connect(thumpGain).connect(context.destination);
    noise.start(now);
    noise.stop(now + duration);
    thump.start(now);
    thump.stop(now + 0.34);
  };

  const startFireworksAudio = async () => {
    if (fireworksLoopHandlesRef.current.length > 0 || fireworksPlayersRef.current.length > 0 || fireworksAudioRef.current) return;

    const tracks = [
      { src: '/audio/effects/fireworks.mp3?v=1', volume: 0.72 },
      { src: '/audio/effects/crowd-cheers.mp3?v=1', volume: 0.96 },
    ];
    const loopHandles = (await Promise.all(tracks.map((track) => startLoopingBufferedAudio(track.src, track.volume)))).filter(Boolean) as LoopingAudioHandle[];
    if (loopHandles.length > 0) {
      fireworksLoopHandlesRef.current = loopHandles;
      return;
    }

    const players = tracks.map(({ src, volume }) => {
      const audio = new Audio(src);
      audio.loop = true;
      audio.volume = volume;
      audio.preload = 'auto';
      return audio;
    });

    const played = await Promise.all(players.map((audio) => audio.play().then(() => true).catch(() => false)));
    const activePlayers = players.filter((_, index) => played[index]);
    if (activePlayers.length > 0) {
      fireworksPlayersRef.current = activePlayers;
      return;
    }

    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const context = new AudioContextClass();
    fireworksAudioRef.current = context;
    await context.resume().catch(() => undefined);
    playFireworkBurst(context);
    fireworksTimerRef.current = window.setInterval(() => {
      if (fireworksAudioRef.current) playFireworkBurst(fireworksAudioRef.current);
    }, 620);
  };

  useEffect(() => {
    let active = true;
    const load = async () => {
      const result = await fetchTvSession(code);
      if (!active) return;
      setMissing(result.status === 'missing');
      setOffline(result.status === 'offline');
      if (result.status === 'ok') setSession(result.session);
    };
    void load();
    const timer = window.setInterval(load, 1000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [code]);

  useEffect(() => {
    if (!session || session.lastEventId <= lastEventRef.current) return;
    lastEventRef.current = session.lastEventId;
    if (session.audioOutput !== 'tv' && session.audioOutput !== 'both') return;
    playSessionAudio(session);
  }, [session]);

  useEffect(() => {
    if (session?.status === 'bingo_confirmed') {
      void startFireworksAudio();
      return () => stopFireworksAudio();
    }
    stopFireworksAudio();
    return undefined;
  }, [session?.status]);

  if (missing) {
    return <main className="tv-mode"><section className="panel"><h2>Enlace no encontrado</h2><p>Revisa el codigo o genera una nueva pantalla TV desde el telefono.</p></section></main>;
  }

  const isPossibleBingo = session?.status === 'possible_bingo';
  const isConfirmedBingo = session?.status === 'bingo_confirmed';

  return (
    <main className="tv-mode linked-tv">
      <div className="tv-code">Codigo {code}</div>
      {offline && <div className="tv-connection">Reconectando...</div>}
      {session?.audioOutput === 'device' && <div className="tv-connection">Audio configurado en telefono</div>}
      <div className="linked-tv-layout">
        <div className="linked-tv-current">
          <BallDisplay ball={session?.currentBall ?? null} animalito={session?.currentAnimalito ?? ''} label={`Bingo ${session?.mode ?? ''}`} recentBalls={session?.drawnBalls ?? []} />
          {isPossibleBingo && (
            <section className="tv-bingo-review" aria-live="assertive">
              <h1>Posible bingo</h1>
              <p>Juego pausado para confirmar ganador</p>
            </section>
          )}
        </div>
        <HistoryPanel balls={session?.drawnBalls ?? []} />
      </div>
      {isConfirmedBingo && (
        <section className="tv-bingo-overlay tv-bingo-winner" aria-live="assertive">
          <div className="fireworks" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
            <span />
            <span />
          </div>
          <h1>¡Bingo ganador!</h1>
          <p>Tenemos ganador confirmado</p>
        </section>
      )}
    </main>
  );
}
