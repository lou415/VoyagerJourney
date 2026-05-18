import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { fetchRandomFact } from '@/api/client';
import type { RandomFact } from '@/types';

const SHOW_DELAY_MS  = 3_000;
const VISIBLE_MS     = 6_000;
const CYCLE_MS       = 30_000;

export function FactToast() {
  const [fact, setFact]       = useState<RandomFact | null>(null);
  const [visible, setVisible] = useState(false);
  const hideTimer             = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showNextFact = useCallback(async () => {
    try {
      const result = await fetchRandomFact();
      setFact(result);
      setVisible(true);

      if (hideTimer.current) clearTimeout(hideTimer.current);
      hideTimer.current = setTimeout(() => setVisible(false), VISIBLE_MS);
    } catch {
      // silent — fact toast is non-critical
    }
  }, []);

  useEffect(() => {
    const firstTimer    = setTimeout(showNextFact, SHOW_DELAY_MS);
    const cycleInterval = setInterval(showNextFact, CYCLE_MS);

    return () => {
      clearTimeout(firstTimer);
      clearInterval(cycleInterval);
      if (hideTimer.current) clearTimeout(hideTimer.current);
    };
  }, [showNextFact]);

  return (
    <AnimatePresence>
      {visible && fact && (
        <motion.aside
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="fixed bottom-6 right-6 max-w-[340px] w-full clip-corner bg-void border border-ice/20 p-4 z-40 shadow-xl"
          role="status"
          aria-live="polite"
        >
          {/* Header row */}
          <div className="flex items-center justify-between mb-3">
            <span className="font-mono text-[10px] tracking-[0.25em] text-ice/60">
              DEEP SPACE FACT
            </span>
            <button
              onClick={() => setVisible(false)}
              aria-label="Dismiss"
              className="text-dust/30 hover:text-dust/70 transition-colors text-lg leading-none w-5 h-5 flex items-center justify-center"
            >
              ×
            </button>
          </div>

          {/* Fact text */}
          <p className="text-dust/85 text-sm leading-relaxed mb-3 italic">
            "{fact.fact}"
          </p>

          {/* Attribution */}
          <p className="font-mono text-amber text-[11px]">— {fact.body}</p>

          {/* Progress bar — drains over VISIBLE_MS */}
          <motion.div
            key={fact.fact}
            className="absolute bottom-0 left-0 h-[2px] bg-ice/30 clip-corner"
            initial={{ width: '100%' }}
            animate={{ width: '0%' }}
            transition={{ duration: VISIBLE_MS / 1000, ease: 'linear' }}
          />
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
