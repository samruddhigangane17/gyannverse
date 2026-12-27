"use client";

import { Suspense, useMemo, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Float, Html, OrbitControls, Sparkles, Stars } from "@react-three/drei";
import { useRouter } from "next/navigation";
import * as THREE from "three";

type IslandKey = "prithvi" | "jal" | "agni" | "vayu" | "akash";
type IslandInfo = {
  key: IslandKey;
  name: string;
  element: string;
  color: string;
  position: [number, number, number];
  description: string;
  game: string;
};

const ISLANDS: IslandInfo[] = [
  { key: "prithvi", name: "Prithvi", element: "Earth", color: "#70c99a", position: [-5.4, 0.25, 1.7], description: "Grow your memory in a living forest sanctuary.", game: "Memory Garden" },
  { key: "jal", name: "Jal", element: "Water", color: "#55c8ed", position: [-2.8, 1.15, -3.1], description: "Follow the flow through emotions and empathy.", game: "Emotion Match" },
  { key: "agni", name: "Agni", element: "Fire", color: "#ff9b55", position: [0, 0.7, -4.1], description: "Shape your choices in the Logic Forge.", game: "Logic Forge" },
  { key: "vayu", name: "Vayu", element: "Air", color: "#a6c9ed", position: [3.1, 1.2, -3], description: "Find focus among the clouds.", game: "Focus Finder" },
  { key: "akash", name: "Akash", element: "Space", color: "#c28cff", position: [5.5, 0.15, 1.6], description: "Imagine beyond the stars.", game: "Cosmic Shapes" },
];

function IslandTerrain({ info, active, onSelect }: { info: IslandInfo; active: boolean; onSelect: () => void }) {
  const [x, y, z] = info.position;
  const color = new THREE.Color(info.color);

  return (
    <group position={[x, y, z]} onClick={(event) => { event.stopPropagation(); onSelect(); }}>
      <Float speed={active ? 1.15 : 0.65} rotationIntensity={0.035} floatIntensity={active ? 0.2 : 0.11}>
        <mesh castShadow receiveShadow position={[0, 0, 0]}>
          <cylinderGeometry args={[1.48, 1.08, 0.48, 9, 1, false]} />
          <meshStandardMaterial color={info.key === "agni" ? "#38252b" : "#29283f"} roughness={0.92} />
        </mesh>
        <mesh castShadow receiveShadow position={[0, 0.27, 0]}>
          <cylinderGeometry args={[1.52, 1.42, 0.18, 9, 1]} />
          <meshStandardMaterial color={info.key === "prithvi" ? "#2e8157" : info.key === "jal" ? "#1688b6" : info.key === "agni" ? "#8b4931" : info.key === "vayu" ? "#7f9bb4" : "#56328b"} roughness={0.78} />
        </mesh>
        <mesh position={[0, -0.34, 0]} scale={[1, 0.8, 1]}>
          <coneGeometry args={[1.1, 1.05, 9]} />
          <meshStandardMaterial color="#171526" roughness={1} />
        </mesh>
        <mesh position={[0, 0.39, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.56, 0.025, 8, 72]} />
          <meshBasicMaterial color={info.color} transparent opacity={active ? 0.95 : 0.55} />
        </mesh>
        <mesh position={[0, 0.43, 0]}>
          <sphereGeometry args={[0.055, 12, 12]} />
          <meshBasicMaterial color={info.color} />
        </mesh>

        {info.key === "prithvi" && <EarthProps color={info.color} />}
        {info.key === "jal" && <WaterProps color={info.color} />}
        {info.key === "agni" && <FireProps color={info.color} />}
        {info.key === "vayu" && <AirProps color={info.color} />}
        {info.key === "akash" && <SpaceProps color={info.color} />}

        <Html position={[0, 1.42, 0]} center distanceFactor={10} style={{ pointerEvents: "none" }}>
          <div className="rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-white shadow-lg backdrop-blur-md" style={{ borderColor: info.color + "99", background: "rgba(10,10,27,.78)", whiteSpace: "nowrap" }}>
            {info.name} · {info.element}
          </div>
        </Html>
        {active && <pointLight position={[0, 1.5, 0]} color={info.color} intensity={2.3} distance={4} />}
      </Float>
    </group>
  );
}

