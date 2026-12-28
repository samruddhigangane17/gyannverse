'use client';

import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Sparkles, Stars } from '@react-three/drei';
import * as THREE from 'three';

function BreathingLotus3D({
  breathPhase,
  reducedMotion,
}: {
  breathPhase: 'inhale' | 'hold' | 'exhale';
  reducedMotion: boolean;
}) {
  const lotusRef = useRef<THREE.Group>(null);
  const targetScale =
    breathPhase === 'inhale' ? 1.28 : breathPhase === 'hold' ? 1.28 : 0.92;

  useFrame((_, delta) => {
    if (!lotusRef.current) return;
    const s = THREE.MathUtils.lerp(
      lotusRef.current.scale.x,
      reducedMotion ? 1.05 : targetScale,
      Math.min(1, delta * 1.4)
    );
    lotusRef.current.scale.setScalar(s);
    if (!reducedMotion) {
      lotusRef.current.rotation.y += delta * 0.12;
    }
  });

  return (
    <group ref={lotusRef} position={[0, -0.58, 0]}>
      {/* Emerald lily pad */}
      <mesh position={[0, -0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.1, 24]} />
        <meshStandardMaterial color="#0f766e" roughness={0.75} />
      </mesh>

      {/* Outer lotus petals */}
      {Array.from({ length: 8 }).map((_, i) => {
        const angle = (i / 8) * Math.PI * 2;
        return (
          <mesh
            key={`outer-${i}`}
            position={[Math.cos(angle) * 0.48, 0.16, Math.sin(angle) * 0.48]}
            rotation={[0.68, -angle, 0]}
          >
            <coneGeometry args={[0.24, 0.55, 5]} />
            <meshStandardMaterial
              color="#f9a8d4"
              emissive="#ec4899"
              emissiveIntensity={0.35}
            />
          </mesh>
        );
      })}

      {/* Inner lotus petals */}
      {Array.from({ length: 6 }).map((_, i) => {
        const angle = (i / 6) * Math.PI * 2 + 0.3;
        return (
          <mesh
            key={`inner-${i}`}
            position={[Math.cos(angle) * 0.25, 0.26, Math.sin(angle) * 0.25]}
            rotation={[0.35, -angle, 0]}
          >
            <coneGeometry args={[0.17, 0.45, 5]} />
            <meshStandardMaterial
              color="#fbcfe8"
              emissive="#f472b6"
              emissiveIntensity={0.55}
            />
          </mesh>
        );
      })}

      {/* Golden lotus heart */}
      <mesh position={[0, 0.32, 0]}>
        <sphereGeometry args={[0.18, 14, 14]} />
        <meshStandardMaterial
          color="#fde68a"
          emissive="#facc15"
          emissiveIntensity={1.1}
        />
      </mesh>
      <pointLight position={[0, 0.7, 0]} intensity={1.8} distance={7} color="#f9a8d4" />
    </group>
  );
}

function PondRippleRing({
  rippleKey,
  reducedMotion,
}: {
  rippleKey: number;
  reducedMotion: boolean;
}) {
  const ringRef = useRef<THREE.Mesh>(null);
  const progressRef = useRef(0);
  const lastKeyRef = useRef(rippleKey);

  useFrame((_, delta) => {
    if (lastKeyRef.current !== rippleKey) {
      lastKeyRef.current = rippleKey;
      progressRef.current = 0;
    }
    if (!ringRef.current) return;
    if (reducedMotion) {
      ringRef.current.scale.setScalar(1.8);
      return;
    }
    progressRef.current = (progressRef.current + delta * 0.45) % 1;
    const scale = 0.9 + progressRef.current * 2.8;
    ringRef.current.scale.setScalar(scale);
    const mat = ringRef.current.material as THREE.MeshBasicMaterial;
    mat.opacity = Math.max(0, 0.65 * (1 - progressRef.current));
  });

  return (
    <mesh ref={ringRef} position={[0, -0.68, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.85, 0.95, 48]} />
      <meshBasicMaterial color="#67e8f9" transparent opacity={0.55} side={THREE.DoubleSide} />
    </mesh>
  );
}

export default function ShantiPondScene({
  breathPhase,
  rippleKey,
  reducedMotion,
  onPondClick,
}: {
  breathPhase: 'inhale' | 'hold' | 'exhale';
  rippleKey: number;
  reducedMotion: boolean;
  onPondClick: () => void;
}) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 2.5, 6.4], fov: 46 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
    >
      <color attach="background" args={['#060919']} />
      <fog attach="fog" args={['#060919', 10, 28]} />

      <ambientLight intensity={0.45} color="#a5b4fc" />
      <directionalLight position={[-4, 8, -6]} intensity={0.95} color="#e0f2fe" />

      <Stars
        radius={28}
        depth={16}
        count={1200}
        factor={3}
        fade
        speed={reducedMotion ? 0 : 0.2}
      />

      {!reducedMotion && (
        <Sparkles
          count={75}
          scale={[10, 4, 8]}
          size={2.6}
          speed={0.2}
          opacity={0.75}
          color="#fde68a"
        />
      )}

      {/* Glowing moon */}
      <mesh position={[-3.6, 3.6, -10]}>
        <sphereGeometry args={[1.15, 24, 24]} />
        <meshBasicMaterial color="#fef9c3" />
      </mesh>
      <pointLight position={[-3.6, 3.6, -8]} intensity={1.5} distance={22} color="#bae6fd" />

      {/* Sanctuary floating pond island */}
      <group onClick={onPondClick}>
        <mesh position={[0, -1.05, 0]}>
          <cylinderGeometry args={[4.4, 3.2, 0.7, 24]} />
          <meshStandardMaterial color="#162038" roughness={0.9} />
        </mesh>
        <mesh position={[0, -0.71, 0]}>
          <cylinderGeometry args={[4.05, 4.05, 0.06, 32]} />
          <meshStandardMaterial
            color="#0c4a6e"
            emissive="#0284c7"
            emissiveIntensity={0.28}
            metalness={0.45}
            roughness={0.18}
          />
        </mesh>
      </group>

      {/* Peaceful shoreline trees & waterfall */}
      {[
        [-3.0, 0.1, -2.0],
        [3.1, 0.05, -1.8],
        [-2.4, -0.05, -2.9],
      ].map(([x, y, z], idx) => (
        <group key={idx} position={[x, y, z]}>
          <mesh position={[0, -0.45, 0]}>
            <cylinderGeometry args={[0.08, 0.12, 0.7, 6]} />
            <meshStandardMaterial color="#451a03" />
          </mesh>
          <mesh position={[0, 0.15, 0]}>
            <coneGeometry args={[0.55, 1.15, 7]} />
            <meshStandardMaterial color="#065f46" emissive="#047857" emissiveIntensity={0.15} />
          </mesh>
        </group>
      ))}

      {/* Moonlit waterfall */}
      <Float speed={reducedMotion ? 0 : 0.8} floatIntensity={0.05} rotationIntensity={0}>
        <mesh position={[2.2, 0.35, -3.2]} rotation={[0.1, -0.35, 0]}>
          <boxGeometry args={[0.65, 2.2, 0.08]} />
          <meshStandardMaterial
            color="#bae6fd"
            emissive="#38bdf8"
            emissiveIntensity={0.7}
            transparent
            opacity={0.72}
          />
        </mesh>
      </Float>

      <BreathingLotus3D breathPhase={breathPhase} reducedMotion={reducedMotion} />
      <PondRippleRing rippleKey={rippleKey} reducedMotion={reducedMotion} />
    </Canvas>
  );
}
