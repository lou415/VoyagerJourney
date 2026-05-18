import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface PlayerBlobProps {
  isDeparting?: boolean;
}

export function PlayerBlob({ isDeparting = false }: PlayerBlobProps) {
  const groupRef = useRef<THREE.Group>(null!);
  const coreRef  = useRef<THREE.Mesh>(null!);
  const innerRef = useRef<THREE.Mesh>(null!);
  const haloRef  = useRef<THREE.Mesh>(null!);
  const halo2Ref = useRef<THREE.Mesh>(null!);

  const departT = useRef(0);   // 0 → 1 over ~0.5s when departing

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();

    // ── Departure fly-off ────────────────────────────────────────────────────
    if (isDeparting) {
      departT.current = Math.min(departT.current + delta / 0.5, 1);
    } else {
      departT.current = Math.max(departT.current - delta / 0.15, 0);
    }

    const d = departT.current;
    // Ease-in-cubic for the launch feel
    const ease = d * d * d;
    groupRef.current.position.x = ease * 5.5;
    groupRef.current.position.y = ease * 0.6;

    // Fade and shrink on departure
    const alpha = 1 - ease;
    groupRef.current.scale.setScalar(1 - ease * 0.5);
    ;(halo2Ref.current.material as THREE.MeshBasicMaterial).opacity =
      (0.025 + 0.01 * Math.sin(t * 0.9 + 1.0)) * alpha;
    ;(haloRef.current.material as THREE.MeshBasicMaterial).opacity =
      (0.06 + 0.03 * Math.sin(t * 1.1)) * alpha;

    // ── Idle pulse (still runs during early departure) ───────────────────────
    const pulse = 1.0 + 0.05 * Math.sin(t * 1.5);
    coreRef.current.scale.setScalar(pulse);
    innerRef.current.scale.setScalar(pulse * 0.9);

    const haloPulse = 1.0 + 0.12 * Math.sin(t * 1.1 + 0.4);
    haloRef.current.scale.setScalar(haloPulse * 1.9);
    halo2Ref.current.scale.setScalar(haloPulse * 3.0);
  });

  return (
    <group ref={groupRef}>
      {/* Outer diffuse halo */}
      <mesh ref={halo2Ref}>
        <sphereGeometry args={[0.28, 16, 16]} />
        <meshBasicMaterial color="#ffe8c0" transparent opacity={0.025} depthWrite={false} />
      </mesh>

      {/* Mid halo */}
      <mesh ref={haloRef}>
        <sphereGeometry args={[0.28, 16, 16]} />
        <meshBasicMaterial color="#ffe0a0" transparent opacity={0.07} depthWrite={false} />
      </mesh>

      {/* Core sphere — warm white */}
      <mesh ref={coreRef}>
        <sphereGeometry args={[0.28, 20, 20]} />
        <meshBasicMaterial color="#fff5e0" />
      </mesh>

      {/* Bright inner core */}
      <mesh ref={innerRef}>
        <sphereGeometry args={[0.14, 14, 14]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
    </group>
  );
}
