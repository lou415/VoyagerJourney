import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { SoundProvider } from '@/contexts/SoundContext';
import { NavigationHub } from '@/pages/NavigationHub';
import { JourneyView } from '@/pages/JourneyView';
import { ScaleView } from '@/pages/ScaleView';
import { StarfieldBackground } from '@/scenes/StarfieldBackground';
import type { CelestialBody, View } from '@/types';

export default function App() {
  const [view, setView] = useState<View>('hub');
  const [selectedBody, setSelectedBody] = useState<CelestialBody | null>(null);

  // ── Navigation helpers ──────────────────────────────────────────────────────

  const goToJourney = (body: CelestialBody) => {
    setSelectedBody(body);
    setView('journey');
  };

  const goToScale = () => setView('scale');

  const goToJourneyBack = () => setView('journey');

  const goToHub = () => {
    setView('hub');
    setSelectedBody(null);
  };

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <ErrorBoundary>
      <SoundProvider>
      {/* Starfield — fixed full-screen canvas, z-index -1 */}
      <StarfieldBackground />

      {/* CRT scan-line overlay — fixed, pointer-events none so it never blocks clicks */}
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-50"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.03) 2px, rgba(0,0,0,0.03) 4px)',
        }}
      />

      {/* App shell */}
      <div className="relative min-h-screen bg-void text-dust overflow-x-hidden">
        <AnimatePresence mode="wait">
          {view === 'hub' && <NavigationHub key="hub" onSelect={goToJourney} />}

          {view === 'journey' && selectedBody && (
            <JourneyView
              key="journey"
              body={selectedBody}
              onScale={goToScale}
              onBack={goToHub}
            />
          )}

          {view === 'scale' && selectedBody && (
            <ScaleView key="scale" body={selectedBody} onBack={goToJourneyBack} />
          )}
        </AnimatePresence>
      </div>
      </SoundProvider>
    </ErrorBoundary>
  );
}
