import { useMemo, useState, useCallback, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Canvas } from '@react-three/fiber';
import { useDestinations } from '@/hooks/useDestinations';
import { DestinationCard } from '@/components/DestinationCard';
import { LoadingScreen } from '@/components/LoadingScreen';
import { FactToast } from '@/components/FactToast';
import { PlayerBlob } from '@/scenes/PlayerBlob';
import { DestinationOrb } from '@/scenes/DestinationOrb';
import type { CelestialBody, CelestialType } from '@/types';

// ── Helpers ───────────────────────────────────────────────────────────────────

const PLANET_TYPES: CelestialType[] = ['rocky_planet', 'gas_giant', 'ice_giant'];

interface SectionProps {
  title:        string;
  bodies:       CelestialBody[];
  onSelect:     (body: CelestialBody) => void;
  startIndex:   number;
  focusedIndex: number;
}

function Section({ title, bodies, onSelect, startIndex, focusedIndex }: SectionProps) {
  if (bodies.length === 0) return null;
  return (
    <section className="mb-12">
      {/* Section header */}
      <div className="flex items-center gap-3 mb-4">
        <h2 className="font-mono text-[10px] tracking-[0.3em] text-amber uppercase whitespace-nowrap">
          {title}
        </h2>
        <div className="flex-1 h-px bg-white/10" />
        <span className="font-mono text-[10px] text-white/20">{bodies.length}</span>
      </div>

      {/* Card grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
        {bodies.map((body, i) => {
          const globalIdx = startIndex + i;
          return (
            <DestinationCard
              key={body.name}
              body={body}
              onSelect={() => onSelect(body)}
              index={globalIdx}
              isFocused={globalIdx === focusedIndex}
            />
          );
        })}
      </div>
    </section>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

interface NavigationHubProps {
  onSelect: (body: CelestialBody) => void;
}

export function NavigationHub({ onSelect }: NavigationHubProps) {
  const { bodies, loading, error } = useDestinations();
  const [isDeparting, setIsDeparting]     = useState(false);
  const [focusedIndex, setFocusedIndex]   = useState(-1);
  const focusedRef                        = useRef(-1);   // readable inside event handler without stale closure

  const handleSelect = useCallback((body: CelestialBody) => {
    setIsDeparting(true);
    setFocusedIndex(-1);
    focusedRef.current = -1;
    setTimeout(() => onSelect(body), 480);
  }, [onSelect]);

  const moveFocus = useCallback((delta: number, total: number) => {
    const current = focusedRef.current;
    const next    = current < 0
      ? 0
      : Math.max(0, Math.min(current + delta, total - 1));
    focusedRef.current = next;
    setFocusedIndex(next);
  }, []);

  // Group and exclude Earth (it's the fixed origin of every journey)
  const groups = useMemo(() => {
    const destinations = bodies.filter((b) => b.name !== 'Earth');
    return {
      planets:      destinations.filter((b) => PLANET_TYPES.includes(b.type)),
      dwarfPlanets: destinations.filter((b) => b.type === 'dwarf_planet'),
      moons:        destinations.filter((b) => b.type === 'moon'),
      stars:        destinations.filter((b) => b.type === 'star'),
    };
  }, [bodies]);

  // Flat ordered list matching document order for arrow-key traversal
  const flatBodies = useMemo(
    () => [...groups.planets, ...groups.dwarfPlanets, ...groups.moons, ...groups.stars],
    [groups],
  );

  // Arrange non-Earth bodies in a ring for the 3D scene
  const orbPositions = useMemo(() => {
    const destinations = bodies.filter((b) => b.name !== 'Earth');
    return destinations.map((body, i) => {
      const angle  = (i / destinations.length) * Math.PI * 2;
      const radius = 3.2;
      return {
        body,
        position: [
          Math.cos(angle) * radius,
          Math.sin(angle) * 0.6,
          Math.sin(angle) * radius * 0.4,
        ] as [number, number, number],
      };
    });
  }, [bodies]);

  // Stagger offsets so cards animate in a continuous sequence
  const startsAt = {
    planets:      0,
    dwarfPlanets: groups.planets.length,
    moons:        groups.planets.length + groups.dwarfPlanets.length,
    stars:        groups.planets.length + groups.dwarfPlanets.length + groups.moons.length,
  };

  // Arrow-key + Enter keyboard navigation
  useEffect(() => {
    if (loading || error || flatBodies.length === 0) return;

    function handler(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement).tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      switch (e.key) {
        case 'ArrowRight':
        case 'ArrowDown':
          e.preventDefault();
          moveFocus(+1, flatBodies.length);
          break;
        case 'ArrowLeft':
        case 'ArrowUp':
          e.preventDefault();
          moveFocus(-1, flatBodies.length);
          break;
        case 'Enter': {
          const idx = focusedRef.current;
          if (idx >= 0 && flatBodies[idx]) {
            e.preventDefault();
            handleSelect(flatBodies[idx]);
          }
          break;
        }
      }
    }

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [loading, error, flatBodies, moveFocus, handleSelect]);

  // Clicking anywhere non-card blurs keyboard focus
  const handleContainerMouseDown = useCallback(() => {
    focusedRef.current = -1;
    setFocusedIndex(-1);
  }, []);

  if (loading) return <LoadingScreen />;

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <div className="text-center clip-corner bg-white/[0.03] border border-red-500/30 p-8 max-w-sm">
          <p className="font-mono text-[10px] tracking-widest text-amber mb-2">ERROR</p>
          <p className="text-dust/70 text-sm">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="min-h-screen"
      onMouseDown={handleContainerMouseDown}
    >
      {/* ── Hero header ─────────────────────────────────────────────────────── */}
      <header className="px-6 pt-16 pb-12 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
        >
          {/* Eyebrow */}
          <p className="font-mono text-[10px] tracking-[0.35em] text-amber/50 mb-4">
            MISSION CONTROL ✦ SOLAR EXPLORATION
          </p>

          {/* Logotype */}
          <h1 className="font-mono text-[clamp(3.5rem,12vw,7rem)] font-bold text-amber leading-none tracking-tighter mb-4">
            VOYAGER
          </h1>

          {/* Tagline */}
          <p className="text-ice italic text-lg">You are here. A pale blue dot.</p>

          {/* Divider */}
          <div className="mt-6 w-24 h-px bg-gradient-to-r from-amber/50 to-transparent" />
        </motion.div>

        {/* Keyboard hint — appears once keyboard nav is active */}
        {focusedIndex >= 0 && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="font-mono text-[9px] tracking-[0.2em] text-white/25 mt-4"
          >
            ↑ ↓ ← → NAVIGATE · ENTER SELECT · ESC DISMISS
          </motion.p>
        )}

        {/* 3D scene: PlayerBlob + DestinationOrbs */}
        <div className="w-full h-56 pointer-events-auto" aria-hidden="true">
          <Canvas
            camera={{ position: [0, 1.5, 7], fov: 55 }}
            gl={{ antialias: true, alpha: true }}
            style={{ background: 'transparent' }}
          >
            <PlayerBlob isDeparting={isDeparting} />
            {orbPositions.map(({ body, position }) => (
              <DestinationOrb key={body.name} body={body} position={position} />
            ))}
          </Canvas>
        </div>
      </header>

      {/* ── Destination grid ─────────────────────────────────────────────────── */}
      <main className="px-6 pb-24 max-w-7xl mx-auto">
        <Section
          title="Planets"
          bodies={groups.planets}
          onSelect={handleSelect}
          startIndex={startsAt.planets}
          focusedIndex={focusedIndex}
        />
        <Section
          title="Dwarf Planets"
          bodies={groups.dwarfPlanets}
          onSelect={handleSelect}
          startIndex={startsAt.dwarfPlanets}
          focusedIndex={focusedIndex}
        />
        <Section
          title="Moons"
          bodies={groups.moons}
          onSelect={handleSelect}
          startIndex={startsAt.moons}
          focusedIndex={focusedIndex}
        />
        <Section
          title="Nearby Stars"
          bodies={groups.stars}
          onSelect={handleSelect}
          startIndex={startsAt.stars}
          focusedIndex={focusedIndex}
        />
      </main>

      {/* Floating fact toast */}
      <FactToast />
    </motion.div>
  );
}
