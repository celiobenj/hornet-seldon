'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface PhoneModelProps {
  screenUrl: string;
}

function PhoneModel({ screenUrl }: PhoneModelProps) {
  const groupRef = useRef<THREE.Group | null>(null);
  const [texture, setTexture] = useState<THREE.Texture | null>(null);
  const cacheRef = useRef<Map<string, THREE.Texture>>(new Map());

  useEffect(() => {
    let active = true;
    const cached = cacheRef.current.get(screenUrl);
    if (cached) {
      setTexture(cached);
      return;
    }

    const loader = new THREE.TextureLoader();
    loader.load(screenUrl, (loaded) => {
      if (!active) {
        loaded.dispose();
        return;
      }
      loaded.colorSpace = THREE.SRGBColorSpace;
      loaded.generateMipmaps = false;
      loaded.minFilter = THREE.LinearFilter;
      loaded.magFilter = THREE.LinearFilter;
      loaded.needsUpdate = true;
      cacheRef.current.set(screenUrl, loaded);
      setTexture(loaded);
    });

    return () => {
      active = false;
    };
  }, [screenUrl]);

  useEffect(() => {
    const cache = cacheRef.current;
    return () => {
      for (const tex of cache.values()) {
        tex.dispose();
      }
      cache.clear();
    };
  }, []);

  const bodyMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#0F172A',
        roughness: 0.45,
        metalness: 0.25,
      }),
    [],
  );

  const rimMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#334155',
        roughness: 0.35,
        metalness: 0.5,
      }),
    [],
  );

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();
    const targetRotY = -0.14 + state.pointer.x * 0.28;
    const targetRotX = 0.05 - state.pointer.y * 0.14;

    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      targetRotY,
      0.06,
    );
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      targetRotX,
      0.06,
    );
    groupRef.current.position.y = Math.sin(t * 1.4) * 0.05;
  });

  return (
    <group ref={groupRef}>
      <mesh material={rimMat}>
        <boxGeometry args={[2.12, 4.4, 0.12]} />
      </mesh>
      <mesh material={bodyMat}>
        <boxGeometry args={[2.06, 4.34, 0.15]} />
      </mesh>
      <mesh position={[0, 0, 0.082]}>
        <planeGeometry args={[1.92, 4.16]} />
        {texture ? (
          <meshBasicMaterial
            key={`tex-${screenUrl}`}
            map={texture}
            color="#FFFFFF"
            toneMapped={false}
          />
        ) : (
          <meshBasicMaterial key="placeholder" color="#E2E8F0" />
        )}
      </mesh>
      <mesh position={[0, 2.0, 0.086]} material={bodyMat}>
        <boxGeometry args={[0.36, 0.05, 0.01]} />
      </mesh>
    </group>
  );
}

interface HeroPhoneSceneProps {
  screenUrl: string;
}

export function HeroPhoneScene({ screenUrl }: HeroPhoneSceneProps) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 5.45], fov: 44 }}
      gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
      style={{ width: '100%', height: '100%', display: 'block' }}
    >
      <ambientLight intensity={1.3} />
      <directionalLight position={[3, 4, 5]} intensity={0.9} />
      <directionalLight position={[-3, -2, 3]} intensity={0.4} />
      <PhoneModel screenUrl={screenUrl} />
    </Canvas>
  );
}
