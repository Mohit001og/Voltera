import * as React from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Preload } from '@react-three/drei';
import * as THREE from 'three';

type Scene3DProps = {
  scrollProgress: number;
  reducedMotion: boolean;
  particleCount: number;
};

function RoadGrid() {
  return (
    <group rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.92, 0]}>
      <mesh receiveShadow={false}>
        <planeGeometry args={[24, 120, 1, 1]} />
        <meshStandardMaterial
          color="#060b12"
          roughness={0.95}
          metalness={0.1}
          emissive="#07141d"
          emissiveIntensity={0.25}
        />
      </mesh>
      <gridHelper args={[24, 32, '#1e3348', '#0f1825']} position={[0, 0.001, 0]} />
    </group>
  );
}

function RoadRib() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.905, -2]}>
      <planeGeometry args={[5, 120, 1, 1]} />
      <meshStandardMaterial color="#0b1220" roughness={0.98} metalness={0} />
    </mesh>
  );
}

function ParticleField({ count }: { count: number }) {
  const points = React.useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const seed = new THREE.Vector3();
    for (let i = 0; i < count; i += 1) {
      const t = i / count;
      const angle = (i * 137.5 * Math.PI) / 180;
      const radius = 6 + (i % 12) * 0.7;
      seed.set(
        Math.cos(angle) * radius + (Math.random() - 0.5) * 2.5,
        -0.2 + Math.random() * 4.6,
        -6 - t * 26 + Math.random() * 10,
      );
      positions.set([seed.x, seed.y, seed.z], i * 3);
      const isWarm = i % 11 === 0;
      const color = isWarm
        ? new THREE.Color('#f59e0b')
        : new THREE.Color(i % 3 === 0 ? '#21d4fd' : '#7fc4fc');
      colors.set([color.r, color.g, color.b], i * 3);
    }
    return { positions, colors };
  }, [count]);

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[points.positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[points.colors, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.06} vertexColors transparent opacity={0.82} depthWrite={false} sizeAttenuation />
    </points>
  );
}

function CitySkyline() {
  const buildings = [
    { x: -13, w: 2.1, h: 5.2, z: -28 },
    { x: -10, w: 2.6, h: 7.1, z: -30 },
    { x: -6.4, w: 1.8, h: 4.8, z: -27 },
    { x: -2.8, w: 2.8, h: 8.2, z: -31 },
    { x: 1.8, w: 3.2, h: 6.3, z: -29 },
    { x: 6.2, w: 2.2, h: 5.9, z: -33 },
    { x: 10.3, w: 2.9, h: 7.9, z: -32 },
  ];

  return (
    <group position={[0, -0.25, 0]}>
      {buildings.map((b, index) => (
        <mesh key={index} position={[b.x, b.h / 2 - 0.9, b.z]}>
          <boxGeometry args={[b.w, b.h, b.w * 0.85]} />
          <meshStandardMaterial
            color={index % 2 === 0 ? '#0c1726' : '#101b2c'}
            roughness={1}
            metalness={0}
            emissive={index % 3 === 0 ? '#0f3040' : '#070d14'}
            emissiveIntensity={0.22}
          />
        </mesh>
      ))}
      <mesh position={[0, 2.6, -34]}>
        <planeGeometry args={[42, 10, 1, 1]} />
        <meshBasicMaterial color="#0a101b" transparent opacity={0.16} />
      </mesh>
    </group>
  );
}

function AtmosphericFog() {
  return <fog attach="fog" args={['#070b12', 12, 46]} />;
}

function CameraRig({ scrollProgress, reducedMotion }: Pick<Scene3DProps, 'scrollProgress' | 'reducedMotion'>) {
  const { camera } = useThree();
  const base = React.useMemo(() => ({
    position: new THREE.Vector3(0, 1.8, 8.2),
    target: new THREE.Vector3(0, 0.25, -18),
  }), []);

  useFrame((_, delta) => {
    const p = reducedMotion ? 0.16 : scrollProgress;
    const forward = -p * 12.5;
    const lateral = Math.sin(p * Math.PI * 0.85) * 0.45;
    const height = 1.8 + Math.sin(p * Math.PI) * 0.22;

    base.position.set(lateral * 0.3, height, 8.2 + forward);
    base.target.set(lateral * 0.12, 0.3 + Math.cos(p * Math.PI * 0.5) * 0.08, -18 + forward * 1.35);

    camera.position.lerp(base.position, reducedMotion ? 1 : Math.min(1, delta * 1.8));
    camera.lookAt(base.target);
  });

  return null;
}

function InnerScene({ scrollProgress, reducedMotion, particleCount }: Scene3DProps) {
  return (
    <>
      <ambientLight intensity={0.28} color="#2b425d" />
      <hemisphereLight intensity={0.42} color="#7fc4fc" groundColor="#070b12" />
      <directionalLight position={[6, 8, 4]} intensity={0.42} color="#e8f2ff" />
      <pointLight position={[-10, 1.5, -10]} intensity={0.55} color="#21d4fd" />
      <pointLight position={[12, 2.1, -22]} intensity={0.34} color="#f59e0b" />
      <AtmosphericFog />
      <RoadGrid />
      <RoadRib />
      <CitySkyline />
      <ParticleField count={particleCount} />
      <CameraRig scrollProgress={scrollProgress} reducedMotion={reducedMotion} />
      <Preload all />
    </>
  );
}

export function Scene3D(props: Scene3DProps) {
  return (
    <Canvas
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      camera={{ position: [0, 1.8, 8.2], fov: 42, near: 0.1, far: 120 }}
      dpr={[1, 1.5]}
      className="h-full w-full"
      frameloop={props.reducedMotion ? 'demand' : 'always'}
      resize={{ scroll: false, debounce: { scroll: 50, resize: 50 } }}
    >
      <InnerScene {...props} />
    </Canvas>
  );
}
