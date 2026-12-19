import {
  Component,
  type ErrorInfo,
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Html } from '@react-three/drei';
import * as THREE from 'three';
import { UNIVERSE_NODES, type UniverseNodeSpec } from '../data/universeNodes';

const ORBITS = [
  { rx: 2.15, rz: 1.85, tiltX: 0.28, tiltZ: -0.18, speed: 0.08, color: '#174f43' },
  { rx: 3.05, rz: 2.55, tiltX: -0.44, tiltZ: 0.24, speed: -0.052, color: '#78866c' },
  { rx: 3.85, rz: 3.1, tiltX: 0.62, tiltZ: 0.14, speed: 0.036, color: '#a8a090' },
] as const;

interface KnowledgeUniverse3DProps {
  activeNodeId: string | null;
  paused: boolean;
  scrollProgressRef: React.MutableRefObject<number>;
  onHoverNode: (id: string | null) => void;
  onSelectNode: (id: string) => void;
}

class WebGLBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Gracefully degrade to static ivory orbital engraving
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function getOrbitPosition(orbitIdx: 0 | 1 | 2, angle: number, out: THREE.Vector3) {
  const o = ORBITS[orbitIdx];
  out.set(Math.cos(angle) * o.rx, 0, Math.sin(angle) * o.rz);
  out.applyEuler(new THREE.Euler(o.tiltX, 0, o.tiltZ, 'XYZ'));
  return out;
}

function OrbitRing({ orbitIdx }: { orbitIdx: 0 | 1 | 2 }) {
  const orbit = ORBITS[orbitIdx];
  const lineObj = useMemo(() => {
    const segs = 128;
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const v = new THREE.Vector3();
      getOrbitPosition(orbitIdx, a, v);
      pts.push(v);
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({
      color: orbit.color,
      transparent: true,
      opacity: orbitIdx === 0 ? 0.55 : orbitIdx === 1 ? 0.45 : 0.42,
    });
    return new THREE.Line(geo, mat);
  }, [orbit.color, orbitIdx]);

  useEffect(() => {
    return () => {
      lineObj.geometry.dispose();
      (lineObj.material as THREE.Material).dispose();
    };
  }, [lineObj]);

  return <primitive object={lineObj} />;
}

function CoreSculpture({ paused }: { paused: boolean }) {
  const outerGroupRef = useRef<THREE.Group>(null);
  const innerRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  const edgeLines = useMemo(() => {
    const base = new THREE.IcosahedronGeometry(0.98, 0);
    const edges = new THREE.EdgesGeometry(base);
    base.dispose();
    const mat = new THREE.LineBasicMaterial({
      color: '#174f43',
      transparent: true,
      opacity: 0.34,
    });
    return new THREE.LineSegments(edges, mat);
  }, []);

  useEffect(() => {
    return () => {
      edgeLines.geometry.dispose();
      (edgeLines.material as THREE.Material).dispose();
    };
  }, [edgeLines]);

  useFrame((state, delta) => {
    const d = Math.min(delta, 0.05);
    if (!paused) {
      if (outerGroupRef.current) {
        outerGroupRef.current.rotation.y += d * 0.16;
        outerGroupRef.current.rotation.x += d * 0.06;
      }
      if (innerRef.current) {
        innerRef.current.rotation.y -= d * 0.28;
        const pulse = 1 + Math.sin(state.clock.elapsedTime * 1.0) * 0.03;
        innerRef.current.scale.setScalar(pulse);
      }
      if (ringRef.current) {
        ringRef.current.rotation.z += d * 0.12;
      }
    }
  });

  return (
    <group>
      {/* Inner Forest Green ceramic knowledge core */}
      <mesh ref={innerRef} castShadow>
        <octahedronGeometry args={[0.56, 0]} />
        <meshStandardMaterial
          color="#174f43"
          roughness={0.34}
          metalness={0.18}
          flatShading
        />
      </mesh>

      {/* Outer warm ivory vellum shell with fine architectural forest edges */}
      <group ref={outerGroupRef}>
        <mesh castShadow receiveShadow>
          <icosahedronGeometry args={[0.96, 0]} />
          <meshPhysicalMaterial
            color="#faf7f0"
            roughness={0.28}
            metalness={0.04}
            transparent
            opacity={0.46}
            clearcoat={0.35}
            clearcoatRoughness={0.3}
            flatShading
          />
        </mesh>
        <primitive object={edgeLines} />
      </group>

      {/* Refined sage-stone meridian gimbal */}
      <mesh ref={ringRef} rotation={[Math.PI * 0.36, 0.2, 0]} castShadow>
        <torusGeometry args={[1.24, 0.015, 14, 96]} />
        <meshStandardMaterial color="#8d8674" metalness={0.52} roughness={0.38} />
      </mesh>
    </group>
  );
}

