import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import * as THREE from 'three';

type Position = [number, number, number];
type HoverPosition = { x: number; y: number; side: 'left' | 'right' };
type HoverHandler = (active: boolean, event: ThreeEvent<PointerEvent>) => void;

function projectHoverPosition(point: THREE.Vector3, camera: THREE.Camera, width: number, height: number): HoverPosition {
  const projected = point.clone().project(camera);
  const tooltipWidth = Math.min(width - 20, width <= 540 ? 190 : 238);
  const gap = 14;
  const x = (projected.x + 1) * width / 2;
  const side: HoverPosition['side'] = x + tooltipWidth + gap > width - 8 ? 'left' : 'right';
  const safeX = side === 'left'
    ? THREE.MathUtils.clamp(x, Math.min(tooltipWidth + gap, width / 2), width - 8)
    : THREE.MathUtils.clamp(x, 8, Math.max(8, width - tooltipWidth - gap));
  return { x: safeX, y: THREE.MathUtils.clamp((1 - projected.y) * height / 2, Math.min(105, height / 2), Math.max(height / 2, height - 105)), side };
}

function StudioLights() {
  return <>
    <ambientLight intensity={.55} />
    <directionalLight position={[3, 5, 4]} intensity={2.5} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} />
    <directionalLight position={[-4, 2, -3]} intensity={1.5} color="#5b91ff" />
    <pointLight position={[1, 1.5, 1]} intensity={2.3} color="#55e7df" />
    <pointLight position={[-1.4, .9, -.6]} intensity={1.6} color="#7194ff" />
  </>;
}

function CollegeControls() {
  const { camera, gl, invalidate } = useThree();
  const controls = useMemo(() => {
    camera.position.set(3.1, 2.5, 4.6);
    const instance = new OrbitControls(camera, gl.domElement);
    instance.target.set(0, .08, 0);
    instance.enableDamping = true;
    instance.dampingFactor = .075;
    instance.enablePan = true;
    instance.enableZoom = true;
    instance.minDistance = 3.2;
    instance.maxDistance = 8.5;
    instance.maxPolarAngle = Math.PI * .48;
    return instance;
  }, [camera, gl]);
  useEffect(() => {
    const update = () => invalidate();
    controls.addEventListener('change', update);
    controls.update();
    return () => { controls.removeEventListener('change', update); controls.dispose(); };
  }, [controls, invalidate]);
  useFrame(() => controls.update(), -1);
  return null;
}

function MovingPart({ home, separation, exploded, children, onHover }: { home: Position; separation: Position; exploded: boolean; children: React.ReactNode; onHover?: HoverHandler }) {
  const ref = useRef<THREE.Group>(null);
  const amount = useRef(0);
  useFrame((_, delta) => {
    amount.current = THREE.MathUtils.damp(amount.current, exploded ? 1 : 0, 3.6, delta);
    if (ref.current) ref.current.position.set(home[0] + separation[0] * amount.current, home[1] + separation[1] * amount.current, home[2] + separation[2] * amount.current);
  });
  return <group ref={ref} position={home} onPointerOver={onHover ? (event) => { event.stopPropagation(); onHover(true, event); } : undefined} onPointerOut={onHover ? (event) => { event.stopPropagation(); onHover(false, event); } : undefined}>{children}</group>;
}

function SignalTraces({ animate }: { animate: boolean }) {
  const points: Position[][] = [
    [[-.95, .083, -.48], [-.62, .083, -.48], [-.62, .083, -.2], [-.28, .083, -.2]],
    [[.24, .083, -.26], [.63, .083, -.26], [.63, .083, .12], [.98, .083, .12]],
    [[-.95, .083, .42], [-.54, .083, .42], [-.54, .083, .2], [-.24, .083, .2]],
    [[.24, .083, .22], [.42, .083, .22], [.42, .083, .48], [.88, .083, .48]],
    [[-.22, .083, -.55], [-.22, .083, -.38]],
  ];
  const curves = useMemo(() => points.map((path) => new THREE.CatmullRomCurve3(path.map((p) => new THREE.Vector3(...p)))), []);
  return <group>
    {curves.map((curve, index) => <mesh key={index} position={[0, .001, 0]}><tubeGeometry args={[curve, 28, .009, 7, false]} /><meshStandardMaterial color={index % 2 ? '#52d9d0' : '#78a9ff'} emissive={index % 2 ? '#12a89b' : '#356de0'} emissiveIntensity={animate ? 1.8 : .35} metalness={.2} roughness={.38} /></mesh>)}
    {curves.map((curve, index) => <SignalPulse key={`pulse-${index}`} curve={curve} delay={index * .37} animate={animate} />)}
  </group>;
}

