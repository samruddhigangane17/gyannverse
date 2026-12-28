'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Html, OrbitControls } from '@react-three/drei';
import { useAppStore } from '@/store/useAppStore';

const symbols = [
  { name: 'Lotus', icon: '✿', color: '#ff4fa8' },
  { name: 'Leaf', icon: '❧', color: '#36e38d' },
  { name: 'Butterfly', icon: '🦋', color: '#39bfff' },
  { name: 'Sunflower', icon: '✺', color: '#ffd447' },
  { name: 'Crystal', icon: '◆', color: '#a78bfa' },
  { name: 'Mushroom', icon: '🍄', color: '#ff6a56' },
] as const;

type Card = { id: number; symbol: number; matched: boolean };
type Position = [number, number, number];

function makeCards(): Card[] {
  const pairs = [...symbols.keys(), ...symbols.keys()];
  for (let i = pairs.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pairs[i], pairs[j]] = [pairs[j], pairs[i]];
  }
  return pairs.map((symbol, id) => ({ id, symbol, matched: false }));
}

function Flower({ position, color, scale = 1 }: {
  position: Position; color: string; scale?: number;
}) {
  const ref = useRef<THREE.Group>(null);
  const phase = position[0] * 1.7 + position[2];
  useFrame(({clock}) => {
    if (!ref.current) return;
    const t = clock.elapsedTime;
    ref.current.rotation.z = Math.sin(t * 1.2 + phase) * 0.09;
    ref.current.rotation.x = Math.cos(t * 0.8 + phase) * 0.05;
    ref.current.position.y = position[1] + Math.sin(t * 1.5 + phase) * 0.035;
  });
  return (
    <group ref={ref} position={position} scale={scale}>
      <mesh position={[0, 0.35, 0]}>
        <cylinderGeometry args={[0.045, 0.07, 0.7, 8]} />
        <meshStandardMaterial color="#216e3e" />
      </mesh>
      <mesh position={[0, 0.4, 0.13]} rotation={[0, 0, 0.8]}>
        <sphereGeometry args={[0.18, 12, 8]} />
        <meshStandardMaterial color="#40a65b" />
      </mesh>
      {Array.from({ length: 8 }, (_, i) => {
        const a = i * Math.PI / 4;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.32, 0.75 + Math.sin(a) * 0.12, Math.sin(a) * 0.32]}
            rotation={[0.25, -a, 0]} scale={[0.28, 0.16, 0.48]}>
            <sphereGeometry args={[1, 16, 12]} />
            <meshStandardMaterial color={color} roughness={0.35} />
          </mesh>
        );
      })}
      <mesh position={[0, 0.85, 0]} scale={[0.23, 0.17, 0.23]}>
        <sphereGeometry args={[1, 16, 12]} />
        <meshStandardMaterial color="#ffe56b" emissive="#ffb500" emissiveIntensity={0.2} />
      </mesh>
    </group>
  );
}

function Tree({ position, scale = 1 }: { position: Position; scale?: number }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({clock}) => {
    if (ref.current) ref.current.rotation.z = Math.sin(clock.elapsedTime * 0.5 + position[0]) * 0.012;
  });
  return (
    <group ref={ref} position={position} scale={scale}>
      <mesh position={[0, 1.5, 0]}>
        <cylinderGeometry args={[0.25, 0.5, 3, 10]} />
        <meshStandardMaterial color="#563529" />
      </mesh>
      {[[0, 3, 0, 1.35], [-0.7, 2.7, 0, 0.95], [0.7, 2.8, 0, 1]].map(([x,y,z,s],i) => (
        <mesh key={i} position={[x,y,z]} scale={s}>
          <sphereGeometry args={[1, 18, 12]} />
          <meshStandardMaterial color={i === 0 ? '#087F3D' : '#21B85B'} />
        </mesh>
      ))}
    </group>
  );
}

