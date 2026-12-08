import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import * as THREE from 'three';

export type KitPart = 'ultrasonic' | 'microcontroller' | 'motors' | 'wheels' | 'chassis' | 'power' | 'breadboard';
type Position = [number, number, number];
type PoseRef = React.RefObject<THREE.Group | null>;
type HoverPosition = { x: number; y: number; side: 'left' | 'right' };
type HoverHandler = (part: KitPart | null, event?: ThreeEvent<PointerEvent>) => void;

function projectHoverPosition(point: THREE.Vector3, camera: THREE.Camera, width: number, height: number): HoverPosition {
  const projected = point.clone().project(camera);
  const x = (projected.x + 1) * width / 2;
  const tooltipWidth = Math.min(width - 20, width <= 540 ? 190 : 238);
  const gap = 14;
  const side: HoverPosition['side'] = x + tooltipWidth + gap > width - 8 ? 'left' : 'right';
  const safeX = side === 'left'
    ? THREE.MathUtils.clamp(x, Math.min(tooltipWidth + gap, width / 2), width - 8)
    : THREE.MathUtils.clamp(x, 8, Math.max(8, width - tooltipWidth - gap));
  return { x: safeX, y: THREE.MathUtils.clamp((1 - projected.y) * height / 2, Math.min(105, height / 2), Math.max(height / 2, height - 105)), side };
}

const place = (ref: PoseRef, home: Position, offset: Position, amount: number) => {
  if (ref.current) ref.current.position.set(home[0] + offset[0] * amount, home[1] + offset[1] * amount, home[2] + offset[2] * amount);
};

function StudioEnvironment() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
    scene.environment = environment;
    scene.environmentIntensity = .82;
    return () => {
      if (scene.environment === environment) scene.environment = null;
      environment.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return null;
}

function SmoothOrbitControls({ exploded }: { exploded: boolean }) {
  const { camera, gl, invalidate, size } = useThree();
  const compact = size.width < 650;
  const zoomTarget = useRef<number | null>(null);
  const assembledDistance = useRef<number | null>(null);
  const controls = useMemo(() => {
    // Keep the hero and showcase on the same camera framing so their shared
    // assembly state looks and behaves consistently at every viewport size.
    camera.position.set(compact ? 3.7 : 3.3, compact ? 2.25 : 1.9, compact ? 5 : 4.2);
    const instance = new OrbitControls(camera, gl.domElement);
    instance.enableDamping = true;
    instance.dampingFactor = .075;
    instance.rotateSpeed = .62;
    instance.zoomSpeed = .72;
    instance.panSpeed = .55;
    instance.enablePan = true;
    instance.enableZoom = true;
    instance.minDistance = compact ? 3.4 : 2.5;
    instance.maxDistance = 9;
    instance.minPolarAngle = .2;
    instance.maxPolarAngle = Math.PI * .49;
    instance.target.set(0, compact ? -.04 : .16, 0);
    return instance;
  }, [camera, gl, compact]);
  useEffect(() => {
    const requestFrame = () => invalidate();
    controls.addEventListener('change', requestFrame);
    controls.update();
    return () => { controls.removeEventListener('change', requestFrame); controls.dispose(); };
  }, [controls, invalidate]);
  useEffect(() => {
    const currentDistance = camera.position.distanceTo(controls.target);
    if (exploded) {
      assembledDistance.current = currentDistance;
      zoomTarget.current = compact ? 8.2 : 7.4;
    } else if (assembledDistance.current !== null) {
      zoomTarget.current = assembledDistance.current;
      assembledDistance.current = null;
    }
    invalidate();
  }, [camera, compact, controls, exploded, invalidate]);
  useFrame((_, delta) => {
    if (zoomTarget.current !== null) {
      const direction = camera.position.clone().sub(controls.target);
      const nextDistance = THREE.MathUtils.damp(direction.length(), zoomTarget.current, 4.5, delta);
      camera.position.copy(controls.target).add(direction.setLength(nextDistance));
      controls.update();
      if (Math.abs(nextDistance - zoomTarget.current) < .025) zoomTarget.current = null;
    } else controls.update();
  }, -1);
  return null;
}

function Cable({ points, color, radius = .014 }: { points: Position[]; color: string; radius?: number }) {
  const curve = useMemo(() => new THREE.CatmullRomCurve3(points.map((point) => new THREE.Vector3(...point))), [points]);
  return <mesh castShadow><tubeGeometry args={[curve, 32, radius, 8, false]} /><meshStandardMaterial color={color} roughness={.43} metalness={.16} /></mesh>;
}

