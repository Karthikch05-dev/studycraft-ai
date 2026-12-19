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
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { UNIVERSE_NODES, type UniverseNodeSpec } from '../data/universeNodes';

const ORBITS = [
  { rx: 2.15, rz: 1.85, tiltX: 0.28, tiltZ: -0.18, speed: 0.085, color: '#6e5c3e' },
  { rx: 3.05, rz: 2.55, tiltX: -0.44, tiltZ: 0.24, speed: -0.055, color: '#395a50' },
  { rx: 3.85, rz: 3.1, tiltX: 0.62, tiltZ: 0.14, speed: 0.038, color: '#45505c' },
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
    // Gracefully degrade to static orbital diagram
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function getOrbitPosition(orbitIdx: 0 | 1 | 2, angle: number, out: THREE.Vector3) {
  const o = ORBITS[orbitIdx];
  const x = Math.cos(angle) * o.rx;
  const z = Math.sin(angle) * o.rz;
  out.set(x, 0, z);
  const euler = new THREE.Euler(o.tiltX, 0, o.tiltZ, 'XYZ');
  out.applyEuler(euler);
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
      opacity: orbitIdx === 0 ? 0.62 : 0.42,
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
  const outerRef = useRef<THREE.Mesh>(null);
  const innerRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const d = Math.min(delta, 0.05);
    if (!paused) {
      if (outerRef.current) {
        outerRef.current.rotation.y += d * 0.2;
        outerRef.current.rotation.x += d * 0.08;
      }
      if (innerRef.current) {
        innerRef.current.rotation.y -= d * 0.32;
        const pulse = 1 + Math.sin(state.clock.elapsedTime * 1.1) * 0.035;
        innerRef.current.scale.setScalar(pulse);
      }
      if (ringRef.current) {
        ringRef.current.rotation.z += d * 0.14;
      }
    }
  });

  return (
    <group>
      {/* Inner oxidized-brass knowledge core */}
      <mesh ref={innerRef}>
        <octahedronGeometry args={[0.56, 0]} />
        <meshStandardMaterial
          color="#d6b376"
          emissive="#8a6732"
          emissiveIntensity={0.45}
          metalness={0.86}
          roughness={0.22}
        />
      </mesh>

      {/* Sculpted smoked-obsidian outer shell */}
      <mesh ref={outerRef}>
        <icosahedronGeometry args={[0.96, 0]} />
        <meshPhysicalMaterial
          color="#1d1e24"
          metalness={0.25}
          roughness={0.18}
          transmission={0.32}
          transparent
          opacity={0.78}
          thickness={0.8}
          clearcoat={0.7}
          clearcoatRoughness={0.2}
          flatShading
        />
      </mesh>

      {/* Precision meridian brass gimbal */}
      <mesh ref={ringRef} rotation={[Math.PI * 0.36, 0.2, 0]}>
        <torusGeometry args={[1.22, 0.012, 12, 96]} />
        <meshStandardMaterial color="#d6b376" metalness={0.9} roughness={0.28} />
      </mesh>
    </group>
  );
}

