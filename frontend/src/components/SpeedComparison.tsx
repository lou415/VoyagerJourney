import { motion } from 'framer-motion';

const LIGHT_SPEED   = 'Speed of Light';
const RELATIVISTIC  = ['1% Speed of Light', '10% Speed of Light'];

interface SpeedComparisonProps {
  speedName:  string;
  duration:   string;
  index:      number;
  isSelected: boolean;
  onSelect:   () => void;
}

export function SpeedComparison({ speedName, duration, index, isSelected, onSelect }: SpeedComparisonProps) {
  const isLight       = speedName === LIGHT_SPEED;
  const isRelativistic = RELATIVISTIC.includes(speedName);

  return (
    <motion.button
      onClick={onSelect}
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.22, delay: index * 0.07, ease: 'easeOut' }}
      className={[
        'w-full flex items-center justify-between px-4 py-3 text-left',
        'border-b last:border-b-0 transition-colors',
        isLight
          ? 'border-amber/30 bg-amber/[0.07] glow-amber'
          : isRelativistic
            ? 'border-ice/15 bg-ice/[0.04]'
            : 'border-white/[0.06] hover:bg-white/[0.02]',
        isSelected && !isLight && !isRelativistic
          ? 'bg-white/[0.05] border-white/20'
          : '',
        isSelected && (isLight || isRelativistic)
          ? 'ring-1 ring-inset ring-current/30'
          : '',
      ].join(' ')}
    >
      {/* Speed label */}
      <span
        className={[
          'flex items-center gap-2 text-sm',
          isLight
            ? 'font-mono font-bold text-amber'
            : isRelativistic
              ? 'font-mono text-ice'
              : 'text-dust/75',
          isSelected ? 'opacity-100' : 'opacity-80',
        ].join(' ')}
      >
        {isLight && <span aria-hidden="true">⚡</span>}
        {isSelected && !isLight && (
          <span className="text-[10px] text-white/40" aria-hidden="true">▶</span>
        )}
        {speedName}
      </span>

      {/* Duration */}
      <span
        className={[
          'text-sm tabular',
          isLight
            ? 'font-mono font-bold text-amber'
            : isRelativistic
              ? 'font-mono text-ice'
              : 'font-mono text-ice/60',
        ].join(' ')}
      >
        {duration}
      </span>
    </motion.button>
  );
}
