import { Component, type ErrorInfo, type ReactNode, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

interface Specimen3DProps {
  theme: 'dark' | 'light';
}

class SceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(_err: Error, _info: ErrorInfo) {
    // Fallback cleanly to static typographic specimen
  }
  render() {
    if (this.state.failed) return this.props.fallback;
    return this.props.children;
  }
}

function LinenVolume({
  position,
  rotationY = 0,
  width,
  height,
  depth,
  coverColor,
  bandColor,
  hasBookmark = false,
  isDark,
}: {
  position: [number, number, number];
  rotationY?: number;
  width: number;
  height: number;
  depth: number;
  coverColor: string;
  bandColor: string;
  hasBookmark?: boolean;
  isDark: boolean;
}) {
  const coverT = 0.036;
  const pageH = height - coverT * 2;
  const pageColor = isDark ? '#dfd6c5' : '#f4efe4';

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Bottom cover */}
      <mesh position={[0, -height / 2 + coverT / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, coverT, depth]} />
        <meshStandardMaterial color={coverColor} roughness={0.82} metalness={0.04} />
      </mesh>
      {/* Top cover */}
      <mesh position={[0, height / 2 - coverT / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, coverT, depth]} />
        <meshStandardMaterial color={coverColor} roughness={0.82} metalness={0.04} />
      </mesh>
      {/* Spine */}
      <mesh position={[-width / 2 + coverT / 2, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[coverT, height, depth]} />
        <meshStandardMaterial color={coverColor} roughness={0.78} metalness={0.06} />
      </mesh>
      {/* Debossed spine brass/linen title band */}
      <mesh position={[-width / 2 - 0.002, 0, 0]}>
        <boxGeometry args={[0.008, height * 0.62, depth * 0.14]} />
        <meshStandardMaterial color={bandColor} roughness={0.38} metalness={0.62} />
      </mesh>
      {/* Second delicate spine line */}
      <mesh position={[-width / 2 - 0.002, 0, depth * 0.3]}>
        <boxGeometry args={[0.008, height * 0.72, 0.028]} />
        <meshStandardMaterial color={bandColor} roughness={0.38} metalness={0.62} />
      </mesh>
      {/* Cream rag paper block */}
      <mesh position={[0.02, 0, 0]} castShadow>
        <boxGeometry args={[width - 0.075, pageH, depth - 0.07]} />
        <meshStandardMaterial color={pageColor} roughness={0.94} metalness={0.0} />
      </mesh>
      {/* Delicate brass-terracotta bookmark ribbon */}
      {hasBookmark && (
        <mesh position={[0.28, -0.02, depth / 2 + 0.12]} rotation={[0.42, 0.06, 0]}>
          <boxGeometry args={[0.13, 0.014, 0.36]} />
          <meshStandardMaterial color="#b4532a" roughness={0.55} metalness={0.08} />
        </mesh>
      )}
    </group>
  );
}

function BookStack({ theme }: { theme: 'dark' | 'light' }) {
  const groupRef = useRef<THREE.Group>(null);
  const isDark = theme === 'dark';

  useFrame((state) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.25) * 0.12 - 0.42;
  });

  return (
    <group ref={groupRef} position={[0, -0.1, 0]}>
      {/* Bottom volume — Deep Academic Pine */}
      <LinenVolume
        position={[0, -0.44, 0]}
        rotationY={0.08}
        width={2.15}
        height={0.38}
        depth={2.85}
        coverColor={isDark ? '#1e4d45' : '#14453d'}
        bandColor="#c9a86a"
        isDark={isDark}
      />
      {/* Middle volume — Warm Archival Stone / Charcoal */}
      <LinenVolume
        position={[-0.06, -0.06, -0.04]}
        rotationY={-0.16}
        width={1.96}
        height={0.36}
        depth={2.6}
        coverColor={isDark ? '#3a3530' : '#2d3742'}
        bandColor="#d8cdb8"
        isDark={isDark}
      />
      {/* Top volume — Muted Terracotta Linen */}
      <LinenVolume
        position={[0.04, 0.29, 0.03]}
        rotationY={0.22}
        width={1.76}
        height={0.32}
        depth={2.32}
        coverColor={isDark ? '#9a4933' : '#9c3d28'}
        bandColor="#e4c890"
        hasBookmark
        isDark={isDark}
      />
      {/* Small brass study compass weight resting neatly on top volume */}
      <mesh position={[-0.22, 0.50, -0.18]} castShadow>
        <cylinderGeometry args={[0.24, 0.26, 0.11, 32]} />
        <meshStandardMaterial color="#b89858" metalness={0.78} roughness={0.3} />
      </mesh>
      <mesh position={[-0.22, 0.565, -0.18]}>
        <ringGeometry args={[0.14, 0.17, 32]} />
        <meshStandardMaterial color="#2c241b" side={THREE.DoubleSide} roughness={0.5} />
      </mesh>
    </group>
  );
}

export function StudySpecimen3D({ theme }: Specimen3DProps) {
  const [ready, setReady] = useState(true);
  const isDark = theme === 'dark';

  useEffect(() => {
    try {
      const c = document.createElement('canvas');
      if (!c.getContext('webgl2') && !c.getContext('webgl')) setReady(false);
    } catch {
      setReady(false);
    }
  }, []);

  const fallback = (
    <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center">
      <div className="font-serif-display text-4xl italic sc-ink">Vol. I–III</div>
      <div className="mt-2 font-mono-tech text-[11px] uppercase tracking-[0.18em] sc-ink-muted">
        Curated Curriculum
      </div>
    </div>
  );

  if (!ready) return fallback;

  return (
    <SceneBoundary fallback={fallback}>
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [4.1, 2.95, 4.65], fov: 33, near: 0.1, far: 40 }}
        className="h-full w-full cursor-grab active:cursor-grabbing"
        gl={{ antialias: true, alpha: true }}
      >
        {/* Warm gallery directional daylight */}
        <ambientLight intensity={isDark ? 0.65 : 0.95} color="#fff9f0" />
        <directionalLight
          position={[4.5, 6.5, 4.5]}
          intensity={isDark ? 1.8 : 2.1}
          color="#fff4e0"
          castShadow
          shadow-mapSize={[512, 512]}
        />
        <directionalLight position={[-4, 2, -3]} intensity={0.65} color={isDark ? '#88b5a7' : '#d6e3df'} />

        <BookStack theme={theme} />

        <ContactShadows
          position={[0, -0.64, 0]}
          opacity={isDark ? 0.45 : 0.28}
          scale={7.5}
          blur={2.4}
          far={3}
          color={isDark ? '#000000' : '#3a3328'}
        />

        <OrbitControls
          enableZoom={false}
          enablePan={false}
          autoRotate={false}
          minPolarAngle={Math.PI * 0.22}
          maxPolarAngle={Math.PI * 0.46}
        />
      </Canvas>
    </SceneBoundary>
  );
}
