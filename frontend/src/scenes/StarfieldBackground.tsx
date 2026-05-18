import { useRef, useMemo, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const STAR_COUNT = 2000;
const BRIGHT_COUNT = 40;

function Starfield() {
  const groupRef  = useRef<THREE.Group>(null!);
  const meshRef   = useRef<THREE.InstancedMesh>(null!);
  const brightRef = useRef<THREE.InstancedMesh>(null!);

  const starData = useMemo(() => {
    const pos: number[] = [], sc: number[] = [], ph: number[] = [];
    for (let i = 0; i < STAR_COUNT; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi   = Math.acos(2 * Math.random() - 1);
      const r     = 80 + Math.random() * 120;
      pos.push(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.sin(phi) * Math.sin(theta),
        r * Math.cos(phi),
      );
      sc.push(0.04 + Math.random() * 0.14);
      ph.push(Math.random() * Math.PI * 2);
    }
    return { pos, sc, ph };
  }, []);

  const brightData = useMemo(() => {
    const pos: number[] = [], sc: number[] = [], ph: number[] = [];
    for (let i = 0; i < BRIGHT_COUNT; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi   = Math.acos(2 * Math.random() - 1);
      const r     = 55 + Math.random() * 90;
      pos.push(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.sin(phi) * Math.sin(theta),
        r * Math.cos(phi),
      );
      sc.push(0.22 + Math.random() * 0.28);
      ph.push(Math.random() * Math.PI * 2);
    }
    return { pos, sc, ph };
  }, []);

  // Initialise instance matrices once after mount
  useEffect(() => {
    const dummy = new THREE.Object3D();

    for (let i = 0; i < STAR_COUNT; i++) {
      dummy.position.set(starData.pos[i * 3], starData.pos[i * 3 + 1], starData.pos[i * 3 + 2]);
      const s = starData.sc[i];
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;

    for (let i = 0; i < BRIGHT_COUNT; i++) {
      dummy.position.set(brightData.pos[i * 3], brightData.pos[i * 3 + 1], brightData.pos[i * 3 + 2]);
      const s = brightData.sc[i];
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      brightRef.current.setMatrixAt(i, dummy.matrix);
    }
    brightRef.current.instanceMatrix.needsUpdate = true;
  }, [starData, brightData]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    // Slow rotation of the entire star sphere
    groupRef.current.rotation.y += 0.0001;
    groupRef.current.rotation.x += 0.00003;

    const col = new THREE.Color();

    // Twinkle: oscillate per-instance brightness
    for (let i = 0; i < STAR_COUNT; i++) {
      const b = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (0.4 + starData.ph[i] * 0.4) + starData.ph[i]));
      col.setRGB(b, b, b);
      meshRef.current.setColorAt(i, col);
    }
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;

    // Bright stars: warmer white twinkle
    for (let i = 0; i < BRIGHT_COUNT; i++) {
      const b = 0.7 + 0.3 * Math.sin(t * (0.3 + brightData.ph[i] * 0.5) + brightData.ph[i]);
      col.setRGB(1, 0.94 + b * 0.06, 0.82 + b * 0.18);
      brightRef.current.setColorAt(i, col);
    }
    if (brightRef.current.instanceColor) brightRef.current.instanceColor.needsUpdate = true;
  });

  return (
    <group ref={groupRef}>
      <instancedMesh ref={meshRef} args={[undefined, undefined, STAR_COUNT]}>
        <sphereGeometry args={[1, 4, 4]} />
        <meshBasicMaterial vertexColors />
      </instancedMesh>
      <instancedMesh ref={brightRef} args={[undefined, undefined, BRIGHT_COUNT]}>
        <sphereGeometry args={[1, 8, 8]} />
        <meshBasicMaterial vertexColors />
      </instancedMesh>
    </group>
  );
}

export function StarfieldBackground() {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: -1,
        pointerEvents: 'none',
      }}
    >
      <Canvas
        camera={{ position: [0, 0, 1], fov: 75 }}
        gl={{ antialias: false, alpha: false }}
        dpr={[1, 1.5]}
        style={{ background: '#0a0b0f' }}
      >
        <Starfield />
      </Canvas>
    </div>
  );
}
