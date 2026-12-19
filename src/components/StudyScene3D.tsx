import { Component, type ErrorInfo, type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float, Lightformer } from '@react-three/drei';
import * as THREE from 'three';

interface StudyScene3DProps {
  theme: 'dark' | 'light';
  enabled: boolean;
}

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(_err: Error, _info: ErrorInfo) {
    // Gracefully fall back to CSS gradient backdrop
  }
  render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}

function seededRand(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function KnowledgeSculpture({
  theme,
  mouseRef,
}: {
  theme: 'dark' | 'light';
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);
  const ptsRef = useRef<THREE.Points>(null);

  const isDark = theme === 'dark';

  const { nodes, lineGeo, starGeo } = useMemo(() => {
    const rand = seededRand(2026);
    const nodeList: { pos: [number, number, number]; scale: number; color: string; shape: 'oct' | 'box' | 'ico' }[] = [
      { pos: [-4.2, 2.0, -3.2], scale: 0.44, color: '#38bdf8', shape: 'oct' },
      { pos: [4.4, 1.5, -2.5], scale: 0.56, color: '#2dd4bf', shape: 'ico' },
      { pos: [-3.4, -2.1, -2.6], scale: 0.36, color: '#818cf8', shape: 'box' },
      { pos: [3.8, -1.9, -3.6], scale: 0.42, color: '#60a5fa', shape: 'oct' },
      { pos: [0.4, 2.8, -4.8], scale: 0.32, color: '#fbbf24', shape: 'ico' },
      { pos: [-1.2, -2.6, -4.2], scale: 0.28, color: '#2dd4bf', shape: 'oct' },
    ];

    const verts: number[] = [];
    for (let i = 0; i < nodeList.length; i++) {
      for (let j = i + 1; j < nodeList.length; j++) {
        if (i + j < 7) {
          verts.push(...nodeList[i].pos, ...nodeList[j].pos);
        }
      }
    }
    const lGeo = new THREE.BufferGeometry();
    lGeo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));

    const starCount = 260;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (rand() - 0.5) * 24;
      starPos[i * 3 + 1] = (rand() - 0.5) * 14;
      starPos[i * 3 + 2] = -2 - rand() * 14;
    }
    const sGeo = new THREE.BufferGeometry();
    sGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));

    return { nodes: nodeList, lineGeo: lGeo, starGeo: sGeo };
  }, []);

  useEffect(() => {
    return () => {
      lineGeo.dispose();
      starGeo.dispose();
    };
  }, [lineGeo, starGeo]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const scrollFrac =
      document.documentElement.scrollHeight > window.innerHeight
        ? window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)
        : 0;

    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        mouseRef.current.x * 0.22 + t * 0.04 + scrollFrac * 0.55,
        1 - Math.exp(-dt * 3)
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        mouseRef.current.y * 0.14 + Math.sin(t * 0.18) * 0.04,
        1 - Math.exp(-dt * 3)
      );
    }

    if (ringARef.current) {
      ringARef.current.rotation.z = t * 0.11;
      ringARef.current.rotation.x = Math.PI * 0.34;
    }
    if (ringBRef.current) {
      ringBRef.current.rotation.y = -t * 0.08;
      ringBRef.current.rotation.x = -Math.PI * 0.24;
    }
    if (ptsRef.current) {
      ptsRef.current.rotation.y = t * 0.015;
    }
  });

  return (
    <>
      <points ref={ptsRef} geometry={starGeo}>
        <pointsMaterial
          color={isDark ? '#7dd3fc' : '#0284c7'}
          size={isDark ? 0.048 : 0.042}
          transparent
          opacity={isDark ? 0.5 : 0.32}
          depthWrite={false}
          sizeAttenuation
        />
      </points>

      <group ref={groupRef}>
        {/* Hero central floating sapphire-teal core positioned softly right */}
        <group position={[2.6, 0.35, -3.4]}>
          <Float speed={1.4} rotationIntensity={0.22} floatIntensity={0.35}>
            <mesh>
              <icosahedronGeometry args={[1.15, 1]} />
              <meshPhysicalMaterial
                color={isDark ? '#1e3a8a' : '#bae6fd'}
                emissive={isDark ? '#0284c7' : '#38bdf8'}
                emissiveIntensity={isDark ? 0.35 : 0.08}
                metalness={0.35}
                roughness={0.18}
                transparent
                opacity={isDark ? 0.42 : 0.34}
              />
            </mesh>
            <mesh scale={1.28}>
              <icosahedronGeometry args={[1.15, 1]} />
              <meshBasicMaterial
                color={isDark ? '#38bdf8' : '#0284c7'}
                wireframe
                transparent
                opacity={isDark ? 0.22 : 0.18}
                depthWrite={false}
              />
            </mesh>
            <mesh ref={ringARef}>
              <torusGeometry args={[2.05, 0.018, 12, 96]} />
              <meshStandardMaterial
                color={isDark ? '#2dd4bf' : '#0d9488'}
                metalness={0.8}
                roughness={0.25}
                transparent
                opacity={isDark ? 0.65 : 0.45}
              />
            </mesh>
            <mesh ref={ringBRef}>
              <torusGeometry args={[2.45, 0.014, 12, 96]} />
              <meshStandardMaterial
                color={isDark ? '#818cf8' : '#6366f1'}
                metalness={0.75}
                roughness={0.3}
                transparent
                opacity={isDark ? 0.52 : 0.36}
              />
            </mesh>
          </Float>
        </group>

        {/* Connecting constellation lines */}
        <lineSegments geometry={lineGeo}>
          <lineBasicMaterial
            color={isDark ? '#38bdf8' : '#0284c7'}
            transparent
            opacity={isDark ? 0.16 : 0.14}
            depthWrite={false}
          />
        </lineSegments>

        {/* Floating knowledge polyhedra */}
        {nodes.map((node, i) => (
          <Float key={i} speed={1.2 + i * 0.15} rotationIntensity={0.45} floatIntensity={0.42}>
            <mesh position={node.pos} scale={node.scale}>
              {node.shape === 'oct' ? (
                <octahedronGeometry args={[1, 0]} />
              ) : node.shape === 'box' ? (
                <boxGeometry args={[1.15, 1.15, 1.15]} />
              ) : (
                <icosahedronGeometry args={[0.95, 0]} />
              )}
              <meshPhysicalMaterial
                color={node.color}
                emissive={node.color}
                emissiveIntensity={isDark ? 0.25 : 0.06}
                metalness={0.45}
                roughness={0.2}
                transparent
                opacity={isDark ? 0.36 : 0.26}
              />
            </mesh>
          </Float>
        ))}
      </group>
    </>
  );
}