function SignalDot({ points, color, duration = 2.4, delay = 0, animate }: { points: Position[]; color: string; duration?: number; delay?: number; animate: boolean }) {
  const dot = useRef<THREE.Mesh>(null);
  const curve = useMemo(() => new THREE.CatmullRomCurve3(points.map((point) => new THREE.Vector3(...point))), [points]);
  useFrame(({ clock }) => {
    if (!dot.current) return;
    const progress = animate ? ((clock.getElapsedTime() + delay) % duration) / duration : 0;
    dot.current.position.copy(curve.getPointAt(progress));
  });
  return <mesh ref={dot}>
    <sphereGeometry args={[.018, 12, 10]} />
    <meshBasicMaterial color={color} toneMapped={false} />
    <pointLight color={color} intensity={.24} distance={.22} />
  </mesh>;
}

function SensorPulse({ delay = 0, animate }: { delay?: number; animate: boolean }) {
  const pulse = useRef<THREE.Mesh>(null); const material = useRef<THREE.MeshBasicMaterial>(null);
  useFrame(({ clock }) => {
    if (!pulse.current || !material.current) return;
    const phase = animate ? ((clock.getElapsedTime() + delay) % 2.25) / 2.25 : 0;
    pulse.current.scale.setScalar(.72 + phase * 2.05);
    material.current.opacity = (1 - phase) * .34;
  });
  return <mesh ref={pulse} position={[0, 0, .075]}>
    <torusGeometry args={[.12, .008, 6, 40]} />
    <meshBasicMaterial ref={material} color="#61e8f2" transparent opacity={.3} depthWrite={false} />
  </mesh>;
}

function UltrasonicEye({ x, animate }: { x: number; animate: boolean }) {
  const mount = useRef<THREE.Group>(null);
  const chrome = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#d6dce3', metalness: .9, roughness: .16, clearcoat: .8 }), []);
  useFrame(({ clock }) => { if (mount.current) mount.current.rotation.y = animate ? Math.sin(clock.getElapsedTime() * .62 + x * 4) * .04 : 0; });
  return <group ref={mount} position={[x, .87, .61]}>
    <mesh rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[.124, .124, .13, 40]} /><meshStandardMaterial color="#263346" metalness={.68} roughness={.3} /></mesh>
    <mesh position={[0, 0, .069]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[.101, .104, .018, 40]} /><primitive object={chrome} attach="material" /></mesh>
    <mesh position={[0, 0, .082]}><torusGeometry args={[.08, .012, 10, 36]} /><meshPhysicalMaterial color="#edf2f7" metalness={.92} roughness={.13} clearcoat={1} /></mesh>
    <mesh position={[0, 0, .085]}><circleGeometry args={[.068, 40]} /><meshPhysicalMaterial color="#07111b" metalness={.5} roughness={.15} clearcoat={.85} /></mesh>
    <mesh position={[-.026, .023, .09]}><circleGeometry args={[.014, 20]} /><meshBasicMaterial color="#b9fbff" transparent opacity={.82} /></mesh>
    <pointLight position={[0, 0, .16]} color="#41d9ec" intensity={.18} distance={.42} />
    <SensorPulse delay={x > 0 ? .24 : 0} animate={animate} />
  </group>;
}

