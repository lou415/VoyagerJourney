import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react';
import { setSoundEnabled, startAmbient, stopAmbient } from '@/sounds';

interface SoundContextValue {
  enabled: boolean;
  toggle:  () => void;
}

const SoundContext = createContext<SoundContextValue>({ enabled: false, toggle: () => {} });

export function SoundProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(false);

  const toggle = useCallback(() => {
    setEnabled((prev) => {
      const next = !prev;
      setSoundEnabled(next);
      if (next) startAmbient();
      else       stopAmbient();
      return next;
    });
  }, []);

  // Keep utility in sync on unmount
  useEffect(() => () => { setSoundEnabled(false); }, []);

  return (
    <SoundContext.Provider value={{ enabled, toggle }}>
      {children}
    </SoundContext.Provider>
  );
}

export function useSoundContext() {
  return useContext(SoundContext);
}
