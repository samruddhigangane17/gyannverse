'use client';

import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Billboard, Float, Line, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { ISLANDS } from '@/lib/data/islands';
import type { GameId, IslandSlug } from '@/types';
import { CanvasPillLabel } from './CanvasPillLabel';
import { CosmicBackdrop } from './CosmicBackdrop';
import { IslandMesh } from './IslandMesh';

export type WorldFocusTarget = IslandSlug | 'kalpavriksha';

export const ISLAND_POSITIONS: Record<IslandSlug, [number, number, number]> = {
  prithvi: [-6.15, 1.45, -1.0],
  jal: [-4.75, -1.65, 1.1],
  agni: [0, -1.95, 1.7],
  vayu: [4.8, 1.65, -1.0],
  akash: [6.05, -1.35, 1.1],
};

const KALPA_POSITION: [number, number, number] = [0, 2.35, -2.8];

function createSoftGoldenBeamAndHalo(): {
  haloTex: THREE.CanvasTexture;
  beamTex: THREE.CanvasTexture;
} {
  const haloCanvas = document.createElement('canvas');
  haloCanvas.width = 256;
  haloCanvas.height = 256;
  const hCtx = haloCanvas.getContext('2d');
  if (hCtx) {
    const g = hCtx.createRadialGradient(128, 128, 8, 128, 128, 124);
    g.addColorStop(0, 'rgba(253, 230, 138, 0.52)');
    g.addColorStop(0.45, 'rgba(245, 158, 11, 0.22)');
    g.addColorStop(1, 'rgba(245, 158, 11, 0)');
    hCtx.fillStyle = g;
    hCtx.fillRect(0, 0, 256, 256);
  }
  const haloTex = new THREE.CanvasTexture(haloCanvas);
  haloTex.colorSpace = THREE.SRGBColorSpace;

  const beamCanvas = document.createElement('canvas');
  beamCanvas.width = 128;
  beamCanvas.height = 256;
  const bCtx = beamCanvas.getContext('2d');
  if (bCtx) {
    const horiz = bCtx.createLinearGradient(0, 0, 128, 0);
    horiz.addColorStop(0, 'rgba(253, 230, 138, 0)');
    horiz.addColorStop(0.5, 'rgba(253, 230, 138, 0.32)');
    horiz.addColorStop(1, 'rgba(253, 230, 138, 0)');
    bCtx.fillStyle = horiz;
    bCtx.fillRect(0, 0, 128, 256);

    bCtx.globalCompositeOperation = 'destination-in';
    const vert = bCtx.createLinearGradient(0, 0, 0, 256);
    vert.addColorStop(0, 'rgba(0,0,0,0)');
    vert.addColorStop(0.35, 'rgba(0,0,0,0.8)');
    vert.addColorStop(0.85, 'rgba(0,0,0,1)');
    vert.addColorStop(1, 'rgba(0,0,0,0)');
    bCtx.fillStyle = vert;
    bCtx.fillRect(0, 0, 128, 256);
  }
  const beamTex = new THREE.CanvasTexture(beamCanvas);
  beamTex.colorSpace = THREE.SRGBColorSpace;

  return { haloTex, beamTex };
}

