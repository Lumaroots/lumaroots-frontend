"use client";

import { useRef, Suspense, useMemo, useState, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  Cloud,
  OrbitControls,
  Stars,
  Environment,
  Float,
  Sparkles,
} from "@react-three/drei";
import * as THREE from "three";
import { useTheme } from "../../hooks/useTheme";
import type { MotionValue } from "motion/react";

// Seeded random function for deterministic values
function seededRandom(seed: number): number {
  const x = Math.sin(seed * 9999) * 10000;
  return x - Math.floor(x);
}

// Pre-generate all random data at module level (outside React render)
const generateTreeData = () => {
  const trees: {
    position: [number, number, number];
    scale: number;
    rotation: number;
    type: "pine" | "oak" | "palm";
    trunkColor: string;
    foliageColor: string;
  }[] = [];

  for (let i = 0; i < 50; i++) {
    const angle = seededRandom(i) * Math.PI * 2;
    const radius = 8 + seededRandom(i + 100) * 35;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    const scale = 0.5 + seededRandom(i + 200) * 1.2;
    const rotation = seededRandom(i + 300) * Math.PI * 2;
    const typeRand = seededRandom(i + 400);
    const type = typeRand < 0.5 ? "pine" : typeRand < 0.8 ? "oak" : "palm";

    // Color variations
    const trunkHue = 0.05 + seededRandom(i + 500) * 0.05;
    const foliageHue = 0.25 + seededRandom(i + 600) * 0.15;
    const foliageSat = 0.6 + seededRandom(i + 700) * 0.3;
    const foliageLight = 0.3 + seededRandom(i + 800) * 0.2;

    trees.push({
      position: [x, 0, z] as [number, number, number],
      scale,
      rotation,
      type,
      trunkColor: `hsl(${trunkHue * 360}, 40%, 25%)`,
      foliageColor: `hsl(${foliageHue * 360}, ${foliageSat * 100}%, ${foliageLight * 100}%)`,
    });
  }

  return trees;
};

const generateGrassData = () => {
  const grass: {
    position: [number, number, number];
    scale: number;
    rotation: number;
  }[] = [];

  for (let i = 0; i < 200; i++) {
    const x = (seededRandom(i + 1000) - 0.5) * 60;
    const z = (seededRandom(i + 1100) - 0.5) * 60;
    const scale = 0.1 + seededRandom(i + 1200) * 0.15;
    const rotation = seededRandom(i + 1300) * Math.PI * 2;

    grass.push({
      position: [x, 0, z] as [number, number, number],
      scale,
      rotation,
    });
  }

  return grass;
};

const generateFlowerData = () => {
  const flowers: {
    position: [number, number, number];
    scale: number;
    color: string;
  }[] = [];

  const flowerColors = ["#ff6b9d", "#ffd93d", "#6bcbff", "#ff9f43", "#a29bfe"];

  for (let i = 0; i < 80; i++) {
    const x = (seededRandom(i + 2000) - 0.5) * 50;
    const z = (seededRandom(i + 2100) - 0.5) * 50;
    const scale = 0.05 + seededRandom(i + 2200) * 0.1;
    const colorIndex = Math.floor(seededRandom(i + 2300) * flowerColors.length);

    flowers.push({
      position: [x, 0.1, z] as [number, number, number],
      scale,
      color: flowerColors[colorIndex],
    });
  }

  return flowers;
};

const generateRockData = () => {
  const rocks: {
    position: [number, number, number];
    scale: [number, number, number];
    rotation: number;
  }[] = [];

  for (let i = 0; i < 30; i++) {
    const x = (seededRandom(i + 3000) - 0.5) * 55;
    const z = (seededRandom(i + 3100) - 0.5) * 55;
    const scaleX = 0.2 + seededRandom(i + 3200) * 0.5;
    const scaleY = 0.15 + seededRandom(i + 3300) * 0.3;
    const scaleZ = 0.2 + seededRandom(i + 3400) * 0.5;
    const rotation = seededRandom(i + 3500) * Math.PI * 2;

    rocks.push({
      position: [x, scaleY / 2, z] as [number, number, number],
      scale: [scaleX, scaleY, scaleZ] as [number, number, number],
      rotation,
    });
  }

  return rocks;
};

