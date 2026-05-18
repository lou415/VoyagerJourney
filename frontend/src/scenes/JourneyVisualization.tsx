import { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { CelestialBody } from '@/types';

// Mirror backend speed list (km/h)
const SPEEDS_KMH: Record<string, number> = {
  'Walking (5 km/h)':               5,
  'Car (100 km/h)':                 100,
  'Commercial Jet (900 km/h)':      900,
  'SR-71 Blackbird (3,529 km/h)':   3_529,
  'New Horizons (58,000 km/h)':     58_000,
  'Voyager 1 (61,000 km/h)':        61_000,
  '1% Speed of Light':              299_792.458 * 0.01 * 3_600,
  '10% Speed of Light':             299_792.458 * 0.10 * 3_600,
  'Speed of Light':                 299_792.458 * 3_600,
};

const SPEED_MIN = 5;
const SPEED_MAX = 299_792.458 * 3_600;

// Map selected speed name → normalized animation velocity [0.04, 0.9] progress/sec
function animSpeed(speedName: string): number {
  const kmh = SPEEDS_KMH[speedName] ?? SPEED_MIN;
  const t = (Math.log(kmh) - Math.log(SPEED_MIN)) / (Math.log(SPEED_MAX) - Math.log(SPEED_MIN));
  return 0.04 + t * 0.86;
}

const ORIGIN = new THREE.Vector3(-3.8, 0, 0);
const DEST   = new THREE.Vector3(3.8, 0, 0);

// Dashed trail: 18 evenly spaced small spheres
const DASH_COUNT = 18;

interface JourneyVisualizationProps {
  body:          CelestialBody;
  selectedSpeed: string;
  distanceAu?:   number;
}

export function JourneyVisualization({ body, selectedSpeed, distanceAu }: JourneyVisualizationProps) {
  const particleRef = useRef<THREE.Mesh>(null!);
  const progress    = useRef(0);

  const speed = animSpeed(selectedSpeed);

  // Reset particle position when speed changes so it jumps immediately
  useEffect(() => {
    progress.current = 0;
  }, [selectedSpeed]);

  useFrame((_, delta) => {
    progress.current = (progress.current + speed * delta) % 1;
    const pos = ORIGIN.clone().lerp(DEST, progress.current);
    particleRef.current.position.copy(pos);
  });

  // Dash positions along the path
  const dashPositions = useMemo<[number, number, number][]>(() => {
    return Array.from({ length: DASH_COUNT }, (_, i) => {
      const t = (i + 0.5) / DASH_COUNT;
      return [
        ORIGIN.x + (DEST.x - ORIGIN.x) * t,
        0,
        0,
      ];
    });
  }, []);

  return (
    <group>
      {/* Origin dot — amber */}
      <mesh position={ORIGIN.toArray() as [number, number, number]}>
        <sphereGeometry args={[0.14, 12, 12]} />
        <meshBasicMaterial color="#c4956a" />
      </mesh>
      <Html
        position={[ORIGIN.x, -0.38, 0]}
        center
        style={{ pointerEvents: 'none', userSelect: 'none' }}
      >
        <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '9px',
          letterSpacing: '0.2em', color: 'rgba(196,149,106,0.7)' }}>
          EARTH
        </span>
      </Html>

      {/* Destination dot — ice blue */}
      <mesh position={DEST.toArray() as [number, number, number]}>
        <sphereGeometry args={[0.14, 12, 12]} />
        <meshBasicMaterial color="#7eb8d4" />
      </mesh>
      <Html
        position={[DEST.x, -0.38, 0]}
        center
        style={{ pointerEvents: 'none', userSelect: 'none' }}
      >
        <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '9px',
          letterSpacing: '0.2em', color: 'rgba(126,184,212,0.7)' }}>
          {body.name.toUpperCase()}
        </span>
      </Html>

      {/* Dashed trail */}
      {dashPositions.map((pos, i) => (
        <mesh key={i} position={pos}>
          <sphereGeometry args={[0.025, 4, 4]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.18} />
        </mesh>
      ))}

      {/* Quarter-point tick marks */}
      {([0.25, 0.75] as const).map((t) => {
        const x = ORIGIN.x + (DEST.x - ORIGIN.x) * t;
        return (
          <mesh key={t} position={[x, 0, 0]}>
            <sphereGeometry args={[0.04, 6, 6]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.35} />
          </mesh>
        );
      })}

      {/* Midpoint waypoint marker + label */}
      {(() => {
        const mx = (ORIGIN.x + DEST.x) / 2;
        const label = distanceAu != null
          ? `${(distanceAu / 2).toFixed(2)} AU`
          : '½ WAY';
        return (
          <>
            <mesh position={[mx, 0, 0]}>
              <sphereGeometry args={[0.055, 8, 8]} />
              <meshBasicMaterial color="#7eb8d4" transparent opacity={0.7} />
            </mesh>
            <Html
              position={[mx, 0.38, 0]}
              center
              style={{ pointerEvents: 'none', userSelect: 'none' }}
            >
              <span style={{
                fontFamily: 'Space Mono, monospace',
                fontSize: '8px',
                letterSpacing: '0.2em',
                color: 'rgba(126,184,212,0.6)',
                whiteSpace: 'nowrap',
              }}>
                {label}
              </span>
            </Html>
          </>
        );
      })()}

      {/* Moving particle */}
      <mesh ref={particleRef}>
        <sphereGeometry args={[0.055, 8, 8]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
    </group>
  );
}
