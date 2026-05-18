import { useEffect } from 'react';

interface KeyboardNavOptions {
  /** Called when Escape is pressed */
  onEscape?: () => void;
  /** Called with 0-based index when digit 1–9 is pressed */
  onDigit?: (index: number) => void;
  /** Enable or pause the listener */
  enabled?: boolean;
}

export function useKeyboardNav({ onEscape, onDigit, enabled = true }: KeyboardNavOptions) {
  useEffect(() => {
    if (!enabled) return;

    function handler(e: KeyboardEvent) {
      // Skip when focus is inside an input/textarea
      const tag = (e.target as HTMLElement).tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.key === 'Escape' && onEscape) {
        e.preventDefault();
        onEscape();
        return;
      }

      if (onDigit && e.key >= '1' && e.key <= '9') {
        e.preventDefault();
        onDigit(parseInt(e.key, 10) - 1);
      }
    }

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onEscape, onDigit, enabled]);
}