export function StudyScene3D({ theme, enabled }: StudyScene3DProps) {
  const [ready, setReady] = useState(true);
  const mouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    try {
      const c = document.createElement('canvas');
      if (!c.getContext('webgl2') && !c.getContext('webgl')) setReady(false);
    } catch {
      setReady(false);
    }
  }, []);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      mouseRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouseRef.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  if (!enabled || !ready) return null;

  return (
    <SceneBoundary>
      <div className="no-print pointer-events-none fixed inset-0 z-0 opacity-90" aria-hidden="true">
        <Canvas
          dpr={[1, 1.5]}
          camera={{ position: [0, 0, 7.2], fov: 44, near: 0.1, far: 50 }}
          gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
        >
          <ambientLight intensity={theme === 'dark' ? 0.45 : 0.85} />
          <directionalLight position={[6, 7, 5]} intensity={theme === 'dark' ? 1.4 : 1.2} color="#e0f2fe" />
          <pointLight position={[-6, -3, 2]} intensity={1.1} color="#2dd4bf" distance={24} />
          <pointLight position={[6, -1, -2]} intensity={1.0} color="#818cf8" distance={24} />
          <Environment resolution={128} frames={1}>
            <Lightformer form="ring" intensity={1.8} position={[0, 7, 2]} rotation={[Math.PI / 2, 0, 0]} scale={12} color="#7dd3fc" />
            <Lightformer form="rect" intensity={1.4} position={[-8, 2, -2]} rotation={[0, Math.PI / 2, 0]} scale={[10, 4, 1]} color="#5eead4" />
          </Environment>
          <KnowledgeSculpture theme={theme} mouseRef={mouseRef} />
        </Canvas>
      </div>
    </SceneBoundary>
  );
}