const flowerColors = ['#ff3d9a','#9a64ff','#23bce8','#ffb53d','#ff6f91'];
const flowerPositions: Position[] = [
  [-4.2,0,-2.6],[-3.6,0,-3.6],[-2.8,0,-4.1],[-1.7,0,-4.5],
  [0,0,-4.7],[1.7,0,-4.5],[2.8,0,-4.1],[3.6,0,-3.6],
  [4.2,0,-2.6],[-4.5,0,-1],[-4.6,0,0.8],[4.5,0,-1],[4.6,0,0.8],
  [-4.2,0,2.6],[4.2,0,2.6]
];

function Fireflies() {
  const ref = useRef<THREE.Points>(null);
  const seeds = useMemo(() => {
    const a = new Float32Array(240);
    for (let i=0;i<80;i++) {
      a[i*3] = (Math.random()-0.5)*12;
      a[i*3+1] = 0.5+Math.random()*4;
      a[i*3+2] = (Math.random()-0.5)*12;
    }
    return a;
  }, []);
  const positions = useMemo(() => new Float32Array(seeds), [seeds]);
  useFrame(({clock}) => {
    if (!ref.current) return;
    const t=clock.elapsedTime;
    const a=ref.current.geometry.getAttribute('position') as THREE.BufferAttribute;
    for(let i=0;i<80;i++) {
      const j=i*3;
      a.setXYZ(i,seeds[j]+Math.sin(t*0.5+i)*0.4,seeds[j+1]+Math.sin(t*0.8+i)*0.3,seeds[j+2]+Math.cos(t*0.6+i)*0.4);
    }
    a.needsUpdate=true;
    (ref.current.material as THREE.PointsMaterial).opacity=0.65+Math.sin(t*2)*0.25;
  });
  return <points ref={ref}><bufferGeometry><bufferAttribute attach="attributes-position" args={[positions,3]} /></bufferGeometry><pointsMaterial color="#ffe88a" size={0.09} transparent opacity={0.8} depthWrite={false} blending={THREE.AdditiveBlending} /></points>;
}

function Butterfly({ offset, color }: { offset:number; color:string }) {
  const ref=useRef<THREE.Group>(null);
  const left=useRef<THREE.Group>(null);
  const right=useRef<THREE.Group>(null);
  useFrame(({clock})=>{
    const t=clock.elapsedTime+offset;
    if(ref.current){ref.current.position.set(Math.cos(t*0.45)*4,1.7+Math.sin(t*2)*0.4,Math.sin(t*0.45)*3.8);ref.current.rotation.y=-t*0.45;}
    const flap=0.3+Math.sin(t*12)*0.75;
    if(left.current)left.current.rotation.z=flap;
    if(right.current)right.current.rotation.z=-flap;
  });
  return <group ref={ref}>
    <mesh><capsuleGeometry args={[0.035,0.22,4,8]} /><meshStandardMaterial color="#28223e" /></mesh>
    {([-1,1] as const).map(side=><group key={side} ref={side===-1?left:right}>
      <mesh position={[side*0.22,0.08,0]} scale={[0.25,0.34,0.06]}><sphereGeometry args={[1,12,10]} /><meshStandardMaterial color={color} side={THREE.DoubleSide} /></mesh>
      <mesh position={[side*0.16,-0.13,0]} scale={[0.17,0.2,0.05]}><sphereGeometry args={[1,12,10]} /><meshStandardMaterial color={color} side={THREE.DoubleSide} /></mesh>
    </group>)}
  </group>;
}

function FloatingLeaves() {
  const ref=useRef<THREE.Group>(null);
  const leaves=useMemo(()=>Array.from({length:14},(_,i)=>({x:(i%5-2)*1.5,y:0.5+(i%4),z:(i%3-1)*3,phase:i*0.7})),[]);
  useFrame(({clock})=>{
    if(!ref.current)return;
    ref.current.children.forEach((child,i)=>{
      const l=leaves[i],t=clock.elapsedTime+l.phase;
      child.position.set(l.x+Math.sin(t*0.6)*0.8,0.4+((l.y-t*0.4)%4+4)%4,l.z+Math.cos(t*0.5)*0.5);
      child.rotation.set(t*0.7,t*0.4,t*0.8);
    });
  });
  return <group ref={ref}>{leaves.map((l,i)=><mesh key={i} position={[l.x,l.y,l.z]} scale={[0.12,0.22,0.03]}><sphereGeometry args={[1,8,6]} /><meshStandardMaterial color={i%2?'#4ADE80':'#A3E635'} /></mesh>)}</group>;
}

