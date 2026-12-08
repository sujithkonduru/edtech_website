import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import * as THREE from 'three';

const colors = ['#90aaff', '#80d8ff', '#50dfd0', '#71b8ff', '#bd9cff', '#ff9cba', '#ffd17c', '#7be0a4', '#78c6ff', '#ffa47f', '#d0a0ff'];
type Point = [number, number, number];
type HoverPosition = { x: number; y: number; side: 'left' | 'right' };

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

function CameraControls() {
  const { camera, gl, invalidate } = useThree();
  const controls = useMemo(() => {
    camera.position.set(2.8, 2.05, 4.35);
    const instance = new OrbitControls(camera, gl.domElement);
    instance.target.set(0, .05, 0);
    instance.enableDamping = true;
    instance.dampingFactor = .075;
    instance.enablePan = true;
    instance.enableZoom = true;
    instance.minDistance = 3.1;
    instance.maxDistance = 7.8;
    instance.maxPolarAngle = Math.PI * .49;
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

function Connection({ end, color }: { end: Point; color: string }) {
  const curve = useMemo(() => new THREE.CatmullRomCurve3([new THREE.Vector3(0, .02, 0), new THREE.Vector3(end[0] * .42, end[1] * .32, end[2] * .42), new THREE.Vector3(...end)]), [end]);
  return <mesh><tubeGeometry args={[curve, 24, .004, 5, false]} /><meshBasicMaterial color={color} transparent opacity={.38} /></mesh>;
}

function LearningNode({ title, index, angle, spread, allowMotion, onHover }: { title: string; index: number; angle: number; spread: boolean; allowMotion: boolean; onHover: (title: string | null, position?: HoverPosition | null) => void }) {
  const ref = useRef<THREE.Group>(null);
  const mesh = useRef<THREE.Mesh>(null);
  const { camera, size: canvasSize } = useThree();
  const material = useMemo(() => new THREE.MeshPhysicalMaterial({ color: colors[index], emissive: colors[index], emissiveIntensity: .12, metalness: .35, roughness: .23, clearcoat: .8, clearcoatRoughness: .17, transparent: true, opacity: .96 }), [index]);
  const phase = index * .72;
  const base = useMemo((): Point => [Math.cos(angle) * 1.42, Math.sin(index * .8) * .36, Math.sin(angle) * 1.24], [angle, index]);
  useFrame(({ clock }, delta) => {
    if (!ref.current || !mesh.current) return;
    const t = spread ? 1 : 0;
    const radius = THREE.MathUtils.damp((ref.current.userData.radius as number | undefined) ?? 0, t, 3.4, delta);
    ref.current.userData.radius = radius;
    const expansion = 1 + radius * .54;
    const bob = allowMotion ? Math.sin(clock.elapsedTime * .85 + phase) * .045 : 0;
    ref.current.position.set(base[0] * expansion, base[1] * expansion + bob, base[2] * expansion);
    const targetScale = ref.current.userData.hovered ? 1.34 : 1;
    const current = mesh.current.scale.x;
    const next = THREE.MathUtils.damp(current, targetScale, 7, delta);
    mesh.current.scale.setScalar(next);
    material.emissiveIntensity = ref.current.userData.hovered ? .72 : .12 + (allowMotion ? (Math.sin(clock.elapsedTime * 1.6 + phase) + 1) * .075 : 0);
  });
  const enter = (event: ThreeEvent<PointerEvent>) => { event.stopPropagation(); if (ref.current) ref.current.userData.hovered = true; onHover(title, projectHoverPosition(event.point, camera, canvasSize.width, canvasSize.height)); };
  const leave = (event: ThreeEvent<PointerEvent>) => { event.stopPropagation(); if (ref.current) ref.current.userData.hovered = false; onHover(null); };
  const size = index % 3 === 0 ? .155 : .13;
  return <group ref={ref} position={base}>
    <Connection end={base} color={colors[index]} />
    <mesh ref={mesh} castShadow onPointerOver={enter} onPointerOut={leave} material={material}>
      {index % 4 === 0 ? <octahedronGeometry args={[size, 0]} /> : index % 4 === 1 ? <icosahedronGeometry args={[size, 1]} /> : index % 4 === 2 ? <boxGeometry args={[size * 1.5, size * 1.5, size * 1.5]} /> : <dodecahedronGeometry args={[size, 0]} />}
    </mesh>
    <mesh position={[0, -.12, 0]} rotation={[Math.PI / 2, 0, 0]} onPointerOver={enter} onPointerOut={leave}><torusGeometry args={[.095, .004, 6, 32]} /><meshBasicMaterial color={colors[index]} transparent opacity={.45} /></mesh>
    <mesh position={[0, -.12, 0]} onPointerOver={enter} onPointerOut={leave}><sphereGeometry args={[.024, 12, 10]} /><meshBasicMaterial color="#eaf7ff" /></mesh>
  </group>;
}

function LearningCore({ allowMotion }: { allowMotion: boolean }) {
  const core = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!core.current) return;
    if (allowMotion) {
      core.current.rotation.y = clock.elapsedTime * .18;
      core.current.rotation.z = Math.sin(clock.elapsedTime * .4) * .035;
    }
  });
  return <group ref={core}>
    <mesh castShadow><icosahedronGeometry args={[.37, 2]} /><meshPhysicalMaterial color="#172538" metalness={.7} roughness={.2} clearcoat={1} emissive="#315da1" emissiveIntensity={.45} /></mesh>
    <mesh><icosahedronGeometry args={[.25, 1]} /><meshBasicMaterial color="#85baff" wireframe transparent opacity={.45} /></mesh>
    {[.55, .72].map((radius, index) => <mesh key={radius} rotation={[Math.PI / 2 + index * .55, index * .2, index * .34]}><torusGeometry args={[radius, .006, 8, 100]} /><meshBasicMaterial color={index ? '#52ddd2' : '#91b5ff'} transparent opacity={.55} /></mesh>)}
    <pointLight color="#6aa7ff" intensity={2.3} distance={2.7} />
  </group>;
}

