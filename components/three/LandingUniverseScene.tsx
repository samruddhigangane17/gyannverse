'use client';

import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Sparkles, Stars } from '@react-three/drei';
import gsap from 'gsap';
import * as THREE from 'three';

const NEBULA_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const NEBULA_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uWarp;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = rot * p * 2.04 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    float t = uTime * 0.055;

    // Slow flowing domain-warped cosmic nebula filaments
    vec2 p = (uv - 0.5) * vec2(3.1, 1.9);
    vec2 q = vec2(
      fbm(p + vec2(t * 0.75, -t * 0.35)),
      fbm(p + vec2(-t * 0.45, t * 0.55) + vec2(4.2, 1.3))
    );
    float f = fbm(p + 1.6 * q + vec2(t * 0.3, -t * 0.2));

    float diag = exp(-pow((uv.y - (0.36 + uv.x * 0.34)) * 2.7, 2.0));
    float rightWisps = exp(-pow(length(uv - vec2(0.84, 0.62)) * 2.5, 2.0));
    float leftWisps = exp(-pow(length(uv - vec2(0.14, 0.52)) * 2.7, 2.0));

    vec3 deepVoid = vec3(0.016, 0.022, 0.078);
    vec3 indigoGlow = vec3(0.10, 0.09, 0.31);
    vec3 violetNebula = vec3(0.35, 0.16, 0.58);
    vec3 sapphireMist = vec3(0.14, 0.32, 0.68);
    vec3 goldenCore = vec3(0.85, 0.68, 0.36);

    vec3 col = deepVoid;
    col = mix(col, indigoGlow, smoothstep(0.26, 0.72, f) * 0.85);
    col += violetNebula * smoothstep(0.42, 0.88, f) * (0.42 + 0.52 * diag + 0.5 * rightWisps + 0.4 * leftWisps);
    col += sapphireMist * smoothstep(0.48, 0.92, q.x) * (0.34 + 0.4 * rightWisps);

    // Subtle cosmic aura centered behind YUKTI emblem
    float centerAura = exp(-pow(length((uv - vec2(0.5, 0.55)) * vec2(1.1, 1.5)), 2.0) * 3.8);
    col += indigoGlow * centerAura * 0.42;
    col += goldenCore * centerAura * (0.04 + 0.12 * uWarp);

    // Distant twilight glow rising from the horizon
    float horizon = smoothstep(0.38, 0.04, uv.y);
    col += vec3(0.24, 0.15, 0.44) * horizon * 0.55;

    // Layer 1 (far horizon cumulus clouds)
    float drift1 = uTime * 0.018;
    float domeArc = 0.065 * cos((uv.x - 0.5) * 4.4);
    float cNoise1 = fbm(vec2(uv.x * 5.2 + drift1, uv.y * 5.5 + 1.2));
    float cDetail1 = fbm(vec2(uv.x * 11.0 + drift1 * 1.3, uv.y * 10.5 + 4.7));
    float ridge1 = 0.23 - domeArc + (cNoise1 - 0.5) * 0.17 + (cDetail1 - 0.5) * 0.045;
    float mask1 = smoothstep(ridge1 + 0.018, ridge1 - 0.032, uv.y);
    float rim1 = smoothstep(ridge1 - 0.07, ridge1, uv.y) * mask1;

    vec3 farShadow = vec3(0.11, 0.08, 0.25);
    vec3 farMid = vec3(0.26, 0.19, 0.46);
    vec3 farRim = vec3(0.62, 0.48, 0.78);
    vec3 cloud1Col = mix(farShadow, farMid, smoothstep(0.35, 0.75, cDetail1));
    cloud1Col = mix(cloud1Col, farRim, pow(rim1, 0.85) * 0.78);
    col = mix(col, cloud1Col, mask1 * 0.88);

    // Layer 2 (foreground billowing purple cumulus clouds along the base)
    float drift2 = -uTime * 0.026;
    float cNoise2 = fbm(vec2(uv.x * 4.2 + drift2 + 7.4, uv.y * 4.8 + 3.1));
    float cDetail2 = fbm(vec2(uv.x * 12.5 + drift2 * 1.4, uv.y * 11.5 + 8.3));
    float edgeLift = 0.075 * pow(abs(uv.x - 0.5) * 2.0, 1.8);
    float ridge2 = 0.135 + edgeLift + (cNoise2 - 0.48) * 0.19 + (cDetail2 - 0.5) * 0.05;
    float mask2 = smoothstep(ridge2 + 0.014, ridge2 - 0.026, uv.y);
    float rim2 = smoothstep(ridge2 - 0.055, ridge2, uv.y) * mask2;

    vec3 nearShadow = vec3(0.07, 0.05, 0.18);
    vec3 nearMid = vec3(0.22, 0.15, 0.40);
    vec3 nearHighlight = vec3(0.70, 0.55, 0.84);
    vec3 cloud2Col = mix(nearShadow, nearMid, smoothstep(0.3, 0.72, cDetail2));
    cloud2Col = mix(cloud2Col, nearHighlight, pow(rim2, 0.75) * (0.45 + 0.55 * cDetail2));
    col = mix(col, cloud2Col, mask2 * 0.96);

    // Soft outer sky vignette preserving bottom clouds cleanly
    float vig = smoothstep(1.22, 0.42, length(uv - vec2(0.5, 0.46)) * 1.25);
    col *= mix(0.68, 1.0, vig);

    gl_FragColor = vec4(col, 1.0);
  }