const generateMushroomData = () => {
  const mushrooms: {
    position: [number, number, number];
    scale: number;
    color: string;
  }[] = [];

  const mushroomColors = ["#e74c3c", "#f39c12", "#8e44ad", "#27ae60"];

  for (let i = 0; i < 40; i++) {
    const x = (seededRandom(i + 4000) - 0.5) * 45;
    const z = (seededRandom(i + 4100) - 0.5) * 45;
    const scale = 0.1 + seededRandom(i + 4200) * 0.15;
    const colorIndex = Math.floor(seededRandom(i + 4300) * mushroomColors.length);

    mushrooms.push({
      position: [x, 0, z] as [number, number, number],
      scale,
      color: mushroomColors[colorIndex],
    });
  }

  return mushrooms;
};

const generateButterflyData = () => {
  const butterflies: {
    position: [number, number, number];
    speed: number;
    phase: number;
    color: string;
  }[] = [];

  const butterflyColors = ["#ff6b9d", "#ffd93d", "#6bcbff", "#a29bfe", "#ff9f43"];

  for (let i = 0; i < 15; i++) {
    const x = (seededRandom(i + 5000) - 0.5) * 30;
    const y = 2 + seededRandom(i + 5100) * 4;
    const z = (seededRandom(i + 5200) - 0.5) * 30;
    const speed = 0.5 + seededRandom(i + 5300) * 1.5;
    const phase = seededRandom(i + 5400) * Math.PI * 2;
    const colorIndex = Math.floor(seededRandom(i + 5500) * butterflyColors.length);

    butterflies.push({
      position: [x, y, z] as [number, number, number],
      speed,
      phase,
      color: butterflyColors[colorIndex],
    });
  }

  return butterflies;
};

// Pre-generated data
const TREE_DATA = generateTreeData();
const GRASS_DATA = generateGrassData();
const FLOWER_DATA = generateFlowerData();
const ROCK_DATA = generateRockData();
const MUSHROOM_DATA = generateMushroomData();
const BUTTERFLY_DATA = generateButterflyData();

// Stylized Tree Component
function StylizedTree({
  position,
  scale,
  rotation,
  type,
  trunkColor,
  foliageColor,
}: {
  position: [number, number, number];
  scale: number;
  rotation: number;
  type: "pine" | "oak" | "palm";
  trunkColor: string;
  foliageColor: string;
}) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      // Gentle swaying animation
      groupRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.5 + rotation) * 0.02;
    }
  });

  const renderTree = () => {
    switch (type) {
      case "pine":
        return (
          <>
            {/* Trunk */}
            <mesh position={[0, 1.5 * scale, 0]} castShadow>
              <cylinderGeometry args={[0.15 * scale, 0.25 * scale, 3 * scale, 8]} />
              <meshStandardMaterial color={trunkColor} roughness={0.8} />
            </mesh>
            {/* Pine layers */}
            {[0, 1, 2].map((i) => (
              <mesh key={i} position={[0, (2.5 + i * 0.8) * scale, 0]} castShadow>
                <coneGeometry args={[(1.5 - i * 0.3) * scale, 1.2 * scale, 8]} />
                <meshStandardMaterial color={foliageColor} roughness={0.6} />
              </mesh>
            ))}
          </>
        );

      case "oak":
        return (
          <>
            {/* Trunk */}
            <mesh position={[0, 1 * scale, 0]} castShadow>
              <cylinderGeometry args={[0.2 * scale, 0.35 * scale, 2 * scale, 8]} />
              <meshStandardMaterial color={trunkColor} roughness={0.8} />
            </mesh>
            {/* Foliage sphere cluster */}
            <mesh position={[0, 2.8 * scale, 0]} castShadow>
              <sphereGeometry args={[1.5 * scale, 16, 16]} />
              <meshStandardMaterial color={foliageColor} roughness={0.5} />
            </mesh>
            <mesh position={[0.8 * scale, 2.4 * scale, 0.3 * scale]} castShadow>
              <sphereGeometry args={[0.8 * scale, 12, 12]} />
              <meshStandardMaterial color={foliageColor} roughness={0.5} />
            </mesh>
            <mesh position={[-0.7 * scale, 2.5 * scale, -0.4 * scale]} castShadow>
              <sphereGeometry args={[0.9 * scale, 12, 12]} />
              <meshStandardMaterial color={foliageColor} roughness={0.5} />
            </mesh>
          </>
        );

      case "palm":
        return (
          <>
            {/* Curved trunk */}
            <mesh position={[0, 2 * scale, 0]} castShadow>
              <cylinderGeometry args={[0.12 * scale, 0.2 * scale, 4 * scale, 8]} />
              <meshStandardMaterial color={trunkColor} roughness={0.9} />
            </mesh>
            {/* Palm fronds */}
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <mesh
                key={i}
                position={[
                  Math.cos((i * Math.PI) / 3) * 0.5 * scale,
                  4 * scale,
                  Math.sin((i * Math.PI) / 3) * 0.5 * scale,
                ]}
                rotation={[0.8, (i * Math.PI) / 3, 0]}
                castShadow
              >
                <boxGeometry args={[0.3 * scale, 0.05 * scale, 2 * scale]} />
                <meshStandardMaterial color={foliageColor} roughness={0.6} />
              </mesh>
            ))}
          </>
        );

      default:
        return null;
    }
  };

  return (
    <group ref={groupRef} position={position} rotation={[0, rotation, 0]}>
      {renderTree()}
    </group>
  );
}

