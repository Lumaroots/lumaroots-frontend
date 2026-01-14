import { Canvas } from '@react-three/fiber';
import { OrbitControls, Sky, Environment, Sparkles, Cloud } from '@react-three/drei';
import { Suspense, useEffect, useRef } from 'react';
import { TreeIcon, GameIcon } from '@/components/ui/Icons';

interface Tree {
  id: string;
  speciesName: string;
  isMantleTree: boolean;
  growthStage: number;
  plantedAt: string;
  lastWateredAt: string;
  waterCount: number;
  realTreeLocation?: string;
  nftTokenId?: number;
}

interface ForestScene3DProps {
  trees: Tree[];
  onTreeClick?: (tree: Tree) => void;
}

// Rock data for terrain decoration (positioned on terrain)
const ROCK_DATA = [
  { pos: [-8, -8], size: 0.5, color: '#8B8680' },
  { pos: [10, -12], size: 0.6, color: '#A0A0A0' },
  { pos: [-12, 10], size: 0.45, color: '#696969' },
  { pos: [15, 8], size: 0.55, color: '#808080' },
  { pos: [-18, -5], size: 0.4, color: '#909090' },
  { pos: [18, -8], size: 0.5, color: '#787878' },
].map(rock => {
  const x = rock.pos[0];
  const z = rock.pos[1];
  // Calculate height based on terrain
  const wave1 = Math.sin(x * 0.08) * 0.8;
  const wave2 = Math.cos(z * 0.06) * 0.6;
  const wave3 = Math.sin((x + z) * 0.05) * 0.4;
  const noise = (Math.sin(x * 0.3) * Math.cos(z * 0.3)) * 0.2;
  const height = wave1 + wave2 + wave3 + noise + rock.size * 0.3;
  
  return {
    pos: [x, height, z] as [number, number, number],
    size: rock.size,
    color: rock.color
  };
});

// Enhanced 3D Tree Component with better graphics
function Tree3D({ 
  position, 
  scale = 1, 
  color = '#22c55e',
  onClick 
}: { 
  position: [number, number, number]; 
  scale?: number;
  color?: string;
  onClick?: () => void;
}) {
  const trunkColor = '#8B4513';
  const foliageColor = color;
  
  return (
    <group position={position} onClick={onClick}>
      {/* Shadow blob underneath */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <circleGeometry args={[scale * 0.8, 16]} />
        <meshBasicMaterial color="#000000" opacity={0.3} transparent />
      </mesh>
      
      {/* Tree trunk with texture-like appearance */}
      <mesh position={[0, scale * 0.5, 0]} castShadow>
        <cylinderGeometry args={[scale * 0.15, scale * 0.2, scale * 1, 8]} />
        <meshStandardMaterial 
          color={trunkColor}
          roughness={0.8}
          metalness={0.1}
        />
      </mesh>
      
      {/* Bottom foliage layer */}
      <mesh position={[0, scale * 1.3, 0]} castShadow>
        <coneGeometry args={[scale * 0.9, scale * 1.2, 8]} />
        <meshStandardMaterial 
          color={foliageColor}
          roughness={0.6}
          metalness={0}
          emissive={foliageColor}
          emissiveIntensity={0.1}
        />
      </mesh>
      
      {/* Middle foliage layer */}
      <mesh position={[0, scale * 2, 0]} castShadow>
        <coneGeometry args={[scale * 0.7, scale * 1, 8]} />
        <meshStandardMaterial 
          color={foliageColor}
          roughness={0.6}
          metalness={0}
          emissive={foliageColor}
          emissiveIntensity={0.1}
        />
      </mesh>
      
      {/* Top foliage layer */}
      <mesh position={[0, scale * 2.6, 0]} castShadow>
        <coneGeometry args={[scale * 0.5, scale * 0.8, 8]} />
        <meshStandardMaterial 
          color={foliageColor}
          roughness={0.6}
          metalness={0}
          emissive={foliageColor}
          emissiveIntensity={0.2}
        />
      </mesh>
      
      {/* Sparkles around Mantle Tree */}
      {color === '#a855f7' && (
        <Sparkles
          count={20}
          scale={scale * 2}
          size={2}
          speed={0.3}
          color="#a855f7"
        />
      )}
    </group>
  );
}

// Terrain component with hills and contours
function Terrain() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const meshRef = useRef<any>(null);
  
  useEffect(() => {
    if (meshRef.current) {
      const geometry = meshRef.current.geometry;
      const positions = geometry.attributes.position;
      
      // Create hills and valleys
      for (let i = 0; i < positions.count; i++) {
        const x = positions.getX(i);
        const y = positions.getY(i);
        
        // Gentle rolling hills like in the image
        const wave1 = Math.sin(x * 0.08) * 0.8;
        const wave2 = Math.cos(y * 0.06) * 0.6;
        const wave3 = Math.sin((x + y) * 0.05) * 0.4;
        
        // Subtle noise for natural look
        const noise = (Math.sin(x * 0.3) * Math.cos(y * 0.3)) * 0.2;
        
        const height = wave1 + wave2 + wave3 + noise;
        positions.setZ(i, height);
      }
      
      positions.needsUpdate = true;
      geometry.computeVertexNormals();
    }
  }, []);
  
  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
      <planeGeometry args={[200, 200, 120, 120]} />
      <meshStandardMaterial 
        color="#7cb342"
        roughness={0.85}
        metalness={0}
        flatShading={false}
      />
    </mesh>
  );
}