function RoverWheel({ x, spin, highlighted, onHover }: { x: number; spin: PoseRef; highlighted: boolean; onHover: HoverHandler }) {
  const rubber = useMemo(() => new THREE.MeshStandardMaterial({ color: '#292b2e', roughness: .91, metalness: .04, emissive: '#102b51' }), []);
  const rim = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#526982', roughness: .2, metalness: .16, clearcoat: .95, clearcoatRoughness: .12, emissive: '#15315c' }), []);
  useFrame(() => { rubber.emissiveIntensity = highlighted ? .28 : 0; rim.emissiveIntensity = highlighted ? .42 : .04; });
  const bolts = [-.052, .052].flatMap((z) => [-.052, .052].map((y) => [y, z] as const));
  return <group ref={spin} onPointerOver={(event) => { event.stopPropagation(); onHover('wheels', event); }} onPointerOut={(event) => { event.stopPropagation(); onHover(null); }}>
    <group rotation={[0, 0, Math.PI / 2]}>
      <mesh castShadow receiveShadow><cylinderGeometry args={[.245, .245, .15, 48]} /><primitive object={rubber} attach="material" /></mesh>
      <mesh position={[0, x > 0 ? .081 : -.081, 0]} castShadow><cylinderGeometry args={[.155, .155, .022, 40]} /><primitive object={rim} attach="material" /></mesh>
      <mesh position={[0, x > 0 ? .096 : -.096, 0]} castShadow><cylinderGeometry args={[.085, .085, .012, 32]} /><meshPhysicalMaterial color="#bbc8d7" metalness={.86} roughness={.17} clearcoat={.9} /></mesh>
      {bolts.map(([y, z], index) => <mesh key={index} position={[y, x > 0 ? .107 : -.107, z]} castShadow><cylinderGeometry args={[.012, .012, .012, 12]} /><meshPhysicalMaterial color="#d8e0e9" metalness={.98} roughness={.08} clearcoat={1} /></mesh>)}
      {Array.from({ length: 16 }, (_, index) => {
        const angle = index * Math.PI * 2 / 16;
        return <mesh key={index} position={[Math.cos(angle) * .229, 0, Math.sin(angle) * .229]} rotation={[0, angle, 0]} material={rubber}><boxGeometry args={[.052, .16, .027]} /></mesh>;
      })}
    </group>
  </group>;
}

function GearMotor({ refGroup, highlighted, onHover }: { refGroup: PoseRef; highlighted: boolean; onHover: HoverHandler }) {
  const zinc = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#c9a919', metalness: .83, roughness: .24, clearcoat: .7, clearcoatRoughness: .2, emissive: '#243b67' }), []);
  const motor = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#8794a4', metalness: .86, roughness: .25, clearcoat: .52 }), []);
  useFrame(() => { zinc.emissiveIntensity = highlighted ? .38 : .02; });
  return <group ref={refGroup} onPointerOver={(event) => { event.stopPropagation(); onHover('motors', event); }} onPointerOut={(event) => { event.stopPropagation(); onHover(null); }}>
    <mesh position={[0, 0, -.015]} castShadow receiveShadow material={zinc}><boxGeometry args={[.2, .155, .26]} /></mesh>
    <mesh position={[0, -.003, .13]} rotation={[Math.PI / 2, 0, 0]} castShadow material={motor}><cylinderGeometry args={[.066, .066, .1, 28]} /></mesh>
    <mesh position={[0, .076, -.015]} castShadow><boxGeometry args={[.12, .012, .16]} /><meshPhysicalMaterial color="#e4c85a" metalness={.9} roughness={.19} /></mesh>
    {[-.052, .052].flatMap((x) => [-.07, .07].map((z, index) => <mesh key={`${x}-${z}`} position={[x, .083, z - .015]}><cylinderGeometry args={[.012, .012, .014, 12]} /><meshPhysicalMaterial color="#e0e4e9" metalness={.98} roughness={.08} /></mesh>))}
  </group>;
}

