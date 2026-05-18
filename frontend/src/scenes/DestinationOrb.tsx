import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { CelestialBody } from '@/types';

const TYPE_COLORS: Record<string, string> = {
  rocky_planet: '#9b7355',
  gas_giant:    '#c4956a',
  ice_giant:    '#7eb8d4',
  dwarf_planet: '#6b6b7a',
  moon:         '#d4d4a0',
  star:         '#fffde0',
};

// Log-scale radius → visual size mapping
// Smallest: Ceres ~473 km, Largest: Sun ~696 340 km
const LOG_MIN = Math.log(400);
const LOG_MAX = Math.log(700_000);

function orbSize(radiusKm: number): number {
  const t = (Math.log(Math.max(radiusKm, 400)) - LOG_MIN) / (LOG_MAX - LOG_MIN);
  return 0.04 + t * 0.32; // 0.04 → 0.36 world units
}

interface DestinationOrbProps {
  body: CelestialBody;
  position: [number, number, number];
}

export function DestinationOrb({ body, position }: DestinationOrbProps) {
  const meshRef = useRef<THREE.Mesh>(null!);
  const glowRef = useRef<THREE.Mesh>(null!);
  const [hovered, setHovered] = useState(false);

  const size  = orbSize(body.radius_km);
  const color = TYPE_COLORS[body.type] ?? '#ffffff';

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    meshRef.current.rotation.y = t * 0.5;
    meshRef.current.rotation.x = t * 0.2;

    // Hover glow
    const targetOpacity = hovered ? 0.35 : 0.0;
    const mat = glowRef.current.material as THREE.MeshBasicMaterial;
    mat.opacity += (targetOpacity - mat.opacity) * 0.12;
    const glowScale = hovered ? 2.0 : 1.6;
    glowRef.current.scale.setScalar(glowScale + 0.05 * Math.sin(t * 2));
  });

  return (
    <group position={position}>
      {/* Glow halo */}
      <mesh ref={glowRef}>
        <sphereGeometry args={[size, 10, 10]} />
        <meshBasicMaterial color={color} transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Main orb */}
      <mesh
        ref={meshRef}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
      >
        <sphereGeometry args={[size, 14, 14]} />
        <meshBasicMaterial color={color} />
      </mesh>
    </group>
  );
}