function AmbientParticles({ count, paused }: { count: number; paused: boolean }) {
  const ref = useRef<THREE.Points>(null);

  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 2.6 + Math.random() * 5.6;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi) * 0.65;
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [count]);

  useEffect(() => {
    return () => geometry.dispose();
  }, [geometry]);

  useFrame((_state, delta) => {
    if (!paused && ref.current) {
      ref.current.rotation.y += Math.min(delta, 0.05) * 0.014;
    }
  });

  return (
    <points ref={ref} geometry={geometry}>
      <pointsMaterial
        size={0.036}
        color="#78866c"
        transparent
        opacity={0.36}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

function FloatingBookPlaque({
  orbitRadius,
  angleOffset,
  height,
  speed,
  coverColor,
  paused,
}: {
  orbitRadius: number;
  angleOffset: number;
  height: number;
  speed: number;
  coverColor: string;
  paused: boolean;
}) {
  const ref = useRef<THREE.Group>(null);
  const angleRef = useRef(angleOffset);

  useFrame((state, delta) => {
    if (!ref.current) return;
    if (!paused) {
      angleRef.current += Math.min(delta, 0.05) * speed;
    }
    const a = angleRef.current;
    ref.current.position.set(
      Math.cos(a) * orbitRadius,
      height + Math.sin(state.clock.elapsedTime * 0.65 + angleOffset) * 0.11,
      Math.sin(a) * (orbitRadius * 0.78)
    );
    ref.current.rotation.y = -a + 0.4;
    ref.current.rotation.x = 0.28;
    ref.current.rotation.z = -0.14;
  });

  return (
    <group ref={ref}>
      {/* Linen cover */}
      <mesh castShadow>
        <boxGeometry args={[0.42, 0.055, 0.54]} />
        <meshStandardMaterial color={coverColor} roughness={0.78} metalness={0.04} />
      </mesh>
      {/* Cream rag paper block */}
      <mesh position={[0.025, 0.002, 0]}>
        <boxGeometry args={[0.37, 0.038, 0.48]} />
        <meshStandardMaterial color="#fbf8f1" roughness={0.94} />
      </mesh>
      {/* Spine band */}
      <mesh position={[-0.212, 0, 0]}>
        <boxGeometry args={[0.01, 0.058, 0.36]} />
        <meshStandardMaterial color="#c9b489" metalness={0.45} roughness={0.38} />
      </mesh>
    </group>
  );
}

function UniverseNode({
  spec,
  isActive,
  isMobile,
  paused,
  onHover,
  onSelect,
}: {
  spec: UniverseNodeSpec;
  isActive: boolean;
  isMobile: boolean;
  paused: boolean;
  onHover: (id: string | null) => void;
  onSelect: (id: string) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const angleRef = useRef(spec.angle);
  const posRef = useRef(new THREE.Vector3());

  const filament = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const arr = new Float32Array(6);
    geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    const mat = new THREE.LineBasicMaterial({
      color: spec.color,
      transparent: true,
      opacity: isActive ? 0.62 : 0.16,
    });
    return new THREE.Line(geo, mat);
  }, [isActive, spec.color]);

  useEffect(() => {
    return () => {
      filament.geometry.dispose();
      (filament.material as THREE.Material).dispose();
    };
  }, [filament]);

  useFrame((_state, delta) => {
    const d = Math.min(delta, 0.05);
    if (!paused) {
      angleRef.current += d * ORBITS[spec.orbit].speed;
    }
    getOrbitPosition(spec.orbit, angleRef.current, posRef.current);

    if (groupRef.current) {
      groupRef.current.position.copy(posRef.current);
    }
    if (meshRef.current) {
      const targetScale = isActive ? 1.42 : 1;
      meshRef.current.scale.lerp(
        new THREE.Vector3(targetScale, targetScale, targetScale),
        0.12
      );
    }
    const posAttr = filament.geometry.getAttribute('position') as THREE.BufferAttribute;
    posAttr.setXYZ(1, posRef.current.x, posRef.current.y, posRef.current.z);
    posAttr.needsUpdate = true;
  });

  return (
    <>
      <primitive object={filament} />
      <group ref={groupRef}>
        <mesh
          ref={meshRef}
          castShadow
          onPointerOver={(e) => {
            e.stopPropagation();
            document.body.style.cursor = 'pointer';
            onHover(spec.id);
          }}
          onPointerOut={() => {
            document.body.style.cursor = 'auto';
            onHover(null);
          }}
          onClick={(e) => {
            e.stopPropagation();
            onSelect(spec.id);
          }}
        >
          <sphereGeometry args={[isActive ? 0.175 : 0.15, 24, 24]} />
          <meshStandardMaterial
            color={spec.color}
            roughness={0.36}
            metalness={0.14}
          />
        </mesh>

        {/* Crisp concentric marker ring when active */}
        {isActive && (
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.27, 0.305, 32]} />
            <meshBasicMaterial
              color={spec.color}
              side={THREE.DoubleSide}
              transparent
              opacity={0.75}
            />
          </mesh>
        )}

        {/* Paper-white editorial tooltip on desktop */}
        {!isMobile && isActive && (
          <Html
            position={[0, 0.42, 0]}
            center
            style={{ pointerEvents: 'none', userSelect: 'none' }}
          >
            <div className="whitespace-nowrap border border-[#d9d4c9] bg-white/95 px-2.5 py-1 text-center shadow-sm backdrop-blur-sm">
              <div className="font-mono-tech text-[10px] font-medium uppercase tracking-[0.14em] text-[#292821]">
                {spec.label}
              </div>
              <div className="font-mono-tech text-[9px] text-[#77746b]">{spec.meta}</div>
            </div>
          </Html>
        )}
      </group>
    </>
  );
}

