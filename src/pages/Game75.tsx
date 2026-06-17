import { useCallback, useEffect, useRef, useState } from 'react';
import { BallDisplay } from '../components/BallDisplay';
import { BingoBoard75 } from '../components/BingoBoard75';
import { ControlPanel } from '../components/ControlPanel';
import { HistoryPanel } from '../components/HistoryPanel';
import { PatternSelector } from '../components/PatternSelector';
import { TvLinkPanel } from '../components/TvLinkPanel';
import { getBingo75Letter } from '../core/bingo75';
import { patterns75, type Pattern75 } from '../core/patterns75';
import { getAnimalito, getSpokenAnimalito, type AnimalitosConfig } from '../data/animalitos';
import { useAutoDraw } from '../hooks/useAutoDraw';
import { useBingoGame } from '../hooks/useBingoGame';
import { useSpeech } from '../hooks/useSpeech';
import type { AppSettings } from '../hooks/useSettings';
import { pickAfterBallPhraseId, pickBingoWinPhraseId } from '../services/localAudioService';
import { createTvSession, updateTvSession } from '../services/tvSessionService';

export function Game75({ settings, animalitosConfig }: { settings: AppSettings; animalitosConfig: AnimalitosConfig }) {
  const game = useBingoGame(75);
  const speech = useSpeech(settings);
  const [pattern, setPattern] = useState<Pattern75>(patterns75[0]);
  const [autoPlaying, setAutoPlaying] = useState(false);
  const [tvCode, setTvCode] = useState<string | null>(null);
  const eventIdRef = useRef(0);
  const currentAnimalito = game.state.currentBall ? `${getBingo75Letter(game.state.currentBall)}-${game.state.currentBall}, ${getAnimalito(game.state.currentBall, animalitosConfig)}` : '';
  const statusLabel = game.state.status === 'possible_bingo' ? 'Pausado por posible bingo' : game.state.status === 'bingo_confirmed' ? 'Bingo ganador confirmado' : null;

  useEffect(() => {
    let active = true;
    createTvSession(75).then((session) => { if (active) setTvCode(session?.code ?? null); });
    return () => { active = false; };
  }, []);

  const publishTv = useCallback((ball: number | null, animalito: string, drawnBalls: number[], status: string, phraseId: number | null, audioEvent: 'ball' | 'bingo' | null = null, isNewEvent = false) => {
    if (!tvCode) return;
    if (isNewEvent) eventIdRef.current += 1;
    void updateTvSession(tvCode, { mode: 75, currentBall: ball, currentAnimalito: animalito, drawnBalls, status, voice: settings.voice, audioOutput: settings.audioOutput, lastEventId: eventIdRef.current, phraseId, audioEvent });
  }, [settings.audioOutput, settings.voice, tvCode]);

  useEffect(() => {
    if (!tvCode) return;
    const interval = setInterval(() => {
      publishTv(game.state.currentBall, currentAnimalito, game.state.drawnBalls, game.state.status, null, null, false);
    }, 1000);
    return () => clearInterval(interval);
  }, [tvCode, game.state.currentBall, game.state.drawnBalls, game.state.status, currentAnimalito, publishTv]);

  const draw = useCallback(async () => {
    const ball = game.draw();
    if (!ball) { setAutoPlaying(false); return; }
    const animalito = getSpokenAnimalito(ball, animalitosConfig);
    const label = `${getBingo75Letter(ball)}-${ball}, ${animalito}`;
    const drawnBalls = [...game.state.drawnBalls, ball];
    const phraseId = settings.soundEnabled && settings.hebertoPhrasesEnabled ? await pickAfterBallPhraseId('cartesia_heberto', settings.hebertoPhraseProbability / 100) : null;
    publishTv(ball, label, drawnBalls, 'playing', phraseId, 'ball', true);
    await speech.speakBall(ball, animalito, getBingo75Letter(ball));
    await speech.speakAfterBallPhrase(phraseId);
  }, [animalitosConfig, game, publishTv, settings.hebertoPhraseProbability, settings.hebertoPhrasesEnabled, settings.soundEnabled, settings.voice, speech]);

  const repeatFullHistory = () => {
    if (game.state.drawnBalls.length === 0) return;
    const historyText = game.state.drawnBalls.map((ball) => `Bolita ${getBingo75Letter(ball)}, ${ball}, ${getSpokenAnimalito(ball, animalitosConfig)}`).join('. ');
    void speech.speakText(`Repito todo el historial. ${historyText}.`);
  };

  const claimBingo = async () => {
    if (game.state.drawnBalls.length === 0) return;
    setAutoPlaying(false);
    game.claimBingo();
    const bingoPhraseId = await pickBingoWinPhraseId('cartesia_heberto');
    publishTv(game.state.currentBall, currentAnimalito, game.state.drawnBalls, 'possible_bingo', bingoPhraseId, 'bingo', true);
    
    const playedPhrase = await speech.speakBingoWinPhrase(bingoPhraseId);
    if (!playedPhrase) {
      await speech.speakText('Cantaron bingo. Pausamos para verificar si es real.');
    }
  };

  const resumeAfterPossibleBingo = () => {
    game.resume();
    publishTv(game.state.currentBall, currentAnimalito, game.state.drawnBalls, 'playing', null, null, true);
  };

  const confirmBingo = () => {
    setAutoPlaying(false);
    game.confirmBingo();
    publishTv(game.state.currentBall, currentAnimalito, game.state.drawnBalls, 'bingo_confirmed', null, 'bingo', true);
  };

  const resetGame = () => {
    setAutoPlaying(false);
    game.reset();
    publishTv(null, '', [], 'idle', null, null, true);
  };

  useAutoDraw(autoPlaying, settings.turboMode ? 3 : settings.drawIntervalSeconds, game.state.status === 'paused' || game.state.status === 'possible_bingo' || game.state.status === 'bingo_confirmed', () => draw());

  return (
    <main className="game-layout">
      <BallDisplay ball={game.state.currentBall} animalito={currentAnimalito} recentBalls={game.state.drawnBalls} />
      {statusLabel && <div className="status-strip"><span>{statusLabel}</span></div>}
      <ControlPanel status={game.state.status} autoPlaying={autoPlaying} onDraw={() => void draw()} onToggleAuto={() => setAutoPlaying((current) => !current)} onReset={resetGame} onRepeatAll={repeatFullHistory} onRepeatLast={() => game.state.currentBall && void speech.repeatLastBall(game.state.currentBall, getBingo75Letter(game.state.currentBall))} onBingo={() => void claimBingo()} onResume={resumeAfterPossibleBingo} onConfirmBingo={confirmBingo} />
      <div className="content-grid three"><BingoBoard75 drawnBalls={game.state.drawnBalls} /><HistoryPanel balls={game.state.drawnBalls} /><div className="side-stack"><PatternSelector selected={pattern} onSelect={setPattern} disabled={game.state.drawnBalls.length > 0} /><TvLinkPanel code={tvCode} mode={75} /></div></div>
    </main>
  );
}