// Grass blade component
function GrassBlade({
  position,
  scale,
  rotation,
}: {
  position: [number, number, number];
  scale: number;
  rotation: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 2 + rotation) * 0.1;
    }
  });

  return (
    <mesh ref={meshRef} position={position} rotation={[0, rotation, 0]} castShadow>
      <coneGeometry args={[scale * 0.3, scale * 3, 4]} />
      <meshStandardMaterial color="#4a7c23" roughness={0.8} />
    </mesh>
  );
}

// Flower component
function Flower({
  position,
  scale,
  color,
}: {
  position: [number, number, number];
  scale: number;
  color: string;
}) {
  return (
    <Float speed={2} rotationIntensity={0.2} floatIntensity={0.3}>
      <group position={position}>
        {/* Stem */}
        <mesh position={[0, scale * 2, 0]}>
          <cylinderGeometry args={[scale * 0.1, scale * 0.1, scale * 4, 6]} />
          <meshStandardMaterial color="#2d5a1d" roughness={0.8} />
        </mesh>
        {/* Flower head */}
        <mesh position={[0, scale * 4.5, 0]}>
          <sphereGeometry args={[scale * 1.5, 8, 8]} />
          <meshStandardMaterial color={color} roughness={0.4} emissive={color} emissiveIntensity={0.1} />
        </mesh>
      </group>
    </Float>
  );
}

// Rock component
function Rock({
  position,
  scale,
  rotation,
}: {
  position: [number, number, number];
  scale: [number, number, number];
  rotation: number;
}) {
  return (
    <mesh position={position} rotation={[0, rotation, 0]} castShadow receiveShadow>
      <dodecahedronGeometry args={[1]} />
      <meshStandardMaterial color="#5a5a5a" roughness={0.9} metalness={0.1} />
      <mesh scale={scale} />
    </mesh>
  );
}