function SignalPulse({ curve, delay, animate }: { curve: THREE.CatmullRomCurve3; delay: number; animate: boolean }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const progress = animate ? ((clock.elapsedTime * .23 + delay) % 1) : .5;
    ref.current.position.copy(curve.getPointAt(progress));
  });
  return <mesh ref={ref}><sphereGeometry args={[.025, 16, 12]} /><meshBasicMaterial color="#c5fffb" toneMapped={false} /><pointLight color="#53e6db" intensity={.5} distance={.3} /></mesh>;
}

function SolderPads() {
  const pads = useMemo(() => Array.from({ length: 54 }, (_, i) => ({ x: -1.05 + (i % 9) * .26, z: -.58 + Math.floor(i / 9) * .23 })), []);
  return <>{pads.map(({ x, z }, index) => <mesh key={index} position={[x, .081, z]} rotation={[-Math.PI / 2, 0, 0]}><cylinderGeometry args={[.026, .026, .009, 16]} /><meshStandardMaterial color={index % 3 === 0 ? '#d4a954' : '#a8b9c8'} metalness={.9} roughness={.2} /></mesh>)}</>;
}

function PinHeader({ count = 8, position, rotate = false }: { count?: number; position: Position; rotate?: boolean }) {
  return <group position={position} rotation={rotate ? [0, Math.PI / 2, 0] : [0, 0, 0]}>{Array.from({ length: count }, (_, index) => <mesh key={index} position={[index * .055 - ((count - 1) * .0275), .07, 0]}><boxGeometry args={[.018, .15, .018]} /><meshStandardMaterial color="#d0a14e" metalness={.92} roughness={.19} /></mesh>)}</group>;
}

function ControllerBoard({ highlighted, animate, onHover }: { highlighted: boolean; animate: boolean; onHover: HoverHandler }) {
  const base = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#123b3a', metalness: .22, roughness: .48, clearcoat: .34, emissive: '#07534d' }), []);
  useFrame(() => { base.emissiveIntensity = highlighted ? .52 : .16; });
  return <group onPointerOver={(event) => { event.stopPropagation(); onHover(true, event); }} onPointerOut={(event) => { event.stopPropagation(); onHover(false, event); }}>
    <mesh position={[0, 0, 0]} castShadow receiveShadow material={base}><boxGeometry args={[2.45, .12, 1.55]} /></mesh>
    <mesh position={[0, .064, 0]}><boxGeometry args={[2.32, .012, 1.42]} /><meshStandardMaterial color="#174b47" roughness={.58} metalness={.18} /></mesh>
    <SignalTraces animate={animate} />
    <SolderPads />
    {[-1, 1].flatMap((x) => [-1, 1].map((z, index) => <group key={`${x}-${z}`} position={[x * 1.13, .09, z * .68]}><mesh castShadow><cylinderGeometry args={[.04, .04, .05, 20]} /><meshStandardMaterial color="#d5b76a" metalness={.85} roughness={.22} /></mesh><mesh position={[0, .029, 0]}><cylinderGeometry args={[.019, .019, .012, 16]} /><meshStandardMaterial color="#dfe7ed" metalness={.94} roughness={.12} /></mesh></group>))}
    <PinHeader position={[-.84, .08, -.7]} count={8} /><PinHeader position={[.84, .08, -.7]} count={8} /><PinHeader position={[-1.17, .08, .12]} count={5} rotate />
  </group>;
}

