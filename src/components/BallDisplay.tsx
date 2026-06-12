import { motion } from 'framer-motion';
interface BallDisplayProps { ball: number | null; animalito: string; label?: string; recentBalls?: number[]; }
export function BallDisplay({ ball, animalito, label = 'Bola actual', recentBalls = [] }: BallDisplayProps) {
  const lastThree = recentBalls.slice(-3).reverse();

  return (
    <section className="ball-stage" aria-live="polite">
      <span className="eyebrow">{label}</span>
      <motion.div key={ball ?? 'empty'} className="current-ball" initial={{ scale: 0.72, rotate: -8, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 210, damping: 14 }}>
        {ball ?? '--'}
      </motion.div>
      <strong>{ball ? animalito : 'Listo para cantar'}</strong>
      <div className="mini-balls-strip" aria-label="Ultimas tres bolitas">
        {lastThree.length > 0 ? (
          lastThree.map((recentBall) => <span key={recentBall} className="mini-ball">{recentBall}</span>)
        ) : (
          <span className="mini-ball-placeholder">Ultimas bolitas</span>
        )}
      </div>
    </section>
  );
}
