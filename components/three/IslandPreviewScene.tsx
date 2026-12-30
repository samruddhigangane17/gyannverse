'use client';

import { Canvas, useThree } from '@react-three/fiber';
import { Float, OrbitControls, Sparkles } from '@react-three/drei';
import type { IslandConfig } from '@/types';
import { CosmicBackdrop } from './CosmicBackdrop';
import { IslandMesh } from './IslandMesh';

function SanctuaryStageContent({
  island,
  reducedMotion,
}: {
  island: IslandConfig;
  reducedMotion: boolean;
}) {
  const { size } = useThree();
  const isDesktop = size.width >= 1024;
  const islandPos: [number, number, number] = isDesktop
    ? [-1.65, -0.05, 0]
    : [0, 1.05, 0];

  return (
    <>
      <CosmicBackdrop duskMode reducedMotion={reducedMotion} starIntensity={0.85} />

      {/* Element-tinted atmospheric lighting */}
      <pointLight
        position={[isDesktop ? -2.2 : 0, 2.2, 3.2]}
        intensity={2.4}
        distance={18}
        color={island.accentHex}
      />
      <pointLight
        position={[2.8, -1.8, 2.4]}
        intensity={1.3}
        distance={16}
        color={island.secondaryHex}
      />

      {!reducedMotion ? (
        <Sparkles
          count={70}
          scale={[14, 8, 8]}
          size={2.6}
          speed={0.28}
          opacity={0.75}
          color={island.accentHex}
        />
      ) : null}

      <Float
        speed={reducedMotion ? 0 : 0.9}
        floatIntensity={reducedMotion ? 0 : 0.22}
        rotationIntensity={0}
      >
        <IslandMesh
          island={island}
          position={islandPos}
          hovered={false}
          selected
          reducedMotion={reducedMotion}
          showLabel={false}
          scale={isDesktop ? 1.48 : 1.08}
        />
      </Float>

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        enableRotate={!reducedMotion}
        enableDamping
        dampingFactor={0.05}
        rotateSpeed={0.45}
        minAzimuthAngle={-0.36}
        maxAzimuthAngle={0.36}
        minPolarAngle={1.2}
        maxPolarAngle={1.68}
        target={isDesktop ? [-0.6, 0, 0] : [0, 0.2, 0]}
      />
    </>
  );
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
      camera={{ position: [0, 0.35, 6.2], fov: 46 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
    >
      <SanctuaryStageContent island={island} reducedMotion={reducedMotion} />
    </Canvas>
  );
}