function Microcontroller({ highlighted }: { highlighted: boolean }) {
  const material = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#101720', metalness: .76, roughness: .24, clearcoat: .8, emissive: '#1b3464' }), []);
  useFrame(() => { material.emissiveIntensity = highlighted ? .6 : .14; });
  return <group>
    <mesh position={[0, .04, 0]} castShadow><boxGeometry args={[.5, .11, .48]} /><meshPhysicalMaterial color="#213642" metalness={.58} roughness={.34} /></mesh>
    <mesh position={[0, .12, 0]} castShadow material={material}><boxGeometry args={[.31, .13, .3]} /></mesh>
    {Array.from({ length: 8 }, (_, index) => <group key={index}>
      <mesh position={[-.205 + index * .0585, .095, -.2]}><boxGeometry args={[.022, .025, .09]} /><meshStandardMaterial color="#d3dce2" metalness={.94} roughness={.18} /></mesh>
      <mesh position={[-.205 + index * .0585, .095, .2]}><boxGeometry args={[.022, .025, .09]} /><meshStandardMaterial color="#d3dce2" metalness={.94} roughness={.18} /></mesh>
    </group>)}
    <mesh position={[0, .19, 0]}><boxGeometry args={[.12, .01, .11]} /><meshStandardMaterial color="#506579" metalness={.65} roughness={.3} /></mesh>
  </group>;
}

function Capacitor({ position, color = '#263d57' }: { position: Position; color?: string }) {
  return <group position={position}>
    <mesh position={[0, .1, 0]} castShadow><cylinderGeometry args={[.07, .07, .2, 28]} /><meshPhysicalMaterial color={color} metalness={.48} roughness={.26} clearcoat={.7} /></mesh>
    <mesh position={[0, .205, 0]}><cylinderGeometry args={[.059, .059, .012, 24]} /><meshStandardMaterial color="#b9c7d2" metalness={.86} roughness={.19} /></mesh>
    <mesh position={[0, .02, 0]}><cylinderGeometry args={[.009, .009, .08, 10]} /><meshStandardMaterial color="#d0a14e" metalness={.9} roughness={.18} /></mesh>
  </group>;
}

function SensorModule({ highlighted, animate }: { highlighted: boolean; animate: boolean }) {
  const ring = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#d4dde6', metalness: .9, roughness: .16, clearcoat: .9, emissive: '#0e5365' }), []);
  useFrame(({ clock }) => { ring.emissiveIntensity = highlighted ? .55 : animate ? .12 + Math.sin(clock.elapsedTime * 2.1) * .08 : .12; });
  return <group>
    <mesh position={[0, .03, 0]} castShadow><boxGeometry args={[.43, .07, .3]} /><meshStandardMaterial color="#17615a" roughness={.48} /></mesh>
    {[-.12, .12].map((x) => <group key={x} position={[x, .12, .06]}><mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[.09, .09, .1, 32]} /><meshStandardMaterial color="#29394b" metalness={.6} roughness={.28} /></mesh><mesh position={[0, 0, .057]}><torusGeometry args={[.063, .012, 8, 28]} /><primitive object={ring} attach="material" /></mesh><mesh position={[0, 0, .055]}><circleGeometry args={[.05, 24]} /><meshBasicMaterial color="#06121c" /></mesh></group>)}
  </group>;
}

function HologramLoop({ animate }: { animate: boolean }) {
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => { if (group.current && animate) group.current.rotation.y = clock.elapsedTime * .16; });
  return <group ref={group} position={[0, .72, 0]} rotation={[Math.PI / 2, 0, 0]}>
    <mesh><torusGeometry args={[1.44, .008, 8, 128]} /><meshBasicMaterial color="#6b9eff" transparent opacity={.38} /></mesh>
    {Array.from({ length: 6 }, (_, index) => { const angle = index * Math.PI / 3; return <mesh key={index} position={[Math.cos(angle) * 1.44, Math.sin(angle) * 1.44, 0]}><sphereGeometry args={[.035, 14, 12]} /><meshBasicMaterial color={index % 2 ? '#56e4da' : '#8baeff'} /></mesh>; })}
  </group>;
}