function Tree({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh castShadow position={[0, 0.34, 0]}><cylinderGeometry args={[0.07, 0.11, 0.72, 7]} /><meshStandardMaterial color="#77533c" /></mesh>
      {[[-0.2, 0.72, 0], [0.17, 0.84, 0.05], [0, 1.08, 0], [0.22, 0.57, -0.08]].map((p, i) => (
        <mesh key={i} castShadow position={p as [number, number, number]}><icosahedronGeometry args={[0.36 - i * 0.035, 1]} /><meshStandardMaterial color={i % 2 ? "#27845b" : "#43a66f"} roughness={0.85} /></mesh>
      ))}
    </group>
  );
}

function EarthProps({ color }: { color: string }) {
  return <group>
    {Array.from({ length: 7 }, (_, i) => <Tree key={i} position={[-0.85 + (i % 4) * 0.48, 0.39, -0.5 + Math.floor(i / 4) * 0.7]} scale={0.7 + (i % 3) * 0.12} />)}
    <mesh position={[0.05, 0.58, 0.12]}><boxGeometry args={[0.45, 0.42, 0.38]} /><meshStandardMaterial color="#d8c49a" roughness={0.8} /></mesh>
    <mesh position={[0.05, 0.58, 0.315]}><boxGeometry args={[0.12, 0.24, 0.025]} /><meshBasicMaterial color="#16253a" /></mesh>
    <Sparkles count={16} scale={[3, 1.2, 3]} size={2} speed={0.2} color={color} />
  </group>;
}

function WaterProps({ color }: { color: string }) {
  return <group>
    <mesh position={[0, 0.42, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.92, 48]} /><meshPhysicalMaterial color="#36bce8" roughness={0.16} metalness={0.18} clearcoat={1} /></mesh>
    {[-0.7, 0.68].map((x, i) => <group key={i} position={[x, 0.58, -0.12]}><mesh position={[0, 0.25, 0]}><coneGeometry args={[0.2, 0.7, 5]} /><meshStandardMaterial color="#a9e7f4" roughness={0.45} /></mesh><mesh position={[0, -0.3, 0]}><cylinderGeometry args={[0.07, 0.1, 0.7, 8]} /><meshBasicMaterial color="#5cc8e9" transparent opacity={0.7} /></mesh></group>)}
    <mesh position={[0.1, 0.64, 0.35]}><torusGeometry args={[0.19, 0.045, 8, 24]} /><meshStandardMaterial color="#ff8fca" emissive="#9f3c75" emissiveIntensity={0.6} /></mesh>
    <Sparkles count={25} scale={[3, 1, 3]} size={3} speed={0.45} color={color} />
  </group>;
}

function FireProps({ color }: { color: string }) {
  return <group>
    <mesh position={[0, 0.62, 0]}><coneGeometry args={[0.58, 1.1, 7]} /><meshStandardMaterial color="#432c2b" roughness={1} /></mesh>
    <mesh position={[0, 1.18, 0]}><octahedronGeometry args={[0.2, 1]} /><meshStandardMaterial color="#ffb24f" emissive="#ff6a22" emissiveIntensity={3} /></mesh>
    {[-0.7, 0.65].map((x, i) => <mesh key={i} position={[x, 0.52, 0.3]} rotation={[0, 0, 0.2]}><boxGeometry args={[0.12, 0.7, 0.12]} /><meshStandardMaterial color="#d36a34" emissive="#9b3e20" emissiveIntensity={0.8} /></mesh>)}
    <Sparkles count={38} scale={[3, 2, 3]} size={3} speed={0.8} color={color} />
  </group>;
}

