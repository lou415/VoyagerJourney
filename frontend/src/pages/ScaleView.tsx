import { motion } from 'framer-motion';
import { useScale } from '@/hooks/useScale';
import { useKeyboardNav } from '@/hooks/useKeyboardNav';
import { ScaleDisplay } from '@/components/ScaleDisplay';
import { LoadingScreen } from '@/components/LoadingScreen';
import { SoundToggle } from '@/components/SoundToggle';
import type { CelestialBody } from '@/types';

interface ScaleViewProps {
  body: CelestialBody;
  onBack: () => void;
}

export function ScaleView({ body, onBack }: ScaleViewProps) {
  const { data, loading, error } = useScale(body.name);
  useKeyboardNav({ onEscape: onBack });

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.28, ease: 'easeOut' }}
      className="min-h-screen"
    >
      {/* ── Top nav ──────────────────────────────────────────────────────────── */}
      <nav className="flex items-center justify-between px-6 py-4 border-b border-white/[0.06] sticky top-0 bg-void/90 backdrop-blur-sm z-10">
        <button
          onClick={onBack}
          className="font-mono text-[10px] tracking-[0.2em] text-white/35 hover:text-amber transition-colors"
        >
          ← JOURNEY
        </button>
        <SoundToggle />
      </nav>

      <div className="px-6 py-8 max-w-2xl mx-auto">
        {/* ── Header ───────────────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="mb-8"
        >
          <p className="font-mono text-[10px] tracking-[0.3em] text-amber/50 mb-3">
            SCALE ANALYSIS
          </p>
          <h1 className="font-mono text-3xl sm:text-4xl text-amber mb-2">
            {body.name.toUpperCase()}
          </h1>
          <p className="font-mono text-white/25 text-sm tabular">
            Actual radius: {body.radius_km.toLocaleString()} km
          </p>
        </motion.div>

        {/* ── States ───────────────────────────────────────────────────────── */}
        {loading && <LoadingScreen fullScreen={false} message="COMPUTING ANALOGIES" />}

        {error && (
          <div className="clip-corner border border-red-500/30 bg-red-500/5 p-6 text-center">
            <p className="font-mono text-[10px] tracking-widest text-amber mb-2">ERROR</p>
            <p className="text-dust/60 text-sm">{error}</p>
          </div>
        )}

        {/* ── Analogy cards ─────────────────────────────────────────────────── */}
        {data && (
          <div className="space-y-4">
            {data.map((comparison, i) => (
              <ScaleDisplay key={comparison.analogy_object} comparison={comparison} index={i} />
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