function Rover({ interactive, animate, exploded, activePart, onHover }: {
  interactive: boolean; animate: boolean; exploded: boolean; activePart: KitPart | null; onHover: (part: KitPart | null, position?: HoverPosition | null) => void;
}) {
  const root = useRef<THREE.Group>(null); const chassis = useRef<THREE.Group>(null);
  const deck = useRef<THREE.Group>(null); const controller = useRef<THREE.Group>(null); const breadboard = useRef<THREE.Group>(null);
  const sensors = useRef<THREE.Group>(null); const battery = useRef<THREE.Group>(null); const caster = useRef<THREE.Group>(null);
  const cables = useRef<THREE.Group>(null); const wheelLeft = useRef<THREE.Group>(null); const wheelRight = useRef<THREE.Group>(null);
  const motorLeft = useRef<THREE.Group>(null); const motorRight = useRef<THREE.Group>(null);
  const intro = useRef(0); const pose = useRef(0); const led = useRef<THREE.MeshStandardMaterial>(null);
  const { camera, size } = useThree();
  const acrylic = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#d8e4ed', metalness: .02, roughness: .11, transmission: .88, thickness: .065, ior: 1.49, clearcoat: 1, clearcoatRoughness: .075 }), []);
  const blue = useMemo(() => new THREE.MeshStandardMaterial({ color: '#185da8', metalness: .14, roughness: .48, emissive: '#10284a' }), []);
  const board = useMemo(() => new THREE.MeshStandardMaterial({ color: '#143743', metalness: .22, roughness: .48, emissive: '#103550' }), []);
  const brass = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#b88c4f', metalness: .91, roughness: .2, clearcoat: .75 }), []);
  const chrome = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#d8e0e8', metalness: .98, roughness: .075, clearcoat: 1 }), []);
  const active = (part: KitPart) => activePart === part;
  const reportHover: HoverHandler = (part, event) => {
    if (!part || !event) { onHover(null); return; }
    onHover(part, projectHoverPosition(event.point, camera, size.width, size.height));
  };

  useFrame(({ clock, pointer }, delta) => {
    const t = clock.getElapsedTime();
    intro.current = animate ? Math.min(1, intro.current + delta / 1.2) : 1;
    const settle = 1 - Math.pow(1 - intro.current, 3);
    pose.current = THREE.MathUtils.damp(pose.current, exploded ? 1 : 0, 3.8, delta);
    if (root.current) {
      root.current.scale.setScalar(1.2 * (.78 + settle * .22));
      root.current.position.y = -.17 * (1 - settle);
      root.current.rotation.y = animate ? Math.sin(t * .22) * .09 + (1 - settle) * .3 + (interactive ? pointer.x * .1 : 0) : 0;
      root.current.rotation.x = animate && interactive ? -pointer.y * .035 : 0;
    }
    if (chassis.current) {
      chassis.current.position.y = -.29 + (animate ? Math.sin(t * 2.1) * .009 : 0);
      chassis.current.rotation.z = animate ? Math.sin(t * .95) * .008 : 0;
    }
    const p = pose.current;
    place(deck, [0, 0, 0], [0, .45, 0], p);
    place(controller, [0, .705, -.14], [0, .52, -.08], p);
    place(breadboard, [.18, .635, .145], [.18, .37, .39], p);
    place(sensors, [0, 0, 0], [0, .53, .48], p);
    place(battery, [0, .6, -.37], [0, .45, -.58], p);
    place(caster, [0, 0, 0], [0, -.13, .42], p);
    place(cables, [0, 0, 0], [0, .48, .2], p);
    place(wheelLeft, [-.54, .265, -.025], [-.32, .1, -.1], p);
    place(wheelRight, [.54, .265, -.025], [.32, .1, -.1], p);
    place(motorLeft, [-.47, .38, -.025], [-.31, .2, -.16], p);
    place(motorRight, [.47, .38, -.025], [.31, .2, -.16], p);
    if (wheelLeft.current) wheelLeft.current.rotation.x = animate ? t * 1.08 : 0;
    if (wheelRight.current) wheelRight.current.rotation.x = animate ? t * 1.08 : 0;
    if (led.current) led.current.emissiveIntensity = animate ? .42 + (Math.sin(t * 2.8) + 1) * .34 : .8;
    board.emissiveIntensity = active('microcontroller') ? .55 : .04;
      blue.emissiveIntensity = active('ultrasonic') ? .3 : .025;
  });

  return <group ref={root} scale={1.2}>
    <group ref={chassis} position={[0, -.29, 0]}>
      <group onPointerOver={(event) => { event.stopPropagation(); reportHover('chassis', event); }} onPointerOut={(event) => { event.stopPropagation(); reportHover(null); }}>
        <mesh position={[0, .32, -.34]} castShadow receiveShadow><boxGeometry args={[.78, .065, .075]} /><meshStandardMaterial color="#29323d" roughness={.58} metalness={.38} /></mesh>
        <mesh position={[0, .32, .31]} castShadow receiveShadow><boxGeometry args={[.78, .065, .075]} /><meshStandardMaterial color="#29323d" roughness={.58} metalness={.38} /></mesh>
        <mesh position={[-.36, .32, -.015]} castShadow receiveShadow><boxGeometry args={[.075, .065, .65]} /><meshStandardMaterial color="#29323d" roughness={.58} metalness={.38} /></mesh>
        <mesh position={[.36, .32, -.015]} castShadow receiveShadow><boxGeometry args={[.075, .065, .65]} /><meshStandardMaterial color="#29323d" roughness={.58} metalness={.38} /></mesh>
      </group>
      <group ref={deck} onPointerOver={(event) => { event.stopPropagation(); reportHover('chassis', event); }} onPointerOut={(event) => { event.stopPropagation(); reportHover(null); }}>
        {[-.39, .39].flatMap((x) => [-.39, .37].map((z) => <mesh key={`${x}-${z}`} position={[x, .49, z]} material={brass} castShadow><cylinderGeometry args={[.032, .032, .18, 6]} /></mesh>))}
        <mesh position={[0, .51, -.035]} material={acrylic} castShadow receiveShadow><boxGeometry args={[.92, .045, .88]} /></mesh>
        {[-.39, .39].flatMap((x) => [-.39, .37].map((z) => <mesh key={`screw-${x}-${z}`} position={[x, .539, z]} material={chrome} castShadow><cylinderGeometry args={[.018, .018, .012, 16]} /></mesh>))}
      </group>
      <RoverWheel x={-.54} spin={wheelLeft} highlighted={active('wheels')} onHover={reportHover} />
      <RoverWheel x={.54} spin={wheelRight} highlighted={active('wheels')} onHover={reportHover} />
      <GearMotor refGroup={motorLeft} highlighted={active('motors')} onHover={reportHover} /><GearMotor refGroup={motorRight} highlighted={active('motors')} onHover={reportHover} />
      <group ref={battery} position={[0, .6, -.37]} onPointerOver={(event) => { event.stopPropagation(); reportHover('power', event); }} onPointerOut={(event) => { event.stopPropagation(); reportHover(null); }}>
        <mesh castShadow><boxGeometry args={[.36, .14, .25]} /><meshPhysicalMaterial color="#b43d43" roughness={.38} metalness={.28} clearcoat={.45} /></mesh>
        <mesh position={[0, .076, 0]} material={chrome}><boxGeometry args={[.17, .012, .12]} /></mesh>
      </group>
      <group ref={controller} position={[0, .705, -.14]} onPointerOver={(event) => { event.stopPropagation(); reportHover('microcontroller', event); }} onPointerOut={(event) => { event.stopPropagation(); reportHover(null); }}>
        <mesh material={board} castShadow><boxGeometry args={[.58, .055, .38]} /></mesh>
        <mesh position={[0, .045, 0]} castShadow><boxGeometry args={[.19, .045, .15]} /><meshStandardMaterial color="#0d151f" metalness={.56} roughness={.27} /></mesh>
        <mesh position={[0, .072, 0]} castShadow><boxGeometry args={[.095, .014, .075]} /><meshStandardMaterial color="#344252" metalness={.72} roughness={.22} /></mesh>
        <mesh position={[-.24, -.045, -.23]}><boxGeometry args={[.12, .07, .11]} /><meshStandardMaterial color="#1a222d" metalness={.72} roughness={.28} /></mesh>
        {[-.24, -.18, .18, .24].map((x) => <mesh key={x} position={[x, .053, -.14]} material={brass}><cylinderGeometry args={[.008, .008, .06, 10]} /></mesh>)}
        {Array.from({ length: 28 }, (_, index) => {
          const row = Math.floor(index / 7); const col = index % 7;
          return <mesh key={index} position={[-.22 + col * .072, .029, -.26 + row * .075]} material={brass}><cylinderGeometry args={[.006, .006, .006, 10]} /></mesh>;
        })}
        <mesh position={[.25, .038, -.17]}><sphereGeometry args={[.022, 18, 14]} /><meshStandardMaterial ref={led} color="#63e8c9" emissive="#28dbb7" emissiveIntensity={1} /></mesh>
      </group>
      <group ref={breadboard} position={[.18, .635, .145]} onPointerOver={(event) => { event.stopPropagation(); reportHover('breadboard', event); }} onPointerOut={(event) => { event.stopPropagation(); reportHover(null); }}>
        <mesh castShadow><boxGeometry args={[.32, .065, .25]} /><meshPhysicalMaterial color="#e1e5e8" roughness={.46} clearcoat={.38} /></mesh>
        {Array.from({ length: 28 }, (_, index) => <mesh key={index} position={[-.125 + (index % 7) * .038, .034, -.07 + Math.floor(index / 7) * .12]}><cylinderGeometry args={[.006, .006, .004, 8]} /><meshBasicMaterial color="#36404b" /></mesh>)}
      </group>
      <group ref={sensors} onPointerOver={(event) => { event.stopPropagation(); reportHover('ultrasonic', event); }} onPointerOut={(event) => { event.stopPropagation(); reportHover(null); }}>
        <mesh position={[0, .77, .51]} rotation={[-.07, 0, 0]} material={blue} castShadow><boxGeometry args={[.62, .34, .08]} /></mesh>
        <mesh position={[0, .58, .49]} material={blue} castShadow><boxGeometry args={[.22, .17, .09]} /></mesh>
        <UltrasonicEye x={-.16} animate={animate} /><UltrasonicEye x={.16} animate={animate} />
        <mesh position={[-.27, .58, .472]}><sphereGeometry args={[.021, 16, 12]} /><meshBasicMaterial color="#52dff2" /></mesh>
        <mesh position={[.27, .58, .472]}><sphereGeometry args={[.021, 16, 12]} /><meshBasicMaterial color="#52dff2" /></mesh>
      </group>
      <group ref={caster} position={[0, 0, 0]} onPointerOver={(event) => { event.stopPropagation(); reportHover('chassis', event); }} onPointerOut={(event) => { event.stopPropagation(); reportHover(null); }}>
        <mesh position={[0, .185, .57]} rotation={[.18, 0, 0]} castShadow><torusGeometry args={[.095, .034, 12, 28]} /><meshPhysicalMaterial color="#c4cbd2" metalness={.24} roughness={.32} clearcoat={.55} /></mesh>
        <mesh position={[0, .19, .57]} castShadow><sphereGeometry args={[.083, 24, 20]} /><meshPhysicalMaterial color="#e2e5e8" metalness={.08} roughness={.24} clearcoat={.72} /></mesh>
        <mesh position={[0, .31, .55]} castShadow><boxGeometry args={[.18, .11, .12]} /><meshStandardMaterial color="#364458" metalness={.65} roughness={.32} /></mesh>
      </group>
      <group ref={cables} onPointerOver={(event) => { event.stopPropagation(); reportHover('power', event); }} onPointerOut={(event) => { event.stopPropagation(); reportHover(null); }}>
        <Cable color="#d8585d" points={[[-.16, .74, -.02], [-.37, .86, .14], [-.3, .93, .38]]} />
        <Cable color="#35aaa4" points={[[-.1, .76, -.01], [-.21, .96, .19], [-.19, .96, .44]]} />
        <Cable color="#d1a74d" points={[[.1, .76, -.01], [.28, 1.02, .2], [.2, .98, .44]]} />
        <Cable color="#628acc" points={[[.2, .74, -.1], [.38, .9, .02], [.29, .92, .38]]} />
        <Cable color="#252e42" points={[[.23, .68, -.23], [.44, .82, -.12], [.43, .63, -.38]]} radius={.018} />
        <SignalDot color="#6cf3dc" points={[[-.1, .76, -.01], [-.21, .96, .19], [-.19, .96, .44]]} duration={2.6} animate={animate} />
        <SignalDot color="#80aaff" points={[[.2, .74, -.1], [.38, .9, .02], [.29, .92, .38]]} duration={3.1} delay={.8} animate={animate} />
        <SignalDot color="#ffd36a" points={[[.23, .68, -.23], [.44, .82, -.12], [.43, .63, -.38]]} duration={2.9} delay={1.4} animate={animate} />
      </group>
    </group>
  </group>;
}

