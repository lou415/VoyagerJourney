import { motion } from 'framer-motion';
import type { ScaleComparison } from '@/types';

const ICONS: Record<string, string> = {
  'Basketball Sun (24 cm)': '🏀',
  'Tennis Ball Earth (6.7 cm)': '🎾',
  'Football Field Solar System': '🏈',
};

interface ScaleDisplayProps {
  comparison: ScaleComparison;
  /** Drives the stagger entrance delay */
  index: number;
}

export function ScaleDisplay({ comparison, index }: ScaleDisplayProps) {
  const icon = ICONS[comparison.analogy_object] ?? '✦';

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.15, ease: 'easeOut' }}
      className="clip-corner bg-white/[0.03] border border-white/10 p-6 hover:border-white/20 transition-colors"
    >
      <div className="flex gap-4">
        {/* Icon */}
        <span className="text-3xl leading-none shrink-0 mt-0.5" aria-hidden="true">
          {icon}
        </span>

        <div>
          {/* Analogy name */}
          <p className="font-mono text-[10px] tracking-[0.25em] text-amber mb-2">
            {comparison.analogy_object.toUpperCase()}
          </p>
          {/* Description */}
          <p className="text-dust/85 text-sm leading-relaxed">
            {comparison.analogy_scale_description}
          </p>
        </div>
      </div>
    </motion.div>
  );
}