function AmbientParticles({ count, paused }: { count: number; paused: boolean }) {
  const ref = useRef<THREE.Points>(null);

  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 2.6 + Math.random() * 5.8;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi) * 0.68;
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
      ref.current.rotation.y += Math.min(delta, 0.05) * 0.016;
    }
  });

  return (
    <points ref={ref} geometry={geometry}>
      <pointsMaterial
        size={0.032}
        color="#d8cbb5"
        transparent
        opacity={0.42}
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
  color,
  paused,
}: {
  orbitRadius: number;
  angleOffset: number;
  height: number;
  speed: number;
  color: string;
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
      height + Math.sin(state.clock.elapsedTime * 0.7 + angleOffset) * 0.12,
      Math.sin(a) * (orbitRadius * 0.78)
    );
    ref.current.rotation.y = -a + 0.4;
    ref.current.rotation.x = 0.28;
    ref.current.rotation.z = -0.14;
  });

  return (
    <group ref={ref}>
      {/* Cover */}
      <mesh>
        <boxGeometry args={[0.38, 0.045, 0.5]} />
        <meshStandardMaterial color={color} roughness={0.62} metalness={0.22} />
      </mesh>
      {/* Cream paper inset */}
      <mesh position={[0.02, 0.002, 0]}>
        <boxGeometry args={[0.34, 0.03, 0.45]} />
        <meshStandardMaterial color="#e7dfd1" roughness={0.92} />
      </mesh>
      {/* Tiny brass spine strip */}
      <mesh position={[-0.19, 0, 0]}>
        <boxGeometry args={[0.012, 0.048, 0.34]} />
        <meshStandardMaterial color="#d6b376" metalness={0.85} roughness={0.25} />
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
      opacity: isActive ? 0.65 : 0.14,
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
      const targetScale = isActive ? 1.48 : 1;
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
          <sphereGeometry args={[isActive ? 0.17 : 0.145, 20, 20]} />
          <meshStandardMaterial
            color={spec.color}
            emissive={spec.color}
            emissiveIntensity={isActive ? 0.9 : 0.35}
            metalness={0.45}
            roughness={0.28}
          />
        </mesh>

        {/* Subtle halo ring when active */}
        {isActive && (
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.26, 0.295, 32]} />
            <meshBasicMaterial color={spec.color} side={THREE.DoubleSide} transparent opacity={0.75} />
          </mesh>
        )}

        {/* Crisp minimal label on desktop when active */}
        {!isMobile && isActive && (
          <Html
            position={[0, 0.38, 0]}
            center
            style={{ pointerEvents: 'none', userSelect: 'none' }}
          >
            <div className="whitespace-nowrap border border-[#3a3a42] bg-[#0e0e10]/92 px-2.5 py-1 text-center backdrop-blur-sm">
              <div className="font-mono-tech text-[10px] font-medium uppercase tracking-[0.14em] text-[#f3efe7]">
                {spec.label}
              </div>
              <div className="font-mono-tech text-[9px] text-[#a49f96]">{spec.meta}</div>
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
    // Smooth scroll + pointer camera choreography
    const baseZ = isMobile ? 11.4 : 8.6;
    const targetZ = baseZ + scroll * 2.1;
    const targetY = 1.65 + scroll * 2.0 + pointer.y * 0.45;
    const targetX = pointer.x * (isMobile ? 0.25 : 0.65);

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, 0.045);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, 0.045);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, 0.045);
    camera.lookAt(0, -0.1, 0);

    if (worldRef.current && !paused) {
      worldRef.current.rotation.y = THREE.MathUtils.lerp(
        worldRef.current.rotation.y,
        pointer.x * 0.14 + scroll * 0.32,
        0.04
      );
    }
  });

  return (
    <group ref={worldRef} position={[0, -0.05, 0]}>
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
        speed={0.048}
        color="#23483f"
        paused={paused}
      />
      <FloatingBookPlaque
        orbitRadius={2.65}
        angleOffset={4.8}
        height={-0.78}
        speed={-0.058}
        color="#6a3b2c"
        paused={paused}
      />

      <AmbientParticles count={isMobile ? 95 : 190} paused={paused} />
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
        <ellipse cx="180" cy="140" rx="145" ry="62" fill="none" stroke="#395a50" strokeWidth="1" transform="rotate(-14 180 140)" />
        <ellipse cx="180" cy="140" rx="110" ry="48" fill="none" stroke="#6e5c3e" strokeWidth="1" transform="rotate(11 180 140)" />
        <ellipse cx="180" cy="140" rx="160" ry="76" fill="none" stroke="#45505c" strokeWidth="0.9" transform="rotate(24 180 140)" />
        <circle cx="180" cy="140" r="22" fill="#17171b" stroke="#d6b376" strokeWidth="1.5" />
        <circle cx="180" cy="140" r="6" fill="#d6b376" />
        <circle cx="96" cy="112" r="5" fill="#d6b376" />
        <circle cx="272" cy="158" r="5" fill="#67ae97" />
        <circle cx="220" cy="84" r="4.5" fill="#9ab3cc" />
        <circle cx="132" cy="196" r="4.5" fill="#c48f77" />
      </svg>
    </div>
  );

  if (!webglReady) return fallback;

  return (
    <WebGLBoundary fallback={fallback}>
      <Canvas
        dpr={isMobile ? [1, 1.5] : [1, 1.75]}
        camera={{ position: [0, 1.65, isMobile ? 11.4 : 8.6], fov: isMobile ? 42 : 36, near: 0.1, far: 60 }}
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
        <ambientLight intensity={0.48} color="#f5efe4" />
        <directionalLight position={[6, 8, 5]} intensity={1.7} color="#fff2db" />
        <directionalLight position={[-6, -3, -4]} intensity={0.55} color="#78a697" />
        <pointLight position={[0, 0, 0]} intensity={2.2} distance={8} color="#e2be7d" />
        <pointLight position={[0, 2.5, 3.5]} intensity={0.9} distance={9} color="#f3e6cf" />

        <SceneRig
          activeNodeId={props.activeNodeId}
          paused={props.paused}
          scrollProgressRef={props.scrollProgressRef}
          isMobile={isMobile}
          onHoverNode={props.onHoverNode}
          onSelectNode={props.onSelectNode}
        />
      </Canvas>
    </WebGLBoundary>
  );
}