function SceneRig({
  activeNodeId,
  paused,
  scrollProgressRef,
  isMobile,
  onHoverNode,
  onSelectNode,
}: KnowledgeUniverse3DProps & { isMobile: boolean }) {
  const worldRef = useRef<THREE.Group>(null);
  const { camera, pointer } = useThree();

  useFrame(() => {
    const scroll = scrollProgressRef.current;
    const baseZ = isMobile ? 11.2 : 8.5;
    const targetZ = baseZ + scroll * 1.9;
    const targetY = 1.75 + scroll * 1.8 + pointer.y * 0.42;
    const targetX = pointer.x * (isMobile ? 0.25 : 0.6);

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, 0.045);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, 0.045);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, 0.045);
    camera.lookAt(0, -0.1, 0);

    if (worldRef.current && !paused) {
      worldRef.current.rotation.y = THREE.MathUtils.lerp(
        worldRef.current.rotation.y,
        pointer.x * 0.14 + scroll * 0.28,
        0.04
      );
    }
  });

  return (
    <group ref={worldRef} position={[0, 0.12, 0]}>
      <OrbitRing orbitIdx={0} />
      <OrbitRing orbitIdx={1} />
      <OrbitRing orbitIdx={2} />

      <CoreSculpture paused={paused} />

      {UNIVERSE_NODES.map((node) => (
        <UniverseNode
          key={node.id}
          spec={node}
          isActive={activeNodeId === node.id}
          isMobile={isMobile}
          paused={paused}
          onHover={onHoverNode}
          onSelect={onSelectNode}
        />
      ))}

      <FloatingBookPlaque
        orbitRadius={3.45}
        angleOffset={1.9}
        height={0.85}
        speed={0.044}
        coverColor="#174f43"
        paused={paused}
      />
      <FloatingBookPlaque
        orbitRadius={2.68}
        angleOffset={4.8}
        height={-0.68}
        speed={-0.052}
        coverColor="#8f5d47"
        paused={paused}
      />

      <AmbientParticles count={isMobile ? 75 : 150} paused={paused} />
    </group>
  );
}

