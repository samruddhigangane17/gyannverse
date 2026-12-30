'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Billboard, Float, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import type { IslandConfig, IslandSlug } from '@/types';
import { CanvasPillLabel } from './CanvasPillLabel';

interface IslandMeshProps {
  island: IslandConfig;
  position: [number, number, number];
  hovered: boolean;
  selected: boolean;
  dimmed?: boolean;
  completed?: boolean;
  reducedMotion?: boolean;
  showLabel?: boolean;
  scale?: number;
  onHover?: (slug: IslandSlug | null) => void;
  onSelect?: (slug: IslandSlug) => void;
}

const ISLAND_ASPECT: Record<IslandSlug, number> = {
  prithvi: 478 / 481,
  jal: 505 / 464,
  agni: 492 / 374,
  vayu: 479 / 380,
  akash: 508 / 384,
};

function createSoftGlowTexture(hex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 124);
    grad.addColorStop(0, `${hex}66`);
    grad.addColorStop(0.45, `${hex}26`);
    grad.addColorStop(1, `${hex}00`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function IslandMesh({
  island,
  position,
  hovered,
  selected,
  dimmed = false,
  completed = false,
  reducedMotion = false,
  showLabel = true,
  scale = 1,
  onHover,
  onSelect,
}: IslandMeshProps) {
  const groupRef = useRef<THREE.Group>(null);
  const islandMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const glowMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const targetScale = selected
    ? scale * 1.12
    : hovered
    ? scale * 1.08
    : dimmed
    ? scale * 0.94
    : scale;

  const { texture, glowTex } = useMemo(() => {
    const loader = new THREE.TextureLoader();
    const tex = loader.load(`/images/islands/${island.slug}.webp`);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return {
      texture: tex,
      glowTex: createSoftGlowTexture(island.accentHex),
    };
  }, [island.slug, island.accentHex]);

  useEffect(() => {
    return () => {
      texture.dispose();
      glowTex.dispose();
    };
  }, [texture, glowTex]);

  useFrame((_, delta) => {
    const damp = reducedMotion ? 1 : 1 - Math.exp(-8 * delta);
    if (groupRef.current) {
      const s = THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, damp);
      groupRef.current.scale.setScalar(s);
    }
    if (islandMatRef.current) {
      const targetOpacity = dimmed ? 0.58 : 1;
      islandMatRef.current.opacity = THREE.MathUtils.lerp(
        islandMatRef.current.opacity,
        targetOpacity,
        damp
      );
    }
    if (glowMatRef.current) {
      const targetGlow =
        hovered || selected ? 1 : dimmed ? 0.15 : completed ? 0.72 : 0.45;
      glowMatRef.current.opacity = THREE.MathUtils.lerp(
        glowMatRef.current.opacity,
        targetGlow,
        damp
      );
    }
  });

  const planeHeight = 3.55;
  const planeWidth = planeHeight * ISLAND_ASPECT[island.slug];

  const body = (
    <group
      ref={groupRef}
      position={position}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = onSelect ? 'pointer' : 'default';
        onHover?.(island.slug);
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'default';
        onHover?.(null);
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect?.(island.slug);
      }}
    >
      <Billboard follow lockX={false} lockY={false} lockZ={false}>
        <mesh position={[0, 0, -0.05]}>
          <circleGeometry args={[1.95, 24]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>

        <mesh position={[0, 0.05, -0.35]}>
          <planeGeometry args={[5.4, 5.4]} />
          <meshBasicMaterial
            ref={glowMatRef}
            map={glowTex}
            transparent
            opacity={0.45}
            depthWrite={false}
          />
        </mesh>

        <mesh position={[0, 0, 0]}>
          <planeGeometry args={[planeWidth, planeHeight]} />
          <meshBasicMaterial
            ref={islandMatRef}
            map={texture}
            transparent
            opacity={1}
            alphaTest={0.04}
            toneMapped={false}
          />
        </mesh>
      </Billboard>

      {!reducedMotion && !dimmed && (
        <Sparkles
          count={hovered || selected ? 26 : 12}
          scale={[3.4, 2.8, 1.8]}
          size={hovered || selected ? 2.5 : 1.7}
          speed={0.32}
          opacity={hovered || selected ? 0.9 : 0.55}
          color={island.accentHex}
        />
      )}

      <pointLight
        position={[0, 0.5, 1.2]}
        intensity={hovered || selected ? 2.2 : dimmed ? 0.35 : 0.9}
        distance={7}
        color={island.accentHex}
      />

      {showLabel && !dimmed ? (
        <CanvasPillLabel
          position={[0, -0.78, 0.85]}
          title={`${island.name.toUpperCase()}${completed ? ' ✦' : ''}`}
          subtitle={island.elementLabel}
          accentHex={island.accentHex}
          highlighted={hovered || selected}
          scaleWidth={2.05}
        />
      ) : null}
    </group>
  );

  if (reducedMotion) {
    return body;
  }

  return (
    <Float speed={1.2} rotationIntensity={0.03} floatIntensity={0.28}>
      {body}
    </Float>
  );
}
