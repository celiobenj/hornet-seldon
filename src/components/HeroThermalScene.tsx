'use client';

import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function applyThermalField(
  posAttr: THREE.BufferAttribute,
  colorAttr: THREE.BufferAttribute,
  basePositions: Float32Array,
  t: number,
  focusX: number,
  focusZ: number,
) {
  const count = posAttr.count;
  for (let i = 0; i < count; i += 1) {
    const bx = basePositions[i * 3];
    const bz = basePositions[i * 3 + 2];

    const dist = Math.hypot(bx - focusX, bz - focusZ);
    const peak = Math.exp(-dist * dist * 0.45) * 0.95;
    const wave =
      Math.sin(bx * 0.9 + t * 0.9) * 0.16 +
      Math.cos(bz * 0.85 + t * 0.75) * 0.16;
    const height = wave + peak;

    posAttr.setY(i, height);

    const heat = Math.min(1, Math.max(0, (height + 0.25) / 1.15));
    if (heat > 0.55) {
      const k = (heat - 0.55) / 0.45;
      colorAttr.setXYZ(
        i,
        0.11 + (0.73 - 0.11) * k,
        0.31 + (0.11 - 0.31) * k,
        0.85 + (0.11 - 0.85) * k,
      );
    } else {
      const k = heat / 0.55;
      colorAttr.setXYZ(
        i,
        0.58 + (0.11 - 0.58) * k,
        0.64 + (0.31 - 0.64) * k,
        0.72 + (0.85 - 0.72) * k,
      );
    }
  }
  posAttr.needsUpdate = true;
  colorAttr.needsUpdate = true;
}

function ThermalMesh() {
  const meshRef = useRef<THREE.Mesh | null>(null);
  const groupRef = useRef<THREE.Group | null>(null);

  const { geometry, basePositions } = useMemo(() => {
    const geom = new THREE.PlaneGeometry(5.6, 5.6, 26, 26);
    geom.rotateX(-Math.PI / 2);

    const posAttr = geom.attributes.position as THREE.BufferAttribute;
    const count = posAttr.count;
    const base = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    for (let i = 0; i < count; i += 1) {
      base[i * 3] = posAttr.getX(i);
      base[i * 3 + 1] = posAttr.getY(i);
      base[i * 3 + 2] = posAttr.getZ(i);
    }

    const colorAttr = new THREE.BufferAttribute(colors, 3);
    geom.setAttribute('color', colorAttr);
    applyThermalField(posAttr, colorAttr, base, 0, 0, 0);
    return { geometry: geom, basePositions: base };
  }, []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const posAttr = geometry.attributes.position as THREE.BufferAttribute;
    const colorAttr = geometry.attributes.color as THREE.BufferAttribute;
    applyThermalField(
      posAttr,
      colorAttr,
      basePositions,
      t,
      state.pointer.x * 1.4,
      -state.pointer.y * 1.4,
    );

    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        state.pointer.x * 0.18,
        0.05,
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        0.18 + state.pointer.y * 0.08,
        0.05,
      );
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.25, 0]}>
      <mesh ref={meshRef} geometry={geometry}>
        <meshBasicMaterial wireframe vertexColors />
      </mesh>
    </group>
  );
}

export function HeroThermalScene() {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 2.9, 5.1], fov: 38 }}
      gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
      style={{ width: '100%', height: '100%', display: 'block' }}
    >
      <ThermalMesh />
    </Canvas>
  );
}
