import { useRef, useEffect, useState } from "react";
import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import { OrbitControls, Text } from "@react-three/drei";
import * as THREE from "three";

interface ThreeDViewerProps {
  modelId: number;
  shirtGraphic?: string;
}

// Simple dancing model component
function DancingModel({ modelId, shirtGraphic }: ThreeDViewerProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [time, setTime] = useState(0);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    setTime(t);
    
    if (meshRef.current) {
      // Simple dancing animation
      meshRef.current.rotation.y = Math.sin(t) * 0.3;
      meshRef.current.position.y = Math.sin(t * 2) * 0.2;
      meshRef.current.rotation.z = Math.sin(t * 1.5) * 0.1;
    }
  });

  // Different colors for different models
  const modelColors = {
    1: '#6366f1', // Blue
    2: '#8b5cf6', // Purple  
    3: '#10b981', // Green
  };

  const modelColor = modelColors[modelId as keyof typeof modelColors] || modelColors[1];

  return (
    <group ref={meshRef}>
      {/* Head */}
      <mesh position={[0, 1.5, 0]}>
        <sphereGeometry args={[0.3, 16, 16]} />
        <meshStandardMaterial color={modelColor} />
      </mesh>
      
      {/* Body */}
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[0.8, 1.2, 0.4]} />
        <meshStandardMaterial color={modelColor} />
        {shirtGraphic && (
          <meshStandardMaterial 
            map={useLoader(THREE.TextureLoader, shirtGraphic)} 
          />
        )}
      </mesh>
      
      {/* Arms */}
      <mesh position={[-0.6, 0.8, 0]} rotation={[0, 0, Math.sin(time * 2) * 0.5]}>
        <boxGeometry args={[0.2, 0.8, 0.2]} />
        <meshStandardMaterial color={modelColor} />
      </mesh>
      <mesh position={[0.6, 0.8, 0]} rotation={[0, 0, -Math.sin(time * 2) * 0.5]}>
        <boxGeometry args={[0.2, 0.8, 0.2]} />
        <meshStandardMaterial color={modelColor} />
      </mesh>
      
      {/* Legs */}
      <mesh position={[-0.2, -0.8, 0]} rotation={[Math.sin(time * 3) * 0.3, 0, 0]}>
        <boxGeometry args={[0.2, 1.0, 0.2]} />
        <meshStandardMaterial color={modelColor} />
      </mesh>
      <mesh position={[0.2, -0.8, 0]} rotation={[-Math.sin(time * 3) * 0.3, 0, 0]}>
        <boxGeometry args={[0.2, 1.0, 0.2]} />
        <meshStandardMaterial color={modelColor} />
      </mesh>
      
      {/* Model label */}
      <Text
        position={[0, -2, 0]}
        fontSize={0.3}
        color="white"
        anchorX="center"
        anchorY="middle"
      >
        Dancing Model {modelId}
      </Text>
    </group>
  );
}

export default function ThreeDViewer({ modelId, shirtGraphic }: ThreeDViewerProps) {
  return (
    <Canvas
      camera={{ position: [0, 0, 5], fov: 50 }}
      style={{ background: 'linear-gradient(135deg, #1f2937, #374151)' }}
    >
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 5, 5]} intensity={1} />
      
      <DancingModel modelId={modelId} shirtGraphic={shirtGraphic} />
      
      <OrbitControls
        enablePan={false}
        enableZoom={true}
        enableRotate={true}
        minDistance={3}
        maxDistance={8}
      />
    </Canvas>
  );
}