function AirProps({ color }: { color: string }) {
  return <group>
    {[-0.65, 0, 0.65].map((x, i) => <mesh key={i} position={[x, 0.8 + (i % 2) * 0.24, 0]}><dodecahedronGeometry args={[0.32 + (i % 2) * 0.1, 0]} /><meshStandardMaterial color="#c6d8eb" roughness={0.38} metalness={0.15} /></mesh>)}
    <mesh position={[0, 1.15, 0]} rotation={[0.4, 0.3, 0.8]}><torusGeometry args={[0.85, 0.025, 8, 64]} /><meshBasicMaterial color="#b9d9ed" /></mesh>
    <Sparkles count={24} scale={[3, 1.8, 3]} size={2} speed={0.35} color={color} />
  </group>;
}

function SpaceProps({ color }: { color: string }) {
  return <group>
    <mesh position={[0, 0.68, 0]}><sphereGeometry args={[0.52, 32, 32]} /><meshStandardMaterial color="#54248a" roughness={0.4} metalness={0.25} emissive="#391060" emissiveIntensity={0.45} /></mesh>
    <mesh position={[0, 1.22, 0]} rotation={[0.4, 0.1, 0.2]}><torusGeometry args={[0.9, 0.035, 12, 72]} /><meshStandardMaterial color="#e5d28f" metalness={0.8} roughness={0.2} /></mesh>
    <mesh position={[0.22, 1.18, 0]} rotation={[0.5, 0.2, -0.4]}><octahedronGeometry args={[0.28, 0]} /><meshStandardMaterial color="#d9a8ff" emissive="#9746d5" emissiveIntensity={1.1} /></mesh>
    <Sparkles count={36} scale={[3, 2, 3]} size={3} speed={0.4} color={color} />
  </group>;
}

function WorldContent({ selected, setSelected }: { selected: IslandKey | null; setSelected: (key: IslandKey | null) => void }) {
  return <>
    <color attach="background" args={["#070817"]} />
    <fog attach="fog" args={["#090b20", 12, 28]} />
    <ambientLight intensity={0.72} color="#a8a4d2" />
    <hemisphereLight args={["#c6d4ff", "#21162e", 1.2]} />
    <directionalLight castShadow position={[-5, 10, 7]} intensity={2.2} color="#ffe5c2" shadow-mapSize={[2048, 2048]} />
    <pointLight position={[0, 3, 0]} intensity={2.4} color="#9874ff" distance={14} />
    <Stars radius={90} depth={55} count={2800} factor={4} saturation={0.4} fade speed={0.35} />
    <Sparkles count={180} scale={[20, 9, 15]} size={1.8} speed={0.18} opacity={0.7} color="#bca8ff" />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.2, 0]} receiveShadow>
      <circleGeometry args={[18, 96]} />
      <meshBasicMaterial color="#11102a" transparent opacity={0.32} />
    </mesh>
    <Float speed={0.5} floatIntensity={0.08} rotationIntensity={0.02}>
      <group position={[0, -0.25, 0]}>
        <mesh position={[0, 0.4, 0]}><cylinderGeometry args={[0.42, 0.3, 1.2, 8]} /><meshStandardMaterial color="#9b8154" roughness={0.75} /></mesh>
        {[0, 1, 2].map((i) => <mesh key={i} position={[0, 1.15 + i * 0.3, 0]} scale={[1.25 - i * 0.2, 0.8, 1.1 - i * 0.15]}><icosahedronGeometry args={[0.72, 2]} /><meshStandardMaterial color={i === 1 ? "#d6c982" : "#b8b77b"} emissive="#6c693b" emissiveIntensity={0.3} roughness={0.78} /></mesh>)}
        <pointLight position={[0, 1.8, 0]} color="#e8d89a" intensity={2.8} distance={5} />
      </group>
    </Float>
    {ISLANDS.map((island) => <IslandTerrain key={island.key} info={island} active={selected === island.key} onSelect={() => setSelected(island.key)} />)}
    <OrbitControls makeDefault enablePan={false} minDistance={10} maxDistance={21} minPolarAngle={0.7} maxPolarAngle={1.45} autoRotate={!selected} autoRotateSpeed={0.18} enableDamping dampingFactor={0.06} />
  </>;
}

