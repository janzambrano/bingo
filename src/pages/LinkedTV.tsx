import { useEffect, useRef, useState } from 'react';
import { BallDisplay } from '../components/BallDisplay';
import { HistoryPanel } from '../components/HistoryPanel';
import { fetchTvSession, type TvSessionState } from '../services/tvSessionService';
import { playAfterBallPhraseById, playBingoWinPhraseById, playLocalBallAudio } from '../services/localAudioService';

export function LinkedTV({ code }: { code: string }) {
  const [session, setSession] = useState<TvSessionState | null>(null);
  const [missing, setMissing] = useState(false);
  const [offline, setOffline] = useState(false);
  const lastEventRef = useRef(0);
  const queueRef = useRef(Promise.resolve());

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
        </div>
        <HistoryPanel balls={session?.drawnBalls ?? []} />
      </div>
      {isPossibleBingo && (
        <section className="tv-bingo-overlay tv-bingo-review" aria-live="assertive">
          <h1>Posible bingo</h1>
          <p>Juego pausado para confirmar ganador</p>
        </section>
      )}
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