function LearningNetwork({ topics, spread, allowMotion, onHover }: { topics: string[]; spread: boolean; allowMotion: boolean; onHover: (title: string | null, position?: HoverPosition | null) => void }) {
  const root = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (root.current && allowMotion) root.current.rotation.y = Math.sin(clock.elapsedTime * .23) * .06;
  });
  const angles = useMemo(() => topics.map((_, index) => index * Math.PI * 2 / topics.length - Math.PI / 2), [topics]);
  return <group ref={root}>
    {[1.42, 1.04].map((radius, index) => <mesh key={radius} rotation={[Math.PI / 2, index * .4, index * .18]}><torusGeometry args={[radius, index ? .004 : .006, 8, 120]} /><meshBasicMaterial color={index ? '#6d99ff' : '#53d8cf'} transparent opacity={index ? .2 : .34} /></mesh>)}
    {topics.map((title, index) => <LearningNode key={title} title={title} index={index} angle={angles[index]} spread={spread} allowMotion={allowMotion} onHover={onHover} />)}
    <LearningCore allowMotion={allowMotion} />
  </group>;
}

export default function CourseScene({ topics, spread, allowMotion, onHover }: { topics: string[]; spread: boolean; allowMotion: boolean; onHover: (title: string | null, position?: HoverPosition | null) => void }) {
  return <Canvas onCreated={({ gl, scene }) => { gl.setClearColor('#080a0f', 0); scene.background = null; }} fallback={<div className="course-webgl-fallback">Interactive course map unavailable in this browser</div>} dpr={[1, 1.25]} camera={{ position: [2.8, 2.05, 4.35], fov: 34 }} shadows gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}>
    <ambientLight intensity={.6} />
    <directionalLight position={[3, 5, 4]} intensity={2.2} castShadow shadow-mapSize-width={768} shadow-mapSize-height={768} />
    <directionalLight position={[-3, 2, -4]} intensity={1.1} color="#6896ff" />
    <pointLight position={[0, 1, 1]} intensity={1.6} color="#61ddd5" />
    <LearningNetwork topics={topics} spread={spread} allowMotion={allowMotion} onHover={onHover} />
    <mesh position={[0, -.53, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[1.8, 64]} /><meshBasicMaterial color="#152542" transparent opacity={.22} /></mesh>
    <CameraControls />
  </Canvas>;
}