function Assembly({ exploded, allowMotion, onHover }: { exploded: boolean; allowMotion: boolean; onHover: (name: string | null, position?: HoverPosition | null) => void }) {
  const root = useRef<THREE.Group>(null);
  const [highlighted, setHighlighted] = useState<string | null>(null);
  const { camera, size } = useThree();
  const hoverPart = (name: string | null, event?: ThreeEvent<PointerEvent>) => {
    setHighlighted(name);
    if (!name || !event) { onHover(null); return; }
    onHover(name, projectHoverPosition(event.point, camera, size.width, size.height));
  };
  const partHover = (name: string): HoverHandler => (active, event) => hoverPart(active ? name : null, event);
  useFrame(({ clock }) => { if (root.current && allowMotion) root.current.rotation.y = Math.sin(clock.elapsedTime * .28) * .045; });
  return <group ref={root}>
    <ControllerBoard highlighted={highlighted === 'Controller board'} animate={allowMotion} onHover={partHover('Controller board')} />
    <MovingPart home={[0, .16, -.02]} separation={[0, .7, 0]} exploded={exploded} onHover={partHover('Microcontroller')}><Microcontroller highlighted={highlighted === 'Microcontroller'} /></MovingPart>
    <MovingPart home={[.82, .16, .39]} separation={[.62, .46, .38]} exploded={exploded} onHover={partHover('Sensor module')}><SensorModule highlighted={highlighted === 'Sensor module'} animate={allowMotion} /></MovingPart>
    <MovingPart home={[-.83, .12, -.35]} separation={[-.64, .5, -.22]} exploded={exploded} onHover={partHover('Power module')}><mesh position={[0, .08, 0]} castShadow><boxGeometry args={[.48, .18, .38]} /><meshStandardMaterial color="#26313e" metalness={.54} roughness={.32} /></mesh><mesh position={[0, .18, 0]}><boxGeometry args={[.34, .015, .24]} /><meshStandardMaterial color="#d6a94d" metalness={.82} roughness={.24} /></mesh><mesh position={[0, .22, 0]}><boxGeometry args={[.19, .08, .17]} /><meshStandardMaterial color="#121a23" metalness={.4} roughness={.3} /></mesh></MovingPart>
    <MovingPart home={[-.76, .1, .39]} separation={[-.74, .62, .46]} exploded={exploded} onHover={partHover('Capacitors')}><Capacitor position={[-.14, 0, 0]} /><Capacitor position={[.14, 0, 0]} color="#354761" /></MovingPart>
    <MovingPart home={[.25, .13, -.54]} separation={[.24, .83, -.52]} exploded={exploded} onHover={partHover('Development board')}><group><mesh position={[0, .08, 0]} castShadow><boxGeometry args={[.74, .17, .28]} /><meshPhysicalMaterial color="#286ca0" metalness={.48} roughness={.31} clearcoat={.5} /></mesh><mesh position={[0, .175, 0]}><boxGeometry args={[.29, .03, .2]} /><meshStandardMaterial color="#111b27" metalness={.66} roughness={.26} /></mesh>{[-.24, -.12, 0, .12, .24].map((x) => <mesh key={x} position={[x, .025, .17]}><cylinderGeometry args={[.018, .018, .08, 10]} /><meshStandardMaterial color="#d6a950" metalness={.9} roughness={.2} /></mesh>)}</group></MovingPart>
  </group>;
}

export default function CollegeScene({ exploded, allowMotion, onHover }: { exploded: boolean; allowMotion: boolean; onHover: (name: string | null, position?: HoverPosition | null) => void }) {
  return <Canvas onCreated={({ gl, scene }) => { gl.setClearColor('#080a0f', 0); scene.background = null; }} fallback={<div className="college-webgl-fallback"><span>3D preview is unavailable in this browser</span></div>} dpr={[1, 1.35]} camera={{ position: [3.1, 2.5, 4.6], fov: 34 }} shadows gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}>
    <StudioLights />
    <Assembly exploded={exploded} allowMotion={allowMotion} onHover={onHover} />
    <HologramLoop animate={allowMotion} />
    <mesh position={[0, -.2, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[1.8, 64]} /><meshBasicMaterial color="#13233c" transparent opacity={.22} /></mesh>
    <CollegeControls />
  </Canvas>;
}
