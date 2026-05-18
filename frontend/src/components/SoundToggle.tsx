import { useSoundContext } from '@/contexts/SoundContext';

export function SoundToggle() {
  const { enabled, toggle } = useSoundContext();

  return (
    <button
      onClick={toggle}
      aria-label={enabled ? 'Mute sounds' : 'Enable sounds'}
      title={enabled ? 'Mute' : 'Sound on'}
      className="font-mono text-[10px] tracking-[0.2em] text-white/35 hover:text-ice transition-colors"
    >
      {enabled ? '◉ SFX' : '○ SFX'}
    </button>
  );
}