export default function ArmScene({ mode = 'hero', allowMotion = true, exploded = false, activePart = null, onHover }: {
  mode?: 'hero' | 'showcase'; allowMotion?: boolean; exploded?: boolean; activePart?: KitPart | null; onHover: (part: KitPart | null, position?: HoverPosition | null) => void;
}) {
  const isHero = mode === 'hero';
  return <Canvas onCreated={({ gl, scene }) => { gl.setClearColor('#080a0f', 0); scene.background = null; }} fallback={<div className="scene-webgl-fallback" role="status"><div className="scene-loading-orbit"><i /><b /></div><span>Interactive 3D is unavailable in this browser</span></div>} frameloop="always" dpr={[1, 1.2]} camera={{ position: isHero ? [2.9, 1.75, 3.8] : [3.3, 1.9, 4.2], fov: 28 }} shadows gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}>
    <StudioEnvironment />
    <ambientLight intensity={.45} />
    <directionalLight position={[4, 6, 5]} intensity={2.5} castShadow shadow-mapSize-width={512} shadow-mapSize-height={512} />
    <directionalLight position={[-3, 2, -4]} intensity={1.2} color="#719cff" />
    <spotLight position={[0, 3, 4]} intensity={11} color="#78e6fa" angle={.6} penumbra={.8} />
    <pointLight position={[-2, 1, 2]} intensity={2.3} color="#527cff" />
    <Rover interactive={isHero} animate={allowMotion} exploded={exploded} activePart={activePart} onHover={onHover} />
    <mesh position={[0, -.325, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[1.35, 56]} /><meshBasicMaterial color="#13213a" transparent opacity={.24} /></mesh>
    <SmoothOrbitControls exploded={exploded} />
  </Canvas>;
}
