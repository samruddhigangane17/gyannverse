'use client';

import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Sparkles, Stars } from '@react-three/drei';
import * as THREE from 'three';

const RIPPLE_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const RIPPLE_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uRippleAge;
  uniform float uBreathScale;
  uniform float uPondTight;
  varying vec2 vUv;

  void main() {
    vec2 centered = (vUv - 0.5) * 2.0;
    float dist = length(centered);

    float mask = mix(
      smoothstep(1.0, 0.35, dist) * smoothstep(1.0, 0.25, abs(centered.y)),
      smoothstep(1.0, 0.42, dist),
      uPondTight
    );
    if (mask <= 0.001) {
      discard;
    }

    float wave1 = sin(dist * 25.0 - uTime * 1.4) * 0.5 + 0.5;
    float wave2 = sin(dist * 40.0 - uTime * 2.0 + 1.4) * 0.5 + 0.5;
    float ambientShimmer = pow(wave1, 4.0) * (0.16 + 0.08 * uPondTight) + pow(wave2, 6.0) * 0.12;

    float rDist = abs(dist - uRippleAge * 1.05);
    float ringMain = exp(-pow(rDist * 18.0, 2.0)) * (1.0 - smoothstep(0.65, 1.0, uRippleAge));
    float ringEcho = exp(-pow(abs(dist - max(0.0, uRippleAge - 0.14) * 1.05) * 22.0, 2.0)) * (1.0 - smoothstep(0.55, 0.98, uRippleAge)) * 0.6;

    float lotusHalo = exp(-dist * dist * 16.0) * (0.16 + 0.24 * uBreathScale * uPondTight);

    vec3 moonSilver = vec3(0.76, 0.88, 1.0);
    vec3 lotusPink = vec3(0.98, 0.7, 0.85);
    vec3 goldWarm = vec3(0.99, 0.88, 0.62);

    vec3 col = moonSilver * (ambientShimmer + ringEcho * 0.8);
    col += mix(moonSilver, goldWarm, 0.45) * ringMain * 1.25;
    col += mix(lotusPink, goldWarm, 0.35) * lotusHalo;

    float alpha = clamp((ambientShimmer * 0.58 + ringMain * 0.9 + ringEcho * 0.5 + lotusHalo) * mask, 0.0, 0.88);
    gl_FragColor = vec4(col, alpha);
  }
