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
  varying vec2 vUv;

  void main() {
    vec2 centered = (vUv - 0.5) * 2.0;
    float dist = length(centered);

    // Elliptical pond fade so ripples vanish smoothly before stone rim
    float pondMask = smoothstep(1.0, 0.42, dist);
    if (pondMask <= 0.001) {
      discard;
    }

    // Gentle ambient water shimmer waves around the central lotus
    float wave1 = sin(dist * 26.0 - uTime * 1.45) * 0.5 + 0.5;
    float wave2 = sin(dist * 42.0 - uTime * 2.1 + 1.4) * 0.5 + 0.5;
    float ambientRings = pow(wave1, 4.0) * 0.24 + pow(wave2, 6.0) * 0.14;

    // Interactive expanding ripple rings triggered by user tap / click
    float rDist = abs(dist - uRippleAge * 1.05);
    float ringMain = exp(-pow(rDist * 18.0, 2.0)) * (1.0 - smoothstep(0.65, 1.0, uRippleAge));

    float rDist2 = abs(dist - max(0.0, uRippleAge - 0.14) * 1.05);
    float ringEcho = exp(-pow(rDist2 * 22.0, 2.0)) * (1.0 - smoothstep(0.55, 0.98, uRippleAge)) * 0.65;

    // Soft pink-gold lotus reflection pool directly beneath the lotus
    float centerGlow = exp(-dist * dist * 16.0) * (0.28 + 0.16 * uBreathScale);

    vec3 moonSilver = vec3(0.74, 0.88, 1.0);
    vec3 lotusPink = vec3(0.98, 0.68, 0.84);
    vec3 goldWarm = vec3(0.99, 0.88, 0.62);

    vec3 col = moonSilver * (ambientRings + ringEcho * 0.85);
    col += mix(moonSilver, goldWarm, 0.45) * ringMain * 1.3;
    col += mix(lotusPink, goldWarm, 0.35) * centerGlow;

    float alpha = clamp((ambientRings * 0.6 + ringMain * 0.9 + ringEcho * 0.5 + centerGlow) * pondMask, 0.0, 0.88);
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
  const { viewport, pointer } = useThree();

  const worldGroupRef = useRef<THREE.Group>(null);
  const lotusGroupRef = useRef<THREE.Group>(null);
  const lotusGlowRef = useRef<THREE.SpriteMaterial>(null);
  const rippleMatRef = useRef<THREE.ShaderMaterial>(null);
  const mistRefs = useRef<(THREE.Sprite | null)[]>([]);

  const lastKeyRef = useRef(rippleKey);
  const rippleAgeRef = useRef(0.35);

  const textures = useMemo(() => {
    const loader = new THREE.TextureLoader();
    const bgTex = loader.load('/images/shanti/shanti-backdrop.webp');
    bgTex.colorSpace = THREE.SRGBColorSpace;
    bgTex.anisotropy = 4;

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

    return { bgTex, lotusTex, auraTex, mistTex };
  }, []);

  const initialUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uRippleAge: { value: 0.35 },
      uBreathScale: { value: 1 },
    }),
    []
  );

  useEffect(() => {
    return () => {
      textures.bgTex.dispose();
      textures.lotusTex.dispose();
      textures.auraTex.dispose();
      textures.mistTex.dispose();
    };
  }, [textures]);

  const targetBreath =
    breathPhase === 'inhale' ? 1.2 : breathPhase === 'hold' ? 1.24 : 0.94;

  // Responsive 16:9 cover scaling at plane depth (camera z=10 -> backdrop z=-2 gives 1.2x frustum)
  const isNarrow = viewport.width < viewport.height;
  const depthFactor = 1.22;
  const coverScale =
    Math.max(viewport.width / 16, viewport.height / 9) * depthFactor;
  const baseOffsetX = isNarrow ? coverScale * 2.95 : 0;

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

    // Breathing lotus scale & soft radiance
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
      if (!reducedMotion && rippleMatRef.current) {
        lotus.position.y =
          -0.68 + Math.sin(rippleMatRef.current.uniforms.uTime.value * 1.1) * 0.025;
      }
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

    if (rippleMatRef.current) {
      if (!reducedMotion) {
        rippleMatRef.current.uniforms.uTime.value += dt;
      }
      rippleMatRef.current.uniforms.uRippleAge.value = rippleAgeRef.current;
      rippleMatRef.current.uniforms.uBreathScale.value = currentLotusScale;
    }

    // Gentle parallax + subtle waterfall mist drift
    if (worldGroupRef.current) {
      const px = reducedMotion ? 0 : -pointer.x * 0.18;
      const py = reducedMotion ? 0 : -pointer.y * 0.1;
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

    if (!reducedMotion && rippleMatRef.current) {
      const t = rippleMatRef.current.uniforms.uTime.value;
      mistRefs.current.forEach((sprite, idx) => {
        if (!sprite) return;
        const baseY = idx === 0 ? -2.75 : -2.85;
        sprite.position.y = baseY + Math.sin(t * 0.85 + idx * 1.7) * 0.12;
      });
    }
  });

  return (
    <>
      <color attach="background" args={['#060919']} />
      <Stars
        radius={34}
        depth={18}
        count={900}
        factor={2.6}
        saturation={0.35}
        fade
        speed={reducedMotion ? 0 : 0.25}
      />

      <group ref={worldGroupRef} position={[baseOffsetX, 0, 0]} scale={[coverScale, coverScale, 1]}>
        {/* Full-bleed Moonlight Lotus Pond Backdrop */}
        <mesh position={[0, 0, -2.0]}>
          <planeGeometry args={[16, 9]} />
          <meshBasicMaterial map={textures.bgTex} toneMapped={false} depthWrite={false} />
        </mesh>

        {/* Interactive Water Ripple Shader over Pond Surface */}
        <mesh
          position={[-3.0, -0.96, -1.65]}
          onClick={(e) => {
            e.stopPropagation();
            onPondClick();
          }}
        >
          <planeGeometry args={[6.15, 2.15]} />
          <shaderMaterial
            ref={rippleMatRef}
            vertexShader={RIPPLE_VERTEX}
            fragmentShader={RIPPLE_FRAGMENT}
            uniforms={initialUniforms}
            transparent
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

        {/* Breathing Luminous Pink Lotus centered in the Moonlit Pond */}
        <group
          ref={lotusGroupRef}
          position={[-3.02, -0.68, -1.25]}
          onClick={(e) => {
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

        {/* Subtle Waterfall Mist Wisps */}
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

        {/* Golden & Moonlit Fireflies around the Sanctuary */}
        {!reducedMotion ? (
          <Sparkles
            position={[-2.4, -0.2, -0.5]}
            count={65}
            scale={[9.5, 5.2, 2.5]}
            size={2.6}
            speed={0.22}
            opacity={0.82}
            color="#FDE68A"
          />
        ) : null}
      </group>
    </>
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
      camera={{ position: [0, 0, 10], fov: 44 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      onPointerMissed={onPondClick}
    >
      <SanctuaryContent
        breathPhase={breathPhase}
        rippleKey={rippleKey}
        reducedMotion={reducedMotion}
        onPondClick={onPondClick}
      />
    </Canvas>
  );
}
