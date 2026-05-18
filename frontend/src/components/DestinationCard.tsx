import { useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { playSelect } from '@/sounds';
import type { CelestialBody, CelestialType } from '@/types';

// ── Type badge config ─────────────────────────────────────────────────────────

const TYPE_CONFIG: Record<CelestialType, { label: string; className: string }> = {
  rocky_planet: {
    label: 'ROCKY',
    className: 'text-amber border-amber/30 bg-amber/10',
  },
  gas_giant: {
    label: 'GAS GIANT',
    className: 'text-orange-300 border-orange-300/30 bg-orange-300/10',
  },
  ice_giant: {
    label: 'ICE GIANT',
    className: 'text-ice border-ice/30 bg-ice/10',
  },
  dwarf_planet: {
    label: 'DWARF',
    className: 'text-white/40 border-white/20 bg-white/5',
  },
  moon: {
    label: 'MOON',
    className: 'text-yellow-200/80 border-yellow-200/25 bg-yellow-200/8',
  },
  star: {
    label: 'STAR',
    className: 'text-nebula border-nebula/30 bg-nebula/10',
  },
};

// ── Distance formatter ────────────────────────────────────────────────────────

function formatDistance(body: CelestialBody): string {
  if (body.distance_from_sun_au === 0) return 'Center of Solar System';
  if (body.type === 'star' && body.distance_from_sun_au > 1_000) {
    const ly = body.distance_from_sun_au / 63_241;
    return `${ly.toFixed(2)} ly from Sun`;
  }
  return `${body.distance_from_sun_au.toFixed(3)} AU from Sun`;
}

// ── Component ─────────────────────────────────────────────────────────────────

interface DestinationCardProps {
  body:      CelestialBody;
  onSelect:  () => void;
  /** Stagger index — drives the entrance animation delay */
  index?:    number;
  /** True when this card is the active keyboard-navigation target */
  isFocused?: boolean;
}

export function DestinationCard({ body, onSelect, index = 0, isFocused = false }: DestinationCardProps) {
  const cfg    = TYPE_CONFIG[body.type];
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isFocused || !btnRef.current) return;
    // Bring into view then give DOM focus so Enter fires the button naturally
    btnRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    btnRef.current.focus({ preventScroll: true });
  }, [isFocused]);

  return (
    <motion.button
      ref={btnRef}
      onClick={() => { playSelect(); onSelect(); }}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay: index * 0.04, ease: 'easeOut' }}
      whileHover={{ y: -3, transition: { duration: 0.15 } }}
      whileTap={{ scale: 0.97, transition: { duration: 0.1 } }}
      className={[
        'w-full text-left clip-corner p-4 cursor-pointer group',
        'border transition-colors duration-200',
        isFocused
          ? 'bg-white/[0.06] border-ice/50 ring-1 ring-ice/20'
          : 'bg-white/[0.03] border-white/10 hover:border-amber/35 hover:bg-white/[0.06]',
        'focus-visible:outline-none',
      ].join(' ')}
    >
      {/* Type badge */}
      <span
        className={[
          'inline-block font-mono text-[9px] tracking-widest',
          'px-2 py-[3px] border clip-corner-sm mb-3',
          cfg.className,
        ].join(' ')}
      >
        {cfg.label}
      </span>

      {/* Name */}
      <h3
        className={[
          'font-mono text-sm leading-snug mb-1.5 transition-colors duration-200',
          isFocused ? 'text-ice' : 'text-dust group-hover:text-amber',
        ].join(' ')}
      >
        {body.name}
      </h3>

      {/* Distance */}
      <p className="text-ice/80 text-xs tabular">{formatDistance(body)}</p>

      {/* Radius — secondary detail */}
      <p className="text-white/25 text-[11px] mt-1.5 tabular">
        r = {body.radius_km.toLocaleString()} km
      </p>
    </motion.button>
  );
}
