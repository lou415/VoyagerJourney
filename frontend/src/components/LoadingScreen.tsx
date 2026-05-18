import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface LoadingScreenProps {
  message?: string;
  /** When false, renders inline (useful inside a page that already has layout) */
  fullScreen?: boolean;
}

// ── Inline variant ────────────────────────────────────────────────────────────

function InlineLoader({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-8 py-24">
      <div className="relative w-20 h-20">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="absolute inset-0 rounded-full border border-amber/40"
            animate={{ scale: [1, 1.6 + i * 0.3], opacity: [0.7, 0] }}
            transition={{ duration: 2, repeat: Infinity, delay: i * 0.55, ease: 'easeOut' }}
          />
        ))}
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="w-2 h-2 rounded-full bg-amber" />
        </span>
      </div>

      <div className="flex items-center gap-2">
        <span className="font-mono text-ice/70 text-[11px] tracking-[0.25em]">{message}</span>
        <motion.span
          className="font-mono text-ice/70 text-[11px]"
          animate={{ opacity: [1, 0, 1] }}
          transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
        >
          ···
        </motion.span>
      </div>
    </div>
  );
}

// ── Full-screen variant with VOYAGER typewriter sequence ──────────────────────

const LOGOTYPE = 'VOYAGER';

const PHASES = [
  { text: 'Calibrating sensors',   delay: 900  },
  { text: 'Mapping known space',   delay: 1800 },
  { text: 'Ready.',                delay: 2700 },
];

function FullScreenLoader() {
  const [typed, setTyped]       = useState('');
  const [phaseIdx, setPhaseIdx] = useState(-1);   // -1 = still typing logotype

  // Typewriter for "VOYAGER"
  useEffect(() => {
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setTyped(LOGOTYPE.slice(0, i));
      if (i >= LOGOTYPE.length) clearInterval(id);
    }, 80);
    return () => clearInterval(id);
  }, []);

  // Phase cycling after logotype completes
  useEffect(() => {
    if (typed.length < LOGOTYPE.length) return;

    const timers = PHASES.map(({ delay }, i) =>
      setTimeout(() => setPhaseIdx(i), delay - (LOGOTYPE.length * 80)),
    );
    return () => timers.forEach(clearTimeout);
  }, [typed]);

  const activePhase  = phaseIdx >= 0 ? PHASES[phaseIdx] : null;
  const isReady      = phaseIdx === PHASES.length - 1;

  return (
    <div className="fixed inset-0 bg-void flex flex-col items-center justify-center gap-10 z-30">
      {/* Expanding rings */}
      <div className="relative w-20 h-20">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="absolute inset-0 rounded-full border border-amber/40"
            animate={{ scale: [1, 1.6 + i * 0.3], opacity: [0.7, 0] }}
            transition={{ duration: 2, repeat: Infinity, delay: i * 0.55, ease: 'easeOut' }}
          />
        ))}
        <span className="absolute inset-0 flex items-center justify-center">
          <motion.span
            className="w-2 h-2 rounded-full bg-amber"
            animate={isReady ? { scale: [1, 1.4, 1], opacity: [1, 0.6, 1] } : {}}
            transition={{ duration: 0.6, ease: 'easeInOut' }}
          />
        </span>
      </div>

      {/* Logotype typewriter */}
      <div className="text-center">
        <h1 className="font-mono text-5xl font-bold text-amber tracking-tighter leading-none mb-1">
          {typed}
          {typed.length < LOGOTYPE.length && (
            <motion.span
              className="inline-block w-[3px] h-9 bg-amber ml-1 align-middle"
              animate={{ opacity: [1, 0] }}
              transition={{ duration: 0.5, repeat: Infinity, repeatType: 'reverse' }}
            />
          )}
        </h1>

        {/* Phase label */}
        <AnimatePresence mode="wait">
          {activePhase && (
            <motion.p
              key={activePhase.text}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.3 }}
              className={[
                'font-mono text-[11px] tracking-[0.25em] mt-4',
                isReady ? 'text-ice' : 'text-ice/50',
              ].join(' ')}
            >
              {activePhase.text}
              {!isReady && (
                <motion.span
                  animate={{ opacity: [1, 0, 1] }}
                  transition={{ duration: 1.2, repeat: Infinity }}
                >
                  {' '}···
                </motion.span>
              )}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// ── Public component ──────────────────────────────────────────────────────────

export function LoadingScreen({
  message = 'CALIBRATING INSTRUMENTS',
  fullScreen = true,
}: LoadingScreenProps) {
  if (fullScreen) return <FullScreenLoader />;
  return <InlineLoader message={message} />;
}
