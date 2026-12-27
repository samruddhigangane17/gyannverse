'use client';

import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import gsap from 'gsap';
import * as THREE from 'three';
import { ISLANDS } from '@/lib/data/islands';
import { CosmicBackdrop } from './CosmicBackdrop';
import { IslandMesh } from './IslandMesh';

const DISTANT_POSITIONS: [number, number, number][] = [
  [-7.2, -0.4, -7.5],
  [-3.8, 1.3, -10.5],
  [0, -0.8, -11.5],
  [3.9, 1.4, -10.2],
  [7.2, -0.3, -7.5],
];

function GoldenLogoFormation({
  introProgress,
  warping,
  reducedMotion,
}: {
  introProgress: number;
  warping: boolean;
  reducedMotion: boolean;
}) {
  const pointsRef = useRef<THREE.Points>(null);
  const emblemRef = useRef<THREE.Group>(null);
  const count = 420;

  const { initialPositions, targetPositions } = useMemo(() => {
    const initial = new Float32Array(count * 3);
    const target = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 12;
      const radius = 3.5 + ((i * 37) % 100) / 14;
      initial[i * 3] = Math.cos(angle) * radius;
      initial[i * 3 + 1] = (((i * 53) % 100) / 50 - 1) * 4.5;
      initial[i * 3 + 2] = Math.sin(angle) * radius - 2;

      const tAngle = (i / count) * Math.PI * 2;
      const petalR = i % 3 === 0 ? 1.85 : 1.15 + Math.sin(tAngle * 6) * 0.35;
      target[i * 3] = Math.cos(tAngle) * petalR;
      target[i * 3 + 1] = Math.sin(tAngle) * petalR + 0.6;
      target[i * 3 + 2] = Math.sin(tAngle * 3) * 0.25;
    }
    return { initialPositions: initial, targetPositions: target };
  }, []);

  const currentPositions = useMemo(
    () => new Float32Array(initialPositions),
    [initialPositions]
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (pointsRef.current) {
      const attr = pointsRef.current.geometry.attributes
        .position as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      const k = reducedMotion ? 1 : Math.min(1, introProgress * 1.15);
      for (let i = 0; i < count * 3; i++) {
        arr[i] = THREE.MathUtils.lerp(initialPositions[i], targetPositions[i], k);
      }
      attr.needsUpdate = true;
      if (!reducedMotion) {
        pointsRef.current.rotation.z = t * 0.08;
      }
    }
    if (emblemRef.current && !reducedMotion) {
      emblemRef.current.rotation.y = Math.sin(t * 0.5) * 0.2;
      if (warping) {
        emblemRef.current.scale.lerp(new THREE.Vector3(2.2, 2.2, 2.2), 0.08);
      }
    }
  });

  return (
    <group ref={emblemRef} position={[0, 0.5, 0]}>
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[currentPositions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.085}
          color="#FDE68A"
          transparent
          opacity={Math.min(0.95, 0.25 + introProgress * 0.75)}
          depthWrite={false}
        />
      </points>
      <mesh position={[0, 0.6, 0]} rotation={[0.3, 0, 0]}>
        <torusGeometry args={[1.9, 0.025, 10, 64]} />
        <meshStandardMaterial
          color="#D8B978"
          emissive="#D8B978"
          emissiveIntensity={1.1}
          transparent
          opacity={introProgress * 0.8}
        />
      </mesh>
    </group>
  );
}

function CameraRig({
  warping,
  reducedMotion,
}: {
  warping: boolean;
  reducedMotion: boolean;
}) {
  const { camera } = useThree();
  const desiredVec = useRef(new THREE.Vector3(0, 1.4, 11.5));

  useEffect(() => {
    if (reducedMotion) {
      camera.position.set(0, 1.4, 11.5);
      camera.lookAt(0, 0.3, -4);
      return;
    }
    camera.position.set(0, 2.8, 22);
    const tween = gsap.to(camera.position, {
      x: 0,
      y: 1.4,
      z: 11.5,
      duration: 2.1,
      ease: 'power3.out',
    });
    return () => {
      tween.kill();
    };
  }, [camera, reducedMotion]);

  useEffect(() => {
    if (!warping || reducedMotion) return;
    const tween = gsap.to(camera.position, {
      x: 0,
      y: 0.8,
      z: -6,
      duration: 0.95,
      ease: 'power3.in',
    });
    return () => {
      tween.kill();
    };
  }, [warping, camera, reducedMotion]);

  useFrame((state) => {
    if (warping || reducedMotion) return;
    desiredVec.current.set(
      state.pointer.x * 0.9,
      1.4 + state.pointer.y * 0.45,
      state.camera.position.z
    );
    state.camera.position.lerp(desiredVec.current, 0.04);
    state.camera.lookAt(0, 0.3, -4);
  });

  return null;
}

export default function LandingUniverseScene({
  introProgress,
  warping,
  reducedMotion,
}: {
  introProgress: number;
  warping: boolean;
  reducedMotion: boolean;
}) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 2.8, 22], fov: 48, near: 0.1, far: 90 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
    >
      <CameraRig warping={warping} reducedMotion={reducedMotion} />
      <CosmicBackdrop reducedMotion={reducedMotion} starIntensity={0.9} />

      <GoldenLogoFormation
        introProgress={introProgress}
        warping={warping}
        reducedMotion={reducedMotion}
      />

      {ISLANDS.map((island, idx) => (
        <IslandMesh
          key={island.slug}
          island={island}
          position={DISTANT_POSITIONS[idx]}
          hovered={false}
          selected={false}
          reducedMotion={reducedMotion}
          showLabel={false}
          scale={0.72}
        />
      ))}
    </Canvas>
  );
}
