'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import type { IslandConfig } from '@/types';
import { CosmicBackdrop } from './CosmicBackdrop';
import { IslandMesh } from './IslandMesh';

function ParallaxCamera({ reducedMotion }: { reducedMotion: boolean }) {
  const { camera } = useThree();
  const target = useRef(new THREE.Vector3(0, 0.35, 5.4));

  useFrame((state) => {
    if (reducedMotion) {
      camera.position.set(0, 0.35, 5.4);
      camera.lookAt(0, 0, 0);
      return;
    }
    target.current.set(
      state.pointer.x * 0.75,
      0.35 + state.pointer.y * 0.35,
      5.4
    );
    state.camera.position.lerp(target.current, 0.05);
    state.camera.lookAt(0, 0, 0);
  });

  return null;
}

export default function IslandPreviewScene({
  island,
  reducedMotion,
}: {
  island: IslandConfig;
  reducedMotion: boolean;
}) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0.35, 5.4], fov: 45 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
    >
      <ParallaxCamera reducedMotion={reducedMotion} />
      <CosmicBackdrop duskMode reducedMotion={reducedMotion} starIntensity={0.65} />
      <IslandMesh
        island={island}
        position={[0, 0.1, 0]}
        hovered={false}
        selected
        reducedMotion={reducedMotion}
        showLabel={false}
        scale={1.15}
      />
    </Canvas>
  );
}
