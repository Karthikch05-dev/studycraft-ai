import { Component, type ErrorInfo, type ReactNode, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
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

// A single charming stylized 3D hardcover book with cream pages & bookmark ribbon
function FloatingBook({
  position,
  rotation,
  coverColor,
  scale = 1,
  speed = 1.2,
  isDark,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  coverColor: string;
  scale?: number;
  speed?: number;
  isDark: boolean;
}) {
  return (
    <Float speed={speed} rotationIntensity={0.28} floatIntensity={0.38}>
      <group position={position} rotation={rotation} scale={scale}>
        {/* Back cover */}
        <mesh position={[0, -0.09, 0]}>
          <boxGeometry args={[1.22, 0.04, 1.62]} />
          <meshStandardMaterial color={coverColor} roughness={0.55} metalness={0.12} />
        </mesh>
        {/* Front cover */}
        <mesh position={[0, 0.09, 0]}>
          <boxGeometry args={[1.22, 0.04, 1.62]} />
          <meshStandardMaterial color={coverColor} roughness={0.55} metalness={0.12} />
        </mesh>
        {/* Spine */}
        <mesh position={[-0.6, 0, 0]}>
          <boxGeometry args={[0.05, 0.22, 1.62]} />
          <meshStandardMaterial color={coverColor} roughness={0.48} metalness={0.18} />
        </mesh>
        {/* Cream pages block */}
        <mesh position={[0.02, 0, 0]}>
          <boxGeometry args={[1.14, 0.14, 1.54]} />
          <meshStandardMaterial
            color={isDark ? '#e7dcc8' : '#f5efe2'}
            roughness={0.85}
            metalness={0.02}
          />
        </mesh>
        {/* Subtle bookmark ribbon peeking out */}
        <mesh position={[0.18, 0.01, 0.88]} rotation={[0.18, 0, 0]}>
          <boxGeometry args={[0.11, 0.015, 0.28]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.4} metalness={0.1} />
        </mesh>
      </group>
    </Float>
  );
}

// Stepped progression blocks representing skill roadmaps & milestones
function ProgressionStaircase({ isDark }: { isDark: boolean }) {
  const steps: { pos: [number, number, number]; h: number; color: string }[] = [
    { pos: [3.2, -1.8, -4.2], h: 0.45, color: isDark ? '#5b21b6' : '#c4b5fd' },
    { pos: [3.8, -1.55, -4.0], h: 0.95, color: isDark ? '#be123c' : '#fda4af' },
    { pos: [4.4, -1.25, -3.8], h: 1.55, color: isDark ? '#d97706' : '#fcd34d' },
    { pos: [5.0, -0.9, -3.6], h: 2.25, color: isDark ? '#059669' : '#6ee7b7' },
  ];

  return (
    <group rotation={[0.12, -0.35, 0]}>
      {steps.map((s, idx) => (
        <mesh key={idx} position={s.pos}>
          <boxGeometry args={[0.52, s.h, 0.52]} />
          <meshStandardMaterial
            color={s.color}
            roughness={0.32}
            metalness={0.18}
            transparent
            opacity={isDark ? 0.58 : 0.48}
          />
        </mesh>
      ))}
    </group>
  );
}

// Delicate floating open-page origami plane
function OrigamiPage({
  position,
  rotation,
  color,
  speed = 1.5,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  color: string;
  speed?: number;
}) {
  return (
    <Float speed={speed} rotationIntensity={0.45} floatIntensity={0.42}>
      <group position={position} rotation={rotation}>
        <mesh position={[-0.28, 0.06, 0]} rotation={[0, 0, 0.36]}>
          <boxGeometry args={[0.58, 0.02, 0.82]} />
          <meshStandardMaterial color={color} roughness={0.6} transparent opacity={0.65} />
        </mesh>
        <mesh position={[0.28, 0.06, 0]} rotation={[0, 0, -0.36]}>
          <boxGeometry args={[0.58, 0.02, 0.82]} />
          <meshStandardMaterial color={color} roughness={0.6} transparent opacity={0.65} />
        </mesh>
      </group>
    </Float>
  );
}

function StudyWorld({
  theme,
  mouseRef,
}: {
  theme: 'dark' | 'light';
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const isDark = theme === 'dark';

  useFrame((state, delta) => {
    if (!rootRef.current) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const scrollFrac =
      document.documentElement.scrollHeight > window.innerHeight
        ? window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)
        : 0;

    rootRef.current.position.y = THREE.MathUtils.lerp(
      rootRef.current.position.y,
      scrollFrac * 1.4,
      1 - Math.exp(-dt * 3)
    );
    rootRef.current.rotation.y = THREE.MathUtils.lerp(
      rootRef.current.rotation.y,
      mouseRef.current.x * 0.12 + Math.sin(t * 0.12) * 0.05,
      1 - Math.exp(-dt * 3)
    );
    rootRef.current.rotation.x = THREE.MathUtils.lerp(
      rootRef.current.rotation.x,
      mouseRef.current.y * 0.07,
      1 - Math.exp(-dt * 3)
    );
  });

  return (
    <group ref={rootRef}>
      {/* Floating tilted stack of colorful matte hardcover books — right side */}
      <FloatingBook
        position={[3.6, 1.35, -3.2]}
        rotation={[0.25, -0.5, 0.14]}
        coverColor={isDark ? '#b45309' : '#f59e0b'}
        scale={0.78}
        speed={1.0}
        isDark={isDark}
      />
      <FloatingBook
        position={[3.95, 0.55, -2.6]}
        rotation={[0.18, -0.18, -0.12]}
        coverColor={isDark ? '#6d28d9' : '#8b5cf6'}
        scale={0.68}
        speed={1.3}
        isDark={isDark}
      />
      <FloatingBook
        position={[-4.1, 1.65, -3.6]}
        rotation={[0.22, 0.55, -0.15]}
        coverColor={isDark ? '#047857' : '#34d399'}
        scale={0.65}
        speed={1.15}
        isDark={isDark}
      />
      <FloatingBook
        position={[-3.7, -1.75, -3.1]}
        rotation={[-0.12, 0.35, 0.1]}
        coverColor={isDark ? '#be123c' : '#fb7185'}
        scale={0.6}
        speed={1.4}
        isDark={isDark}
      />

      {/* Open-page origami study sheets */}
      <OrigamiPage
        position={[1.9, 2.55, -4.1]}
        rotation={[0.45, -0.4, 0.18]}
        color={isDark ? '#fde68a' : '#fef3c7'}
        speed={1.6}
      />
      <OrigamiPage
        position={[-1.9, 2.2, -4.6]}
        rotation={[0.32, 0.5, -0.2]}
        color={isDark ? '#fecdd3' : '#ffe4e6'}
        speed={1.35}
      />

      {/* Roadmap milestone staircase */}
      <ProgressionStaircase isDark={isDark} />

      {/* Warm desk-lamp dust motes (gentle bokeh discs, not sci-fi starfield) */}
      <Float speed={0.8} floatIntensity={0.6} rotationIntensity={0.05}>
        <mesh position={[2.8, 2.1, -2.9]}>
          <sphereGeometry args={[0.11, 16, 16]} />
          <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={isDark ? 1.2 : 0.3} transparent opacity={0.55} />
        </mesh>
        <mesh position={[-2.9, 0.4, -3.4]}>
          <sphereGeometry args={[0.08, 16, 16]} />
          <meshStandardMaterial color="#fb7185" emissive="#f43f5e" emissiveIntensity={isDark ? 1.0 : 0.25} transparent opacity={0.48} />
        </mesh>
        <mesh position={[0.8, -2.2, -3.6]}>
          <sphereGeometry args={[0.09, 16, 16]} />
          <meshStandardMaterial color="#34d399" emissive="#10b981" emissiveIntensity={isDark ? 1.0 : 0.25} transparent opacity={0.45} />
        </mesh>
      </Float>
    </group>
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
      <div className="no-print pointer-events-none fixed inset-0 z-0 opacity-85" aria-hidden="true">
        <Canvas
          dpr={[1, 1.5]}
          camera={{ position: [0, 0, 7.4], fov: 42, near: 0.1, far: 45 }}
          gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
        >
          <ambientLight intensity={theme === 'dark' ? 0.55 : 0.9} />
          <directionalLight position={[5, 8, 6]} intensity={theme === 'dark' ? 1.5 : 1.3} color="#fef3c7" />
          <directionalLight position={[-6, -3, 4]} intensity={theme === 'dark' ? 0.75 : 0.5} color="#c4b5fd" />
          <pointLight position={[4, 2, -1]} intensity={1.1} color="#f59e0b" distance={20} />
          <StudyWorld theme={theme} mouseRef={mouseRef} />
        </Canvas>
      </div>
    </SceneBoundary>
  );
}
