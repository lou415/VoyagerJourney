import { useRef, useState, useCallback } from 'react';
import { toPng } from 'html-to-image';
import type { CelestialBody } from '@/types';

interface ShareCardProps {
  body:          CelestialBody;
  distanceKm:    number;
  distanceAu:    number;
  selectedSpeed: string;
  duration:      string;
}

export function ShareCard({ body, distanceKm, distanceAu, selectedSpeed, duration }: ShareCardProps) {
  const cardRef  = useRef<HTMLDivElement>(null);
  const [saving, setSaving] = useState(false);

  const capture = useCallback(async () => {
    if (!cardRef.current || saving) return;
    setSaving(true);
    try {
      const dataUrl = await toPng(cardRef.current, { pixelRatio: 2, cacheBust: true });
      const link    = document.createElement('a');
      link.download = `voyager-earth-to-${body.name.toLowerCase().replace(/\s+/g, '-')}.png`;
      link.href     = dataUrl;
      link.click();
    } catch {
      // silent
    } finally {
      setSaving(false);
    }
  }, [body.name, saving]);

  return (
    <div>
      {/* ── Capturable card ── */}
      <div
        ref={cardRef}
        style={{ fontFamily: '"Space Mono", monospace' }}
        className="clip-corner bg-void border border-amber/30 p-5"
      >
        {/* Header */}
        <p style={{ fontSize: '9px', letterSpacing: '0.3em', color: 'rgba(196,149,106,0.5)', marginBottom: '12px' }}>
          VOYAGER ✦ TRAJECTORY ANALYSIS
        </p>

        {/* Route */}
        <p style={{ fontSize: '22px', fontWeight: 700, color: '#c4956a', lineHeight: 1.1, marginBottom: '16px' }}>
          EARTH → {body.name.toUpperCase()}
        </p>

        {/* Stats grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
          {[
            { label: 'DISTANCE',  value: `${distanceKm.toLocaleString()} km` },
            { label: 'IN AU',     value: `${distanceAu.toFixed(4)} AU` },
            { label: 'VIA',       value: selectedSpeed },
            { label: 'DURATION',  value: duration },
          ].map(({ label, value }) => (
            <div key={label} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', padding: '10px 12px' }}>
              <p style={{ fontSize: '8px', letterSpacing: '0.25em', color: 'rgba(255,255,255,0.25)', marginBottom: '4px' }}>{label}</p>
              <p style={{ fontSize: '11px', color: '#7eb8d4' }}>{value}</p>
            </div>
          ))}
        </div>

        {/* Footer */}
        <p style={{ fontSize: '8px', letterSpacing: '0.2em', color: 'rgba(255,255,255,0.15)' }}>
          voyager.space ✦ explore the cosmos
        </p>
      </div>

      {/* ── Capture button ── */}
      <button
        onClick={capture}
        disabled={saving}
        className="mt-3 w-full font-mono text-[10px] tracking-[0.25em] text-white/30 hover:text-ice border border-white/[0.08] hover:border-ice/30 py-2.5 transition-colors clip-corner"
      >
        {saving ? 'CAPTURING···' : '↓ SAVE AS IMAGE'}
      </button>
    </div>
  );
}