function WorldCameraController({
  hoveredTarget,
  selectedTarget,
  reducedMotion,
}: {
  hoveredTarget: WorldFocusTarget | null;
  selectedTarget: WorldFocusTarget | null;
  reducedMotion: boolean;
}) {
  const { camera, pointer, size } = useThree();
  const desiredPos = useRef(new THREE.Vector3(0, 0.15, 13.0));
  const desiredLook = useRef(new THREE.Vector3(0, 0.05, -0.8));
  const currentLook = useRef(new THREE.Vector3(0, 0.05, -0.8));
  const initializedRef = useRef(false);

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;
    const isNarrow = size.width < 640;
    if (reducedMotion) {
      camera.position.set(0, isNarrow ? 0.25 : 0.15, isNarrow ? 24.5 : 13.0);
    } else {
      camera.position.set(0, 0.72, isNarrow ? 29.0 : 17.5);
    }
    camera.lookAt(0, 0.05, -0.8);
  }, [camera, reducedMotion, size.width]);

  useFrame((_, delta) => {
    const isNarrow = size.width < 640;

    if (selectedTarget) {
      // Smooth full focus zoom when an island is selected, offset slightly left on desktop for the right Inspector card
      const [ix, iy, iz] =
        selectedTarget === 'kalpavriksha'
          ? KALPA_POSITION
          : ISLAND_POSITIONS[selectedTarget];

      const zoomDist =
        selectedTarget === 'kalpavriksha'
          ? isNarrow
            ? 8.5
            : 6.8
          : isNarrow
          ? 7.2
          : 5.5;

      const panelOffsetX = isNarrow ? 0 : 1.15;
      desiredPos.current.set(ix * 0.85 + panelOffsetX, iy + 0.18, iz + zoomDist);
      desiredLook.current.set(ix + (isNarrow ? 0 : 0.75), iy - 0.15, iz);
    } else if (hoveredTarget) {
      // Subtle, steady hover lean (no jarring jump under the cursor)
      const [ix, iy, iz] =
        hoveredTarget === 'kalpavriksha'
          ? KALPA_POSITION
          : ISLAND_POSITIONS[hoveredTarget];

      const lean = 0.28;
      desiredPos.current.set(
        THREE.MathUtils.lerp(0, ix, lean),
        THREE.MathUtils.lerp(0.15, iy + 0.2, lean),
        THREE.MathUtils.lerp(isNarrow ? 24.5 : 13.0, iz + 7.2, 0.42)
      );
      desiredLook.current.set(
        THREE.MathUtils.lerp(0, ix, 0.38),
        THREE.MathUtils.lerp(0.05, iy - 0.1, 0.38),
        THREE.MathUtils.lerp(-0.8, iz, 0.38)
      );
    } else {
      const parallaxX = reducedMotion ? 0 : pointer.x * 0.55;
      const parallaxY = reducedMotion ? 0 : pointer.y * 0.25;
      desiredPos.current.set(
        parallaxX,
        (isNarrow ? 0.25 : 0.15) + parallaxY,
        isNarrow ? 24.5 : 13.0
      );
      desiredLook.current.set(0, 0.05, -0.8);
    }

    const rate = selectedTarget ? 4.4 : hoveredTarget ? 3.2 : 3.8;
    const alpha = reducedMotion ? 1 : 1 - Math.exp(-rate * delta);
    camera.position.lerp(desiredPos.current, alpha);
    currentLook.current.lerp(desiredLook.current, alpha);
    camera.lookAt(currentLook.current);
  });

  return null;
}

function KalpavrikshaHeroIsland({
  crystals,
  hovered,
  selected,
  dimmed,
  reducedMotion,
  onHover,
  onSelect,
}: {
  crystals: number;
  hovered: boolean;
  selected: boolean;
  dimmed: boolean;
  reducedMotion: boolean;
  onHover: (target: WorldFocusTarget | null) => void;
  onSelect: (target: WorldFocusTarget) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const matRef = useRef<THREE.MeshBasicMaterial>(null);

  const { texture, haloTex, beamTex } = useMemo(() => {
    const loader = new THREE.TextureLoader();
    const tex = loader.load('/images/islands/kalpavriksha.webp');
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    const soft = createSoftGoldenBeamAndHalo();
    return { texture: tex, ...soft };
  }, []);

  useEffect(() => {
    return () => {
      texture.dispose();
      haloTex.dispose();
      beamTex.dispose();
    };
  }, [texture, haloTex, beamTex]);

  useFrame((_, delta) => {
    const damp = reducedMotion ? 1 : 1 - Math.exp(-7 * delta);
    if (groupRef.current) {
      const targetScale = selected ? 1.1 : hovered ? 1.06 : dimmed ? 0.94 : 1.0;
      const s = THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, damp);
      groupRef.current.scale.setScalar(s);
    }
    if (matRef.current) {
      matRef.current.opacity = THREE.MathUtils.lerp(
        matRef.current.opacity,
        dimmed ? 0.58 : 1,
        damp
      );
    }
  });

  const height = 5.15;
  const width = height * (487 / 502);

  return (
    <Float
      speed={reducedMotion ? 0 : 0.85}
      floatIntensity={reducedMotion ? 0 : 0.16}
      rotationIntensity={0}
    >
      <group
        ref={groupRef}
        position={KALPA_POSITION}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
          onHover('kalpavriksha');
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'default';
          onHover(null);
        }}
        onClick={(e) => {
          e.stopPropagation();
          onSelect('kalpavriksha');
        }}
      >
        <Billboard follow lockX={false} lockY={false} lockZ={false}>
          <mesh position={[0, 0.2, -0.05]}>
            <circleGeometry args={[2.35, 24]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
          <mesh position={[0, 1.8, -0.5]}>
            <planeGeometry args={[4.4, 9.0]} />
            <meshBasicMaterial
              map={beamTex}
              transparent
              opacity={dimmed ? 0.3 : hovered || selected ? 0.92 : 0.7}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[0, 0.3, -0.4]}>
            <planeGeometry args={[9.2, 9.2]} />
            <meshBasicMaterial
              map={haloTex}
              transparent
              opacity={dimmed ? 0.35 : hovered || selected ? 1 : 0.85 + Math.min(5, crystals) * 0.03}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[0, 0, 0]}>
            <planeGeometry args={[width, height]} />
            <meshBasicMaterial
              ref={matRef}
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
            count={hovered || selected ? 60 : 46}
            scale={[5.8, 4.6, 2.2]}
            size={2.7}
            speed={0.26}
            opacity={0.85}
            color="#FDE68A"
          />
        )}

        <pointLight
          position={[0, 1.2, 1.6]}
          intensity={dimmed ? 1.0 : hovered || selected ? 3.5 : 2.8}
          distance={15}
          color="#FBBF24"
        />

        {!dimmed ? (
          <CanvasPillLabel
            position={[0, -0.58, 0.95]}
            title="Kalpavriksha"
            subtitle={`${crystals}/5 Crystals`}
            accentHex="#FBBF24"
            highlighted
            scaleWidth={2.45}
          />
        ) : null}
      </group>
    </Float>
  );
}