// Mushroom component
function Mushroom({
  position,
  scale,
  color,
}: {
  position: [number, number, number];
  scale: number;
  color: string;
}) {
  return (
    <group position={position}>
      {/* Stem */}
      <mesh position={[0, scale * 1.5, 0]}>
        <cylinderGeometry args={[scale * 0.8, scale * 1, scale * 3, 8]} />
        <meshStandardMaterial color="#f5f5dc" roughness={0.7} />
      </mesh>
      {/* Cap */}
      <mesh position={[0, scale * 3.5, 0]}>
        <sphereGeometry args={[scale * 2, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color={color} roughness={0.5} />
      </mesh>
    </group>
  );
}

// Butterfly component
function Butterfly({
  position,
  speed,
  phase,
  color,
}: {
  position: [number, number, number];
  speed: number;
  phase: number;
  color: string;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const wingRef1 = useRef<THREE.Mesh>(null);
  const wingRef2 = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (groupRef.current) {
      const t = state.clock.elapsedTime * speed + phase;
      groupRef.current.position.x = position[0] + Math.sin(t) * 3;
      groupRef.current.position.y = position[1] + Math.sin(t * 2) * 0.5;
      groupRef.current.position.z = position[2] + Math.cos(t) * 3;
      groupRef.current.rotation.y = t;
    }
    if (wingRef1.current && wingRef2.current) {
      const wingAngle = Math.sin(state.clock.elapsedTime * 15) * 0.5;
      wingRef1.current.rotation.y = wingAngle;
      wingRef2.current.rotation.y = -wingAngle;
    }
  });

  return (
    <group ref={groupRef} position={position}>
      {/* Body */}
      <mesh>
        <capsuleGeometry args={[0.02, 0.1, 4, 8]} />
        <meshStandardMaterial color="#333" />
      </mesh>
      {/* Wings */}
      <mesh ref={wingRef1} position={[0.08, 0, 0]}>
        <circleGeometry args={[0.12, 16]} />
        <meshStandardMaterial
          color={color}
          side={THREE.DoubleSide}
          transparent
          opacity={0.8}
          emissive={color}
          emissiveIntensity={0.2}
        />
      </mesh>
      <mesh ref={wingRef2} position={[-0.08, 0, 0]}>
        <circleGeometry args={[0.12, 16]} />
        <meshStandardMaterial
          color={color}
          side={THREE.DoubleSide}
          transparent
          opacity={0.8}
          emissive={color}
          emissiveIntensity={0.2}
        />
      </mesh>
    </group>
  );
}

// Ground with gradient
function Ground({ isDark }: { isDark: boolean }) {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]} receiveShadow>
      <circleGeometry args={[50, 64]} />
      <meshStandardMaterial
        color={isDark ? "#1a3a1a" : "#22c55e"}
        roughness={0.8}
        metalness={0.1}
      />
    </mesh>
  );
}

// Water/pond
function Pond() {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      const material = meshRef.current.material as THREE.MeshStandardMaterial;
      material.opacity = 0.7 + Math.sin(state.clock.elapsedTime) * 0.1;
    }
  });

  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]} position={[10, 0.01, -5]}>
      <circleGeometry args={[4, 32]} />
      <meshStandardMaterial
        color="#4da6ff"
        transparent
        opacity={0.7}
        roughness={0.1}
        metalness={0.3}
      />
    </mesh>
  );
}

// Floating particles
function ForestParticles({ isDark }: { isDark: boolean }) {
  return (
    <Sparkles
      count={200}
      scale={40}
      size={isDark ? 3 : 2}
      speed={0.3}
      color={isDark ? "#ffd700" : "#90EE90"}
      opacity={isDark ? 0.8 : 0.5}
    />
  );
}

// Scroll-controlled rotation wrapper
function ScrollRotation({ children, scrollProgress }: { children: React.ReactNode; scrollProgress: number }) {
  const groupRef = useRef<THREE.Group>(null);
  
  useFrame(() => {
    if (groupRef.current) {
      // Rotate based on scroll progress - moderate rotation
      // Full rotation of about 70 degrees when fully scrolled
      const targetRotation = scrollProgress * Math.PI * 0.4;
      // Slight tilt only
      const targetTilt = scrollProgress * Math.PI * 0.05;
      
      // Smooth interpolation
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetRotation,
        0.08
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetTilt,
        0.08
      );
    }
  });
  
  return <group ref={groupRef}>{children}</group>;
}