export default function WorldScene() {
  const router = useRouter();
  const [selected, setSelected] = useState<IslandKey | null>(null);
  const active = useMemo(() => ISLANDS.find((island) => island.key === selected) ?? null, [selected]);

  return (
    <main className="relative -mx-4 -mt-6 min-h-[calc(100svh-5rem)] overflow-hidden bg-[#070817] sm:-mx-6">
      <div className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_50%_38%,rgba(92,65,151,.28),transparent_55%),linear-gradient(180deg,rgba(9,10,29,.1),#070817)]" />
      <div className="absolute inset-0 z-0">
        <Canvas shadows dpr={[1, 1.75]} camera={{ position: [0, 8.2, 16], fov: 43 }} gl={{ antialias: true, alpha: false }}>
          <Suspense fallback={null}>
            <WorldContent selected={selected} setSelected={setSelected} />
          </Suspense>
        </Canvas>
      </div>

      <header className="pointer-events-none absolute left-5 top-5 z-10 max-w-lg rounded-2xl border border-white/15 bg-[#101126]/75 p-5 shadow-2xl backdrop-blur-xl sm:left-8 sm:top-7">
        <p className="text-[10px] font-semibold uppercase tracking-[0.38em] text-[#d8b978]">The five elements · Panchabhoomi</p>
        <h1 className="mt-2 text-2xl font-semibold text-[#f3e9d2] sm:text-3xl">A universe within you</h1>
        <p className="mt-2 max-w-md text-xs leading-6 text-[#c8bfdc] sm:text-sm">Five elemental sanctuaries, each with a world of its own. Drag to look around. Select an island to discover its path.</p>
      </header>

      <div className="absolute right-5 top-5 z-10 rounded-full border border-[#d8b978]/35 bg-[#101126]/75 px-4 py-2 text-[10px] uppercase tracking-[0.2em] text-[#e9d9b5] backdrop-blur-xl sm:right-8 sm:top-7">Drag to explore · Scroll to zoom</div>

      <nav aria-label="Choose an island" className="absolute bottom-5 left-1/2 z-10 flex w-[calc(100%-2rem)] max-w-4xl -translate-x-1/2 flex-wrap justify-center gap-2 rounded-2xl border border-white/10 bg-[#101126]/75 p-3 backdrop-blur-xl">
        {ISLANDS.map((island) => (
          <button key={island.key} onClick={() => setSelected(island.key)} className="rounded-full border px-4 py-2 text-xs font-medium transition hover:-translate-y-0.5" style={{ borderColor: selected === island.key ? island.color : "rgba(255,255,255,.12)", background: selected === island.key ? island.color + "22" : "rgba(255,255,255,.04)", color: selected === island.key ? island.color : "#e9e4f1" }}>
            <span className="mr-2 inline-block h-2 w-2 rounded-full" style={{ background: island.color }} />{island.name}
          </button>
        ))}
      </nav>

      {active && (
        <aside className="absolute bottom-24 left-1/2 z-20 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-2xl border border-white/15 bg-[#111126]/90 p-5 shadow-2xl backdrop-blur-2xl sm:bottom-24 sm:left-auto sm:right-8 sm:translate-x-0">
          <button onClick={() => setSelected(null)} aria-label="Close island details" className="absolute right-4 top-3 rounded-full p-1 text-lg text-white/60 hover:text-white">×</button>
          <p className="text-[10px] font-semibold uppercase tracking-[0.3em]" style={{ color: active.color }}>{active.element} sanctuary</p>
          <h2 className="mt-2 text-2xl text-[#f3e9d2]">{active.name}</h2>
          <p className="mt-2 text-sm leading-6 text-[#c8bfdc]">{active.description}</p>
          <p className="mt-3 text-xs text-[#d8b978]">Featured experience · {active.game}</p>
          <button onClick={() => router.push(`/island/${active.key}`)} className="mt-4 w-full rounded-full bg-[#d8b978] px-5 py-3 text-sm font-semibold text-[#17152f] transition hover:bg-[#efe4c8]">Enter {active.name} island ↗</button>
        </aside>
      )}

      <div className="pointer-events-none absolute bottom-7 left-6 z-10 hidden text-[9px] uppercase tracking-[0.32em] text-white/35 sm:block">YUKTI · Explore · Play · Pause · Grow</div>
    </main>
  );
}