export default function WorldMapScene({
  hoveredTarget,
  selectedTarget,
  crystals,
  crystalsAwardedByGame,
  reducedMotion,
  onHover,
  onSelect,
  onClearSelection,
}: {
  hoveredTarget: WorldFocusTarget | null;
  selectedTarget: WorldFocusTarget | null;
  crystals: number;
  crystalsAwardedByGame: Partial<Record<GameId, boolean>>;
  reducedMotion: boolean;
  onHover: (target: WorldFocusTarget | null) => void;
  onSelect: (target: WorldFocusTarget) => void;
  onClearSelection: () => void;
}) {
  const { innerLoopPoints, outerLoopPoints } = useMemo(() => {
    const innerCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(0, -1.8, 1.5),
        new THREE.Vector3(-4.4, -1.4, 0.8),
        new THREE.Vector3(-5.8, 1.0, -0.9),
        new THREE.Vector3(0, 1.45, -2.4),
        new THREE.Vector3(4.6, 1.2, -0.9),
        new THREE.Vector3(5.6, -1.2, 0.8),
      ],
      true
    );
    const outerCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-2.6, -2.6, 1.8),
        new THREE.Vector3(-6.7, -0.1, 0.2),
        new THREE.Vector3(-3.5, 1.9, -2.0),
        new THREE.Vector3(3.5, 1.9, -2.0),
        new THREE.Vector3(6.7, -0.1, 0.2),
        new THREE.Vector3(2.6, -2.6, 1.8),
      ],
      true
    );
    return {
      innerLoopPoints: innerCurve.getPoints(108),
      outerLoopPoints: outerCurve.getPoints(108),
    };
  }, []);

  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{
        position: reducedMotion ? [0, 0.15, 13.0] : [0, 0.72, 17.5],
        fov: 46,
        near: 0.1,
        far: 95,
      }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      onPointerMissed={() => onClearSelection()}
    >
      <WorldCameraController
        hoveredTarget={hoveredTarget}
        selectedTarget={selectedTarget}
        reducedMotion={reducedMotion}
      />
      <CosmicBackdrop duskMode reducedMotion={reducedMotion} />

      <mesh position={[0, 0, -18]} onPointerOver={() => onHover(null)}>
        <planeGeometry args={[80, 45]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      <Line
        points={innerLoopPoints}
        color="#FDE68A"
        lineWidth={1.6}
        transparent
        opacity={selectedTarget ? 0.22 : 0.48}
      />
      <Line
        points={outerLoopPoints}
        color="#D8B978"
        lineWidth={1}
        transparent
        opacity={selectedTarget ? 0.12 : 0.26}
      />

      <KalpavrikshaHeroIsland
        crystals={crystals}
        hovered={hoveredTarget === 'kalpavriksha'}
        selected={selectedTarget === 'kalpavriksha'}
        dimmed={Boolean(selectedTarget && selectedTarget !== 'kalpavriksha')}
        reducedMotion={reducedMotion}
        onHover={onHover}
        onSelect={onSelect}
      />

      {ISLANDS.map((island) => (
        <IslandMesh
          key={island.slug}
          island={island}
          position={ISLAND_POSITIONS[island.slug]}
          hovered={hoveredTarget === island.slug}
          selected={selectedTarget === island.slug}
          dimmed={Boolean(selectedTarget && selectedTarget !== island.slug)}
          completed={Boolean(crystalsAwardedByGame[island.gameId])}
          reducedMotion={reducedMotion}
          scale={island.slug === 'prithvi' || island.slug === 'vayu' ? 0.94 : 1.0}
          onHover={onHover}
          onSelect={onSelect}
        />
      ))}
    </Canvas>
  );
}