function Stone({ card, position, active, wrong, onSelect }: {
  card: Card;
  position: Position;
  active: boolean;
  wrong: boolean;
  onSelect: () => void;
}) {
  const revealed = active || card.matched;
  const symbol = symbols[card.symbol];
  const ref = useRef<THREE.Group>(null);

  const texture = useMemo(() => {
    if (!revealed || typeof document === 'undefined') return null;

    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;

    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.clearRect(0, 0, 256, 256);
    ctx.font = '160px "Segoe UI Emoji", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = symbol.color;
    ctx.fillText(symbol.icon, 128, 138);

    const result = new THREE.CanvasTexture(canvas);
    result.colorSpace = THREE.SRGBColorSpace;
    return result;
  }, [revealed, symbol]);

  useFrame(({ clock }, delta) => {
    if (!ref.current) return;

    const target = card.matched
      ? position[1] + 0.12 +
        Math.sin(clock.elapsedTime * 2 + card.id) * 0.04
      : active
        ? position[1] + 0.15
        : position[1];

    ref.current.position.y = THREE.MathUtils.damp(
      ref.current.position.y,
      target,
      8,
      delta
    );
  });

  return (
    <group
      ref={ref}
      position={position}
      onClick={(event) => {
        event.stopPropagation();
        onSelect();
      }}
    >
      {/* Rock underneath */}
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[0.72, 0.78, 0.24, 8]} />
        <meshStandardMaterial
          color={card.matched ? '#16A34A' : '#176B42'}
          roughness={0.75}
        />
      </mesh>

      {/* Golden card border */}
      <mesh
        position={[0, 0.27, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[1.32, 1.32]} />
        <meshBasicMaterial
          color={wrong ? '#FF5266' : active ? '#FF75B5' : '#F9D66D'}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Plain dark card */}
      <mesh
        position={[0, 0.28, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[1.23, 1.23]} />
        <meshBasicMaterial
          color={card.matched ? '#166534' : '#082F24'}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Symbol appears only after clicking */}
      {revealed && texture && (
        <sprite
          position={[0, 0.68, 0]}
          scale={[0.85, 0.85, 1]}
        >
          <spriteMaterial
            map={texture}
            transparent
            depthTest={false}
          />
        </sprite>
      )}
    </group>
  );
}
function GardenScene({ cards, selected, wrong, onSelect }: {
  cards: Card[]; selected: number[]; wrong: number[]; onSelect: (id: number) => void;
}) {
  const { scene } = useThree();

  useEffect(() => {
    const previousBackground = scene.background;
    const previousFog = scene.fog;

    scene.background = new THREE.Color('#073B2A');
    scene.fog = new THREE.Fog('#073B2A', 12, 28);

    return () => {
      scene.background = previousBackground;
      scene.fog = previousFog;
    };
  }, [scene]);
  return (
    <>

<ambientLight intensity={1.1} />
      <Fireflies />
      <FloatingLeaves />
      <Butterfly offset={0} color="#ff6db6" />
      <Butterfly offset={3.2} color="#7ccfff" />
      <Butterfly offset={6.4} color="#d58aff" />
      <hemisphereLight args={['#bce7ff','#075A31',1.4]} />
      <directionalLight position={[5,9,6]} intensity={3} color="#fff0c1" />
      <pointLight position={[-4,3,1]} intensity={15} color="#ff57a4" distance={10} />
      <pointLight position={[4,3,-2]} intensity={15} color="#8d64ff" distance={10} />
      <mesh rotation={[-Math.PI/2,0,0]} position={[0,-0.25,0]}>
        <planeGeometry args={[80,80]} />
        <meshStandardMaterial color="#0C5837" />
      </mesh>
      <mesh position={[0,-0.08,0]}>
        <cylinderGeometry args={[5.1,5.35,0.35,64]} />
        <meshStandardMaterial color="#22A447" />
      </mesh>
      <mesh rotation={[-Math.PI/2,0,0]} position={[0,0.11,0]}>
        <ringGeometry args={[4.8,5,64]} />
        <meshStandardMaterial color="#F9D66D" emissive="#6b4812" emissiveIntensity={0.3} />
      </mesh>
      {([[-6,0,-5],[6,0,-5],[-7,0,0],[7,0,0],[-3,0,-8],[3,0,-8]] as Position[]).map((pos,i)=>
        <Tree key={i} position={pos} scale={i<2?1.3:1.1} />)}
      {flowerPositions.map((pos,i)=><Flower key={i} position={pos} color={flowerColors[i%flowerColors.length]} scale={i%3===0?1.5:0.85} />)}
      {cards.map((card,i)=>(
        <Stone key={card.id} card={card} position={[(i%4-1.5)*1.95,0.12,(Math.floor(i/4)-1)*2.15]}
          active={selected.includes(card.id)} wrong={wrong.includes(card.id)} onSelect={()=>onSelect(card.id)} />
      ))}
      <OrbitControls enableRotate={false} enablePan={false} enableZoom={false} target={[0,0,0]} />
    </>
  );
}

