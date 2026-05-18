import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Canvas } from '@react-three/fiber';
import { useJourney } from '@/hooks/useJourney';
import { useKeyboardNav } from '@/hooks/useKeyboardNav';
import { SpeedComparison } from '@/components/SpeedComparison';
import { LoadingScreen } from '@/components/LoadingScreen';
import { SoundToggle } from '@/components/SoundToggle';
import { ShareCard } from '@/components/ShareCard';
import { JourneyVisualization } from '@/scenes/JourneyVisualization';
import { playClick } from '@/sounds';
import type { CelestialBody } from '@/types';

// ── Perspective helper ────────────────────────────────────────────────────────

const EARTH_CIRCUMFERENCE_KM = 40_075;

function formatPerspective(distanceKm: number): string {
  const trips = distanceKm / EARTH_CIRCUMFERENCE_KM;
  if (trips < 1)          return `${(trips * 100).toFixed(1)}% of a trip around Earth's equator`;
  if (trips >= 1_000_000) return `${(trips / 1_000_000).toFixed(1)} million trips around Earth's equator`;
  if (trips >= 1_000)     return `${Math.round(trips).toLocaleString()} trips around Earth's equator`;
  return `${trips.toFixed(1)} trips around Earth's equator`;
}

// ── Sub-components ────────────────────────────────────────────────────────────

function StatChip({ label, value }: { label: string; value: string }) {
  return (
    <div className="clip-corner-sm bg-white/[0.04] border border-white/10 px-4 py-2.5">
      <p className="font-mono text-[9px] tracking-[0.25em] text-white/30 mb-1">{label}</p>
      <p className="font-mono text-ice text-sm tabular">{value}</p>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

interface JourneyViewProps {
  body:    CelestialBody;
  onScale: () => void;
  onBack:  () => void;
}

export function JourneyView({ body, onScale, onBack }: JourneyViewProps) {
  const { data, loading, error } = useJourney('Earth', body.name);
  const [selectedSpeed, setSelectedSpeed] = useState<string>('');

  // Default to the first key once data arrives
  const firstSpeed = Object.keys(data?.travel_times ?? {})[0] ?? '';
  const effectiveSpeed = selectedSpeed || firstSpeed;
  const speedKeys = Object.keys(data?.travel_times ?? {});

  const handleDigit = useCallback((idx: number) => {
    const key = speedKeys[idx];
    if (key) { playClick(); setSelectedSpeed(key); }
  }, [speedKeys]);

  useKeyboardNav({ onEscape: onBack, onDigit: handleDigit, enabled: !loading });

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
          ← HUB
        </button>
        <div className="flex items-center gap-5">
          <SoundToggle />
          <button
            onClick={onScale}
            className="font-mono text-[10px] tracking-[0.2em] text-white/35 hover:text-ice transition-colors"
          >
            SCALE VIEW →
          </button>
        </div>
      </nav>

      <div className="px-6 py-8 max-w-2xl mx-auto">
        {/* ── Header ──────────────────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="mb-8"
        >
          <p className="font-mono text-[10px] tracking-[0.3em] text-amber/50 mb-3">
            TRAJECTORY ANALYSIS
          </p>
          <h1 className="font-mono text-3xl sm:text-4xl leading-tight mb-5">
            <span className="text-dust/40">EARTH</span>
            <span className="text-amber/50 mx-3">→</span>
            <span className="text-amber">{body.name.toUpperCase()}</span>
          </h1>

          {data && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-wrap gap-3"
            >
              <StatChip label="DISTANCE" value={`${data.distance_km.toLocaleString()} km`} />
              <StatChip label="IN AU"    value={`${data.distance_au.toFixed(4)} AU`} />
            </motion.div>
          )}
        </motion.div>

        {/* ── 3D journey visualization ─────────────────────────────────────── */}
        {data && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="mb-6 h-32 clip-corner border border-white/[0.07] overflow-hidden"
            aria-hidden="true"
          >
            <Canvas
              camera={{ position: [0, 0, 5.5], fov: 50 }}
              gl={{ antialias: true, alpha: true }}
              style={{ background: 'transparent' }}
            >
              <JourneyVisualization body={body} selectedSpeed={effectiveSpeed} distanceAu={data.distance_au} />
            </Canvas>
          </motion.div>
        )}

        {/* ── Loading / error states ────────────────────────────────────────── */}
        {loading && <LoadingScreen fullScreen={false} message="CALCULATING TRAJECTORIES" />}

        {error && (
          <div className="clip-corner border border-red-500/30 bg-red-500/5 p-6 text-center mb-6">
            <p className="font-mono text-[10px] tracking-widest text-amber mb-2">ERROR</p>
            <p className="text-dust/60 text-sm">{error}</p>
          </div>
        )}

        {/* ── Main content ─────────────────────────────────────────────────── */}
        {data && (
          <>
            {/* Travel times — each row is selectable (drives the visualization) */}
            <div className="mb-6">
              <p className="font-mono text-[10px] tracking-[0.3em] text-white/25 mb-3">
                TRAVEL TIMES · <span className="text-amber/50">select a speed</span>
              </p>
              <div className="clip-corner border border-white/10 overflow-hidden">
                {Object.entries(data.travel_times).map(([speed, time], i) => (
                  <SpeedComparison
                    key={speed}
                    speedName={speed}
                    duration={time}
                    index={i}
                    isSelected={speed === effectiveSpeed}
                    onSelect={() => { playClick(); setSelectedSpeed(speed); }}
                  />
                ))}
              </div>
            </div>

            {/* Perspective callout */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.75 }}
              className="clip-corner bg-nebula/[0.08] border border-nebula/25 p-4 mb-6"
            >
              <p className="font-mono text-[9px] tracking-[0.25em] text-nebula mb-1.5">
                PERSPECTIVE
              </p>
              <p className="text-dust/80 text-sm">
                ✦&nbsp; {formatPerspective(data.distance_km)}
              </p>
            </motion.div>

            {/* Body description */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.85 }}
              className="clip-corner bg-white/[0.02] border border-white/[0.07] p-4 mb-6"
            >
              <p className="font-mono text-[9px] tracking-[0.25em] text-white/25 mb-2">ABOUT</p>
              <p className="text-dust/65 text-sm leading-relaxed">{body.description}</p>
            </motion.div>

            {/* Share card */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.0 }}
            >
              <ShareCard
                body={body}
                distanceKm={data.distance_km}
                distanceAu={data.distance_au}
                selectedSpeed={effectiveSpeed}
                duration={data.travel_times[effectiveSpeed] ?? ''}
              />
            </motion.div>
          </>
        )}
      </div>
    </motion.div>
  );
}