`;

function createSoftGlowTexture(innerHex: string, midHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 6, 128, 128, 124);
    grad.addColorStop(0, innerHex);
    grad.addColorStop(0.45, midHex);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function SanctuaryContent({
  sceneMode,
  breathPhase,
  rippleKey,
  reducedMotion,
  onPondClick,
}: {
  sceneMode: 'krishna' | 'pond';
  breathPhase: 'inhale' | 'hold' | 'exhale';
  rippleKey: number;
  reducedMotion: boolean;
  onPondClick: () => void;
}) {
  const { viewport, pointer } = useThree();

  const worldGroupRef = useRef<THREE.Group>(null);
  const lotusGroupRef = useRef<THREE.Group>(null);
  const lotusGlowRef = useRef<THREE.SpriteMaterial>(null);
  const krishnaRippleMatRef = useRef<THREE.ShaderMaterial>(null);
  const pondRippleMatRef = useRef<THREE.ShaderMaterial>(null);
  const mistRefs = useRef<(THREE.Sprite | null)[]>([]);

  const lastKeyRef = useRef(rippleKey);
  const rippleAgeRef = useRef(0.35);

  const textures = useMemo(() => {
    const loader = new THREE.TextureLoader();

    const krishnaTex = loader.load('/images/shanti/shanti-krishna-backdrop.webp');
    krishnaTex.colorSpace = THREE.SRGBColorSpace;
    krishnaTex.anisotropy = 4;

    const pondTex = loader.load('/images/shanti/shanti-backdrop.webp');
    pondTex.colorSpace = THREE.SRGBColorSpace;
    pondTex.anisotropy = 4;

    const lotusTex = loader.load('/images/shanti/lotus-center.webp');
    lotusTex.colorSpace = THREE.SRGBColorSpace;
    lotusTex.anisotropy = 4;

    const auraTex = createSoftGlowTexture(
      'rgba(253, 212, 236, 0.72)',
      'rgba(249, 168, 212, 0.24)'
    );
    const mistTex = createSoftGlowTexture(
      'rgba(196, 181, 253, 0.26)',
      'rgba(129, 140, 248, 0.08)'
    );

    return { krishnaTex, pondTex, lotusTex, auraTex, mistTex };
  }, []);

  const krishnaUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uRippleAge: { value: 0.35 },
      uBreathScale: { value: 0.8 },
      uPondTight: { value: 0 },
    }),
    []
  );

  const pondUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uRippleAge: { value: 0.35 },
      uBreathScale: { value: 1 },
      uPondTight: { value: 1 },
    }),
    []
  );

  useEffect(() => {
    return () => {
      textures.krishnaTex.dispose();
      textures.pondTex.dispose();
      textures.lotusTex.dispose();
      textures.auraTex.dispose();
      textures.mistTex.dispose();
    };
  }, [textures]);

  const targetBreath =
    breathPhase === 'inhale' ? 1.2 : breathPhase === 'hold' ? 1.24 : 0.94;

  const isNarrow = viewport.width < viewport.height;
  const depthFactor = 1.22;
  const coverScale =
    Math.max(viewport.width / 16, viewport.height / 9) * depthFactor;
  const baseOffsetX = isNarrow
    ? coverScale * (sceneMode === 'pond' ? 2.95 : 2.05)
    : 0;

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);

    if (lastKeyRef.current !== rippleKey) {
      lastKeyRef.current = rippleKey;
      rippleAgeRef.current = 0;
    }

    if (!reducedMotion) {
      rippleAgeRef.current = (rippleAgeRef.current + dt * 0.42) % 1.05;
    } else {
      rippleAgeRef.current = 0.45;
    }

    // Animate breathing lotus in pond stage
    const lotus = lotusGroupRef.current;
    let currentLotusScale = 1;
    if (lotus) {
      const rate = reducedMotion ? 8 : 2.1;
      const desired = reducedMotion ? 1.04 : targetBreath;
      currentLotusScale = THREE.MathUtils.lerp(
        lotus.scale.x,
        desired,
        1 - Math.exp(-rate * dt)
      );
      lotus.scale.setScalar(currentLotusScale);
    }

    if (lotusGlowRef.current) {
      const desiredOpacity =
        breathPhase === 'inhale' ? 0.85 : breathPhase === 'hold' ? 0.92 : 0.48;
      lotusGlowRef.current.opacity = THREE.MathUtils.lerp(
        lotusGlowRef.current.opacity,
        desiredOpacity,
        1 - Math.exp(-2.4 * dt)
      );
    }

    for (const mat of [krishnaRippleMatRef.current, pondRippleMatRef.current]) {
      if (!mat) continue;
      if (!reducedMotion) {
        mat.uniforms.uTime.value += dt;
      }
      mat.uniforms.uRippleAge.value = rippleAgeRef.current;
      mat.uniforms.uBreathScale.value = currentLotusScale;
    }

    if (worldGroupRef.current) {
      const px = reducedMotion ? 0 : -pointer.x * 0.16;
      const py = reducedMotion ? 0 : -pointer.y * 0.09;
      const alpha = 1 - Math.exp(-3.5 * dt);
      worldGroupRef.current.position.x = THREE.MathUtils.lerp(
        worldGroupRef.current.position.x,
        baseOffsetX + px,
        alpha
      );
      worldGroupRef.current.position.y = THREE.MathUtils.lerp(
        worldGroupRef.current.position.y,
        py,
        alpha
      );
    }

    if (!reducedMotion && pondRippleMatRef.current) {
      const t = pondRippleMatRef.current.uniforms.uTime.value;
      mistRefs.current.forEach((sprite, idx) => {
        if (!sprite) return;
        const baseY = idx === 0 ? -2.75 : -2.85;
        sprite.position.y = baseY + Math.sin(t * 0.85 + idx * 1.7) * 0.12;
      });
    }
  });

  const isPond = sceneMode === 'pond';

  return (
    <>
      <color attach="background" args={['#060919']} />
      <Stars
        radius={34}
        depth={18}
        count={880}
        factor={2.6}
        saturation={0.35}
        fade
        speed={reducedMotion ? 0 : 0.25}
      />

      <group
        ref={worldGroupRef}
        position={[baseOffsetX, 0, 0]}
        scale={[coverScale, coverScale, 1]}
      >
        {/* Stage 1: Krishna & Calf Sanctuary */}
        <group visible={!isPond}>
          <mesh position={[0, 0, -2.0]}>
            <planeGeometry args={[16, 9]} />
            <meshBasicMaterial
              map={textures.krishnaTex}
              toneMapped={false}
              depthWrite={false}
            />
          </mesh>

          <mesh
            position={[0.6, -3.55, -1.6]}
            onClick={(e) => {
              if (isPond) return;
              e.stopPropagation();
              onPondClick();
            }}
          >
            <planeGeometry args={[12.5, 1.8]} />
            <shaderMaterial
              ref={krishnaRippleMatRef}
              vertexShader={RIPPLE_VERTEX}
              fragmentShader={RIPPLE_FRAGMENT}
              uniforms={krishnaUniforms}
              transparent
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        </group>

        {/* Stage 2: Moonlight Lotus Pond Island */}
        <group visible={isPond}>
          <mesh position={[0, 0, -2.0]}>
            <planeGeometry args={[16, 9]} />
            <meshBasicMaterial
              map={textures.pondTex}
              toneMapped={false}
              depthWrite={false}
            />
          </mesh>

          <mesh
            position={[-3.0, -0.96, -1.65]}
            onClick={(e) => {
              if (!isPond) return;
              e.stopPropagation();
              onPondClick();
            }}
          >
            <planeGeometry args={[6.15, 2.15]} />
            <shaderMaterial
              ref={pondRippleMatRef}
              vertexShader={RIPPLE_VERTEX}
              fragmentShader={RIPPLE_FRAGMENT}
              uniforms={pondUniforms}
              transparent
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>

          <group
            ref={lotusGroupRef}
            position={[-3.02, -0.68, -1.25]}
            onClick={(e) => {
              if (!isPond) return;
              e.stopPropagation();
              onPondClick();
            }}
          >
            <sprite position={[0, 0.08, -0.1]} scale={[2.6, 1.85, 1]}>
              <spriteMaterial
                ref={lotusGlowRef}
                map={textures.auraTex}
                transparent
                opacity={0.72}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </sprite>

            <sprite position={[0, 0.1, 0]} scale={[1.6, 1.2, 1]}>
              <spriteMaterial
                map={textures.lotusTex}
                transparent
                toneMapped={false}
                depthWrite={false}
              />
            </sprite>
          </group>

          {[
            [-5.45, -2.75, -1.1, 2.5, 1.4],
            [-2.38, -2.85, -1.1, 2.7, 1.4],
          ].map(([x, y, z, sx, sy], idx) => (
            <sprite
              key={idx}
              ref={(el) => {
                mistRefs.current[idx] = el;
              }}
              position={[x, y, z]}
              scale={[sx, sy, 1]}
            >
              <spriteMaterial
                map={textures.mistTex}
                transparent
                opacity={0.75}
                depthWrite={false}
              />
            </sprite>
          ))}
        </group>

        {/* Golden & Moonlit Fireflies */}
        {!reducedMotion ? (
          <Sparkles
            position={[-1.4, -0.2, -0.5]}
            count={65}
            scale={[11, 5.8, 2.5]}
            size={2.5}
            speed={0.22}
            opacity={0.8}
            color="#FDE68A"
          />
        ) : null}
      </group>
    </>
  );
}

export default function ShantiPondScene({
  sceneMode = 'krishna',
  breathPhase,
  rippleKey,
  reducedMotion,
  onPondClick,
}: {
  sceneMode?: 'krishna' | 'pond';
  breathPhase: 'inhale' | 'hold' | 'exhale';
  rippleKey: number;
  reducedMotion: boolean;
  onPondClick: () => void;
}) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 10], fov: 44 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      onPointerMissed={onPondClick}
    >
      <SanctuaryContent
        sceneMode={sceneMode}
        breathPhase={breathPhase}
        rippleKey={rippleKey}
        reducedMotion={reducedMotion}
        onPondClick={onPondClick}
      />
    </Canvas>
  );
}