export default function MemoryGarden3D() {
  const [cards,setCards]=useState<Card[]>([]);
  const [selected,setSelected]=useState<number[]>([]);
  const [wrong,setWrong]=useState<number[]>([]);
  const [moves,setMoves]=useState(0);
  const [matchedPairs,setMatchedPairs]=useState(0);
  const [reward,setReward]=useState<boolean|null>(null);
  const [showReward,setShowReward]=useState(false);
  const [playing,setPlaying]=useState(false);
  const audioRef=useRef<HTMLAudioElement>(null);
  const startedAt=useRef(0);
  const saved=useRef(false);
  const locked=useRef(false);
  const timers=useRef<ReturnType<typeof setTimeout>[]>([]);
  const completed=cards.length===12 && cards.every(c=>c.matched);

  useEffect(()=>{
    startedAt.current=Date.now();
    if (audioRef.current) {
  audioRef.current.volume = 0.35;
  audioRef.current.loop = true;
  void audioRef.current.play().catch(() => {});
}
    setCards(makeCards());
    return ()=>{timers.current.forEach(clearTimeout);audioRef.current?.pause();};
  },[]);

  useEffect(()=>{
    if(!completed || saved.current)return;
    saved.current=true;
    const accuracy=Math.min(100,Math.round(600/Math.max(moves,1)));
    const durationSeconds=Math.max(1,Math.round((Date.now()-startedAt.current)/1000));
    const result=useAppStore.getState().recordGameCompletion('memory-garden',{score:accuracy,accuracy,durationSeconds});
    setReward(result.awardedCrystal);
    setShowReward(true);
  },[completed,moves]);

  function selectCard(id:number){
    if(locked.current || completed)return;
    const card=cards.find(c=>c.id===id);
    if(!card || card.matched || selected.includes(id))return;
    const next=[...selected,id];
    setSelected(next);
    if(next.length!==2)return;
    locked.current=true;
    setMoves(m=>m+1);
    const first=cards.find(c=>c.id===next[0]);
    const second=cards.find(c=>c.id===next[1]);
    const match=first?.symbol===second?.symbol;
    if(!match)setWrong(next);
    const timer=setTimeout(()=>{
      if(match){
        setCards(prev=>prev.map(c=>next.includes(c.id)?{...c,matched:true}:c));
        setMatchedPairs(p=>p+1);
      }
      setSelected([]);
      setWrong([]);
      locked.current=false;
    },match?450:850);
    timers.current.push(timer);
  }

  async function toggleMusic(){
    const audio=audioRef.current;
    if(!audio)return;
    if(audio.paused){
      try{await audio.play();setPlaying(true);}catch{setPlaying(false);}
    }else{audio.pause();setPlaying(false);}
  }

  function restart(){
    timers.current.forEach(clearTimeout);timers.current=[];
    saved.current=false;locked.current=false;startedAt.current=Date.now();
    setCards(makeCards());setSelected([]);setWrong([]);setMoves(0);setMatchedPairs(0);
    setReward(null);setShowReward(false);
  }

  const accuracy=moves?Math.min(100,Math.round(matchedPairs/moves*100)):100;
  const buttonStyle={background:'#087F3D',color:'#fff3ce',border:'1px solid #F9D66D',borderRadius:20,padding:'10px 18px',cursor:'pointer'} as const;

  return (
    <section style={{minHeight:'100vh',padding:24,background:'radial-gradient(circle at top,#16A34A,#062D20)',color:'#fff8e5',fontFamily:'Georgia,serif'}}>
      <style>{`@keyframes gardenReward {from {transform:translateY(8px) scale(.92);opacity:0} to {transform:translateY(0) scale(1);opacity:1}} @keyframes gardenCrystal {0%,100%{transform:translateY(0) rotate(-8deg)}50%{transform:translateY(-12px) rotate(8deg)}} @media(prefers-reduced-motion:reduce){.garden-reward,.garden-crystal{animation:none!important}}`}</style>
      <audio ref={audioRef} src="/audio/memory-garden.mp3" loop preload="auto" onPause={()=>setPlaying(false)} onPlay={()=>setPlaying(true)} />
      <div style={{maxWidth:1250,margin:'auto'}}>
        <p style={{color:'#F9D66D',letterSpacing:3}}>GYANNVERSE · PRITHVI ISLAND</p>
        <h1 style={{fontSize:'clamp(32px,5vw,58px)',margin:'8px 0'}}>Memory Garden</h1>
        <p>Restore the enchanted garden, one pair at a time.</p>
        
        
        <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:12,margin:'20px 0'}}>
          {[['MOVES',moves],['PAIRS',`${matchedPairs}/6`],['ACCURACY',`${accuracy}%`]].map(([label,value])=>(
            <div key={label} style={{textAlign:'center',padding:12,border:'1px solid #ffffff33',borderRadius:14,background:'#ffffff0b'}}><div>{label}</div><strong style={{fontSize:28,color:'#ffe59b'}}>{value}</strong></div>
          ))}
        </div>
        <div style={{position:'relative',height:'clamp(500px,70vh,750px)',border:'2px solid #F9D66D',borderRadius:24,overflow:'hidden'}}>
          <Canvas camera={{position:[0,10,11],fov:48}} dpr={[1,1.5]}>
            <GardenScene cards={cards} selected={selected} wrong={wrong} onSelect={selectCard} />
          </Canvas>
          <div style={{position:'absolute',top:12,left:12,background:'#073B2AE8',padding:'8px 12px',borderRadius:12,pointerEvents:'none'}}>Match the enchanted stones</div>
          {showReward && <div style={{position:'absolute',inset:0,display:'grid',placeItems:'center',background:'#0a2119cc'}}>
            <div className="garden-reward" style={{animation:'gardenReward .5s ease-out',padding:32,textAlign:'center',background:'#0C5837',border:'2px solid #f0cf79',borderRadius:24}}>
              <div className="garden-crystal" style={{fontSize:60,color:'#b9a0ff',animation:'gardenCrystal 2s ease-in-out infinite'}}>◆</div>
              <h2>{reward?'Crystal Unlocked!':'Garden Restored!'}</h2>
              <p>{reward?'+1 Crystal':'Your progress has been recorded.'}</p>
              <button type="button" style={buttonStyle} onClick={()=>setShowReward(false)}>Explore Garden</button>
            </div>
          </div>}
        </div>
        <div style={{display:'flex',justifyContent:'space-between',marginTop:16,alignItems:'center',gap:12,flexWrap:'wrap'}}>
          <p>Find all six pairs to bring the garden back to life. Drag to explore and scroll to zoom.</p>
          <button type="button" style={buttonStyle} onClick={restart}>Restart Garden</button>
        </div>
      </div>
    </section>
  );
}