export default function KnowledgeUniverse3D(props: KnowledgeUniverse3DProps) {
  const [webglReady, setWebglReady] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkViewport = () => setIsMobile(window.innerWidth < 768);
    checkViewport();
    window.addEventListener('resize', checkViewport);

    try {
      const c = document.createElement('canvas');
      if (!c.getContext('webgl2') && !c.getContext('webgl')) {
        setWebglReady(false);
      }
    } catch {
      setWebglReady(false);
    }
    return () => {
      window.removeEventListener('resize', checkViewport);
      document.body.style.cursor = 'auto';
    };
  }, []);

  const fallback = (
    <div className="flex h-full w-full items-center justify-center p-8">
      <svg
        viewBox="0 0 360 280"
        className="h-full max-h-[300px] w-full max-w-[360px]"
        aria-hidden="true"
      >
        <ellipse cx="180" cy="140" rx="145" ry="62" fill="none" stroke="#78866c" strokeWidth="1" transform="rotate(-14 180 140)" />
        <ellipse cx="180" cy="140" rx="110" ry="48" fill="none" stroke="#174f43" strokeWidth="1.1" transform="rotate(11 180 140)" />
        <ellipse cx="180" cy="140" rx="160" ry="76" fill="none" stroke="#b9b2a3" strokeWidth="0.9" transform="rotate(24 180 140)" />
        <circle cx="180" cy="140" r="24" fill="#faf7f0" stroke="#174f43" strokeWidth="1.5" />
        <circle cx="180" cy="140" r="9" fill="#174f43" />
        <circle cx="96" cy="112" r="5.5" fill="#174f43" />
        <circle cx="272" cy="158" r="5.5" fill="#78866c" />
        <circle cx="220" cy="84" r="5" fill="#5c6b5e" />
        <circle cx="132" cy="196" r="5" fill="#8f5d47" />
      </svg>
    </div>
  );

  if (!webglReady) return fallback;

  return (
    <WebGLBoundary fallback={fallback}>
      <Canvas
        shadows
        dpr={isMobile ? [1, 1.5] : [1, 1.75]}
        camera={{ position: [0, 1.75, isMobile ? 11.2 : 8.5], fov: isMobile ? 42 : 36, near: 0.1, far: 60 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        }}
        onCreated={({ gl }) => {
          const canvas = gl.domElement;
          const onLost = (e: Event) => {
            e.preventDefault();
            setWebglReady(false);
          };
          canvas.addEventListener('webglcontextlost', onLost, { once: true });
        }}
        className="h-full w-full"
      >
        {/* Warm gallery daylight */}
        <ambientLight intensity={1.05} color="#fffcf4" />
        <directionalLight
          position={[5, 8, 5]}
          intensity={1.9}
          color="#fff6e6"
          castShadow
          shadow-mapSize={[512, 512]}
        />
        <directionalLight position={[-5, 2, -4]} intensity={0.7} color="#d4dfd8" />

        <SceneRig
          activeNodeId={props.activeNodeId}
          paused={props.paused}
          scrollProgressRef={props.scrollProgressRef}
          isMobile={isMobile}
          onHoverNode={props.onHoverNode}
          onSelectNode={props.onSelectNode}
        />

        <ContactShadows
          position={[0, -2.05, 0]}
          opacity={0.22}
          scale={11}
          blur={2.6}
          far={4.5}
          color="#3b362b"
        />
      </Canvas>
    </WebGLBoundary>
  );
}