// Enhanced Ground with terrain contours and hills
function Ground() {
  return (
    <>
      {/* Barren hill terrain */}
      <Terrain />
      
      {/* Darker overlay for forest shadow area */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
        <planeGeometry args={[25, 25]} />
        <meshBasicMaterial 
          color="#2d5016"
          transparent
          opacity={0.3}
        />
      </mesh>
    </>
  );
}

// Decorative rocks scattered on barren terrain
function Rocks() {
  return (
    <>
      {ROCK_DATA.map((rock, i) => (
        <mesh 
          key={i} 
          position={rock.pos as [number, number, number]} 
          castShadow
          receiveShadow
        >
          <dodecahedronGeometry args={[rock.size]} />
          <meshStandardMaterial 
            color={rock.color}
            roughness={0.95}
            metalness={0.05}
          />
        </mesh>
      ))}
    </>
  );
}

// Clouds component for atmosphere
function Clouds() {
  return (
    <>
      <Cloud position={[-15, 18, -15]} speed={0.08} opacity={0.2} scale={2} color="#ffffff" />
      <Cloud position={[15, 20, -10]} speed={0.1} opacity={0.18} scale={2.5} color="#ffffff" />
      <Cloud position={[0, 22, 15]} speed={0.06} opacity={0.15} scale={2} color="#ffffff" />
    </>
  );
}

// Fence decoration
function Fence() {
  const fencePosts = [];
  const radius = 18;
  const posts = 16;
  
  for (let i = 0; i < posts; i++) {
    const angle = (i / posts) * Math.PI * 2;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    fencePosts.push([x, 0.5, z] as [number, number, number]);
  }
  
  return (
    <>
      {fencePosts.map((pos, i) => (
        <mesh key={i} position={pos} castShadow>
          <cylinderGeometry args={[0.1, 0.1, 1, 6]} />
          <meshStandardMaterial color="#8B4513" roughness={0.9} />
        </mesh>
      ))}
    </>
  );
}

// Main 3D Scene
export function ForestScene3D({ trees, onTreeClick }: ForestScene3DProps) {
  // Calculate tree positions in a nice organized grid
  // Calculate tree positions on top of hills
  const getTreePosition = (index: number): [number, number, number] => {
    const cols = 4;
    const spacing = 4;
    const x = (index % cols) * spacing - (cols * spacing) / 2 + spacing / 2;
    const z = Math.floor(index / cols) * spacing - spacing * 1.5;
    
    // Calculate height based on terrain formula
    const wave1 = Math.sin(x * 0.08) * 0.8;
    const wave2 = Math.cos(z * 0.06) * 0.6;
    const wave3 = Math.sin((x + z) * 0.05) * 0.4;
    const noise = (Math.sin(x * 0.3) * Math.cos(z * 0.3)) * 0.2;
    const height = wave1 + wave2 + wave3 + noise;
    
    return [x, height, z];
  };

  // Get tree scale based on growth stage
  const getTreeScale = (stage: number) => {
    return [0.6, 0.9, 1.3, 1.7, 2.2][stage] || 1;
  };

  // Get tree color based on type
  const getTreeColor = (tree: Tree) => {
    if (tree.isMantleTree) {
      return '#a855f7'; // Purple for Mantle Tree
    }
    return '#22c55e'; // Green for Real Trees
  };

  return (
    <div className="relative w-full h-[400px] md:h-[500px] lg:h-[600px] overflow-hidden bg-linear-to-b from-[#FFD97D] to-[#FFE5B4]">
      <Canvas
        camera={{ 
          position: [20, 20, 20],
          fov: 50,
          near: 0.1,
          far: 1000
        }}
        shadows
        gl={{ 
          antialias: true,
          alpha: false,
          powerPreference: 'high-performance'
        }}
      >
        <Suspense fallback={null}>
          {/* Sky fog for natural atmosphere */}
          <fog attach="fog" args={['#87CEEB', 30, 80]} />
          
          {/* Enhanced Lighting - natural daylight */}
          <ambientLight intensity={0.65} />
          <directionalLight
            position={[15, 25, 15]}
            intensity={1.2}
            castShadow
            shadow-mapSize-width={2048}
            shadow-mapSize-height={2048}
            shadow-camera-far={50}
            shadow-camera-left={-25}
            shadow-camera-right={25}
            shadow-camera-top={25}
            shadow-camera-bottom={-25}
          />
          <hemisphereLight
            intensity={0.5}
            color="#87CEEB"
            groundColor="#7cb342"
          />
          
          {/* Natural sky */}
          <Sky
            distance={450000}
            sunPosition={[15, 25, 15]}
            inclination={0.5}
            azimuth={0.25}
          />
          
          {/* Realistic Environment */}
          <Environment preset="sunset" />
          
          {/* Animated Clouds */}
          <Clouds />
          
          {/* Ground with grid */}
          <Ground />
          
          {/* Decorative elements */}
          <Rocks />
          <Fence />
          
          {/* Trees */}
          {trees.map((tree, index) => (
            <Tree3D
              key={tree.id}
              position={getTreePosition(index)}
              scale={getTreeScale(tree.growthStage)}
              color={getTreeColor(tree)}
              onClick={() => onTreeClick?.(tree)}
            />
          ))}
          
          {/* Ambient particles for atmosphere */}
          <Sparkles
            count={50}
            scale={30}
            size={1}
            speed={0.1}
            color="#ffffff"
            opacity={0.3}
          />
          
          {/* Camera Controls - Isometric locked */}
          <OrbitControls
            enablePan={true}
            enableZoom={true}
            enableRotate={true}
            minDistance={18}
            maxDistance={40}
            maxPolarAngle={Math.PI / 2.2}
            target={[0, 0, 0]}
          />
        </Suspense>
      </Canvas>
      
      {/* Enhanced Instructions Overlay */}
      <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end">
        <div className="bg-black/60 text-white px-4 py-2 rounded-lg text-sm backdrop-blur-md border border-white/20">
          <div className="font-semibold mb-1 flex items-center gap-1"><GameIcon size={16} /> Controls</div>
          <div className="text-xs space-y-0.5">
            <div>• Drag to rotate</div>
            <div>• Scroll to zoom</div>
            <div>• Click tree for details</div>
          </div>
        </div>
        
        <div className="bg-primary/90 text-primary-foreground px-4 py-2 rounded-lg text-sm font-semibold backdrop-blur-md shadow-lg flex items-center gap-2">
          <TreeIcon size={18} /> {trees.length} Trees in Forest
        </div>
      </div>
    </div>
  );
}