`;

function AnimatedNebulaSky({
  warping,
  reducedMotion,
  paused,
}: {
  warping: boolean;
  reducedMotion: boolean;
  paused: boolean;
}) {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const initialUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uWarp: { value: 0 },
    }),
    []
  );

  useFrame((_, delta) => {
    const mat = matRef.current;
    if (!mat) return;
    const dt = Math.min(delta, 0.05);
    if (!reducedMotion && !paused) {
      mat.uniforms.uTime.value += dt;
    }
    const targetWarp = warping ? 1 : 0;
    mat.uniforms.uWarp.value = THREE.MathUtils.lerp(
      mat.uniforms.uWarp.value,
      targetWarp,
      1 - Math.exp(-5 * dt)
    );
  });

  return (
    <mesh position={[0, 0, -24]}>
      <planeGeometry args={[64, 38]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={NEBULA_VERTEX}
        fragmentShader={NEBULA_FRAGMENT}
        uniforms={initialUniforms}
        depthWrite={false}
      />
    </mesh>
  );
}

function AmbientStarLayer({
  reducedMotion,
  paused,
}: {
  reducedMotion: boolean;
  paused: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const animated = !reducedMotion && !paused;

  useFrame((_, delta) => {
    if (!animated || !groupRef.current) return;
    groupRef.current.rotation.z += Math.min(delta, 0.05) * 0.014;
  });

  return (
    <group ref={groupRef}>
      <Stars
        radius={38}
        depth={24}
        count={2200}
        factor={3.6}
        saturation={0.4}
        fade
        speed={animated ? 0.55 : 0}
      />
      {animated ? (
        <>
          <Sparkles
            count={110}
            scale={[24, 13, 14]}
            size={2.6}
            speed={0.28}
            opacity={0.78}
            color="#FDE68A"
          />
          <Sparkles
            count={70}
            scale={[26, 14, 16]}
            size={1.9}
            speed={0.22}
            opacity={0.55}
            color="#C4B5FD"
          />
        </>
      ) : null}
    </group>
  );
}

function LandingCameraRig({
  warping,
  reducedMotion,
  paused,
}: {
  warping: boolean;
  reducedMotion: boolean;
  paused: boolean;
}) {
  const { camera } = useThree();
  const desiredVec = useRef(new THREE.Vector3(0, 0.3, 12));

  useEffect(() => {
    if (!warping || reducedMotion) return;
    const posTween = gsap.to(camera.position, {
      x: 0,
      y: 0.05,
      z: -8.5,
      duration: 0.9,
      ease: 'power2.in',
    });
    const persp = camera as THREE.PerspectiveCamera;
    const fovTween =
      'fov' in persp
        ? gsap.to(persp, {
            fov: 64,
            duration: 0.85,
            ease: 'power2.in',
            onUpdate: () => persp.updateProjectionMatrix(),
          })
        : null;
    return () => {
      posTween.kill();
      fovTween?.kill();
    };
  }, [warping, camera, reducedMotion]);

  useFrame((state, delta) => {
    if (warping) return;
    if (reducedMotion || paused) {
      state.camera.lookAt(0, 0, -10);
      return;
    }
    const dt = Math.min(delta, 0.05);
    const alpha = 1 - Math.exp(-3.2 * dt);
    desiredVec.current.set(
      state.pointer.x * 0.6,
      0.3 + state.pointer.y * 0.28,
      12
    );
    state.camera.position.lerp(desiredVec.current, alpha);
    state.camera.lookAt(0, 0, -10);
  });

  return null;
}

export default function LandingUniverseScene({
  warping,
  reducedMotion,
  paused = false,
}: {
  warping: boolean;
  reducedMotion: boolean;
  paused?: boolean;
}) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0.3, 12], fov: 46, near: 0.1, far: 80 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
    >
      <color attach="background" args={['#040615']} />
      <LandingCameraRig
        warping={warping}
        reducedMotion={reducedMotion}
        paused={paused}
      />
      <AnimatedNebulaSky
        warping={warping}
        reducedMotion={reducedMotion}
        paused={paused}
      />
      <AmbientStarLayer reducedMotion={reducedMotion} paused={paused} />
    </Canvas>
  );
}
