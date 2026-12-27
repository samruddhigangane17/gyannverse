'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Sparkles, Stars } from '@react-three/drei';
import * as THREE from 'three';

function createSoftMistTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
    grad.addColorStop(0, 'rgba(232, 212, 255, 0.28)');
    grad.addColorStop(0.55, 'rgba(196, 170, 235, 0.12)');
    grad.addColorStop(1, 'rgba(30, 25, 68, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function CosmicBackdrop({
  reducedMotion = false,
  starIntensity = 1,
  duskMode = false,
}: {
  reducedMotion?: boolean;
  starIntensity?: number;
  duskMode?: boolean;
}) {
  const mistGroupRef = useRef<THREE.Group>(null);

  const { backdropTex, mistTex } = useMemo(() => {
    if (!duskMode) {
      return { backdropTex: null, mistTex: null };
    }
    const loader = new THREE.TextureLoader();
    const bTex = loader.load('/images/islands/world-backdrop.webp');
    bTex.colorSpace = THREE.SRGBColorSpace;
    bTex.anisotropy = 4;

    return {
      backdropTex: bTex,
      mistTex: createSoftMistTexture(),
    };
  }, [duskMode]);

  useEffect(() => {
    return () => {
      backdropTex?.dispose();
      mistTex?.dispose();
    };
  }, [backdropTex, mistTex]);

  useFrame(({ clock }) => {
    if (reducedMotion || !mistGroupRef.current) return;
    mistGroupRef.current.position.x = Math.sin(clock.getElapsedTime() * 0.15) * 0.45;
  });

  return (
    <>
      <color attach="background" args={[duskMode ? '#141132' : '#070918']} />
      <fog attach="fog" args={[duskMode ? '#291f52' : '#080a1c', 26, 70]} />

      <ambientLight intensity={duskMode ? 0.85 : 0.45} color="#dcd6ff" />
      <directionalLight
        position={[0, 8, -14]}
        intensity={duskMode ? 1.45 : 1.15}
        color="#ffe2a8"
      />
      <pointLight
        position={[0, 3, -10]}
        intensity={duskMode ? 3.5 : 1.2}
        distance={38}
        color="#fbbf24"
      />

      {/* Full-bleed photorealistic cosmic sky + sunset cloud sea + distant islets */}
      {duskMode && backdropTex ? (
        <mesh position={[0, 0.2, -24]}>
          <planeGeometry args={[76, 42.75]} />
          <meshBasicMaterial map={backdropTex} toneMapped={false} depthWrite={false} />
        </mesh>
      ) : null}

      <Stars
        radius={42}
        depth={26}
        count={Math.round(1600 * starIntensity)}
        factor={3.2}
        saturation={0.35}
        fade
        speed={reducedMotion ? 0 : 0.35}
      />

      {!reducedMotion && (
        <Sparkles
          count={130}
          scale={[26, 13, 18]}
          size={2.3}
          speed={0.2}
          opacity={0.65}
          color="#FDE68A"
        />
      )}

      {/* Subtle 3D floating rock islets in mid-distance for parallax depth */}
      {duskMode ? (
        <group>
          <Float speed={reducedMotion ? 0 : 0.7} floatIntensity={0.18} rotationIntensity={0}>
            <mesh position={[-3.3, 2.2, -9.5]}>
              <coneGeometry args={[0.24, 0.55, 6]} />
              <meshStandardMaterial color="#4a3d6b" roughness={0.95} />
            </mesh>
          </Float>
          <Float speed={reducedMotion ? 0 : 0.8} floatIntensity={0.2} rotationIntensity={0}>
            <mesh position={[8.6, 1.8, -11]}>
              <coneGeometry args={[0.34, 0.75, 6]} />
              <meshStandardMaterial color="#3c335c" roughness={0.95} />
            </mesh>
          </Float>
          <Float speed={reducedMotion ? 0 : 0.65} floatIntensity={0.15} rotationIntensity={0}>
            <mesh position={[3.6, -2.5, -7.5]}>
              <coneGeometry args={[0.2, 0.45, 5]} />
              <meshStandardMaterial color="#4c3e6e" roughness={0.95} />
            </mesh>
          </Float>
        </group>
      ) : null}

      {/* Gentle foreground drifting mist wisps tying islands into the cloud sea */}
      {duskMode && mistTex ? (
        <group ref={mistGroupRef}>
          {[
            [-6.5, -2.6, 0.2, 8.5, 4.2],
            [0, -3.2, 0.4, 10, 4.5],
            [6.5, -2.6, 0.2, 8.5, 4.2],
            [-3.0, -0.5, -2.0, 7.5, 3.8],
            [3.2, -0.4, -2.0, 7.5, 3.8],
          ].map(([x, y, z, sx, sy], idx) => (
            <sprite key={idx} position={[x, y, z]} scale={[sx, sy, 1]}>
              <spriteMaterial
                map={mistTex}
                transparent
                opacity={0.7}
                depthWrite={false}
              />
            </sprite>
          ))}
        </group>
      ) : null}
    </>
  );
}