// Main Scene
function ForestScene({ isDark, scrollProgress }: { isDark: boolean; scrollProgress: number }) {
  const trees = useMemo(() => TREE_DATA, []);
  const grass = useMemo(() => GRASS_DATA, []);
  const flowers = useMemo(() => FLOWER_DATA, []);
  const rocks = useMemo(() => ROCK_DATA, []);
  const mushrooms = useMemo(() => MUSHROOM_DATA, []);
  const butterflies = useMemo(() => BUTTERFLY_DATA, []);

  return (
    <>
      {/* Scene background color */}
      <color attach="background" args={[isDark ? '#111827' : '#87CEEB']} />
      
      {/* Lighting - brighter for light mode */}
      <ambientLight intensity={isDark ? 0.2 : 0.6} />
      <directionalLight
        position={[20, 30, 10]}
        intensity={isDark ? 0.5 : 1.5}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-far={100}
        shadow-camera-left={-30}
        shadow-camera-right={30}
        shadow-camera-top={30}
        shadow-camera-bottom={-30}
      />
      {isDark && (
        <pointLight position={[0, 10, 0]} intensity={0.5} color="#ffd700" />
      )}

      {/* Sky - only stars for dark mode, light mode uses background color */}
      {isDark && (
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
      )}

      {/* Clouds (day only) - reduced opacity */}
      {!isDark && (
        <>
          <Cloud position={[-20, 18, -15]} speed={0.2} opacity={0.15} />
          <Cloud position={[25, 20, 5]} speed={0.15} opacity={0.12} />
        </>
      )}

      {/* Environment - park preset for brighter greens in light mode */}
      <Environment preset={isDark ? "night" : "park"} />

      {/* Scroll-controlled rotation wrapper for all scene objects */}
      <ScrollRotation scrollProgress={scrollProgress}>
        {/* Ground */}
        <Ground isDark={isDark} />

        {/* Pond */}
        <Pond />

        {/* Trees */}
        {trees.map((tree, i) => (
          <StylizedTree key={`tree-${i}`} {...tree} />
        ))}

        {/* Grass */}
        {grass.map((g, i) => (
          <GrassBlade key={`grass-${i}`} {...g} />
        ))}

        {/* Flowers */}
        {flowers.map((f, i) => (
          <Flower key={`flower-${i}`} {...f} />
        ))}

        {/* Rocks */}
        {rocks.map((r, i) => (
          <Rock key={`rock-${i}`} {...r} />
        ))}

        {/* Mushrooms */}
        {mushrooms.map((m, i) => (
          <Mushroom key={`mushroom-${i}`} {...m} />
        ))}

        {/* Butterflies */}
        {butterflies.map((b, i) => (
          <Butterfly key={`butterfly-${i}`} {...b} />
        ))}

        {/* Floating particles */}
        <ForestParticles isDark={isDark} />
      </ScrollRotation>

      {/* Camera controls */}
      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate
        autoRotateSpeed={0.3}
        minPolarAngle={Math.PI / 4}
        maxPolarAngle={Math.PI / 2.5}
      />

      {/* Fog */}
      <fog attach="fog" args={[isDark ? "#0a1a0a" : "#c8e6c9", 20, 60]} />
    </>
  );
}

// Props interface
interface HeroForest3DProps {
  scrollProgress?: number | MotionValue<number>;
}

// Custom hook to get value from MotionValue or number
function useMotionValueState(value: number | MotionValue<number>): number {
  const [current, setCurrent] = useState(() => 
    typeof value === 'number' ? value : value.get()
  );
  
  useEffect(() => {
    if (typeof value !== 'number' && value?.on) {
      return value.on('change', setCurrent);
    }
  }, [value]);
  
  // For plain number, return it directly
  if (typeof value === 'number') {
    return value;
  }
  
  return current;
}

// Main component
export default function HeroForest3D({ scrollProgress = 0 }: HeroForest3DProps) {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const progress = useMotionValueState(scrollProgress);

  return (
    <div className="absolute inset-0 w-full h-full">
      <Canvas
        shadows
        camera={{ position: [0, 8, 25], fov: 50 }}
        gl={{ antialias: true }}
        dpr={[1, 2]}
      >
        <Suspense fallback={null}>
          <ForestScene isDark={isDark} scrollProgress={progress} />
        </Suspense>
      </Canvas>

      {/* Gradient overlay */}
      <div
        className={`absolute inset-0 pointer-events-none ${
          isDark
            ? "bg-linear-to-t from-gray-900/90 via-gray-900/30 to-transparent"
            : "bg-linear-to-t from-white/80 via-white/20 to-transparent"
        }`}
      />
    </div>
  );
}
