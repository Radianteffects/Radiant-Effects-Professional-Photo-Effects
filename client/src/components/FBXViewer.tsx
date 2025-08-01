import { useRef, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Play, Pause, RotateCcw, Camera, Maximize2, Sparkles, Zap } from "lucide-react";
import * as THREE from "three";

interface FBXViewerProps {
  modelId: number;
  shirtGraphic?: string;
  onModelChange?: (modelId: number) => void;
}

export default function FBXViewer({ modelId, shirtGraphic, onModelChange }: FBXViewerProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const modelRef = useRef<THREE.Group | null>(null);
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const animationRef = useRef<number | null>(null);
  const lightsRef = useRef<THREE.Group | null>(null);
  const effectsRef = useRef<THREE.Group | null>(null);
  
  const [isLoading, setIsLoading] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentAnimation, setCurrentAnimation] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [mouseStart, setMouseStart] = useState({ x: 0, y: 0 });
  const [modelRotation, setModelRotation] = useState({ x: 0, y: 0 });
  const [quality, setQuality] = useState<'standard' | 'premium' | 'ultra'>('ultra');

  // Premium models with enhanced specifications
  const models = [
    {
      id: 1,
      name: "Elite Hip-Hop Performer",
      style: "Professional Street",
      specialty: "Advanced Breaking & Popping",
      color: "#4f46e5",
      secondaryColor: "#7c3aed",
      animations: ["professional_idle", "signature_moves", "battle_stance", "victory_dance"],
      bodyType: "athletic",
      clothingStyle: "streetwear"
    },
    {
      id: 2,
      name: "Prima Ballerina", 
      style: "Classical Excellence",
      specialty: "Grace & Precision",
      color: "#ec4899",
      secondaryColor: "#f97316",
      animations: ["ballet_positions", "grand_jete", "pirouettes", "arabesque"],
      bodyType: "elegant",
      clothingStyle: "ballet"
    },
    {
      id: 3,
      name: "Champion Breakdancer",
      style: "World-Class B-Boy",
      specialty: "Power & Flow",
      color: "#059669",
      secondaryColor: "#0891b2",
      animations: ["power_moves", "freeze_combos", "windmill_flow", "battle_ready"],
      bodyType: "powerful",
      clothingStyle: "urban"
    }
  ];

  const currentModel = models.find(m => m.id === modelId) || models[0];

  // Create premium studio lighting setup
  const createStudioLighting = (scene: THREE.Scene) => {
    const lightGroup = new THREE.Group();
    
    // Key light - main illumination
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.2);
    keyLight.position.set(5, 8, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.camera.near = 0.1;
    keyLight.shadow.camera.far = 50;
    keyLight.shadow.camera.left = -10;
    keyLight.shadow.camera.right = 10;
    keyLight.shadow.camera.top = 10;
    keyLight.shadow.camera.bottom = -10;
    lightGroup.add(keyLight);
    
    // Fill light - shadow softening
    const fillLight = new THREE.DirectionalLight(0xffffff, 0.4);
    fillLight.position.set(-3, 4, 3);
    lightGroup.add(fillLight);
    
    // Rim light - edge definition
    const rimLight = new THREE.DirectionalLight(0x66d9ff, 0.6);
    rimLight.position.set(-5, 6, -5);
    lightGroup.add(rimLight);
    
    // Accent lights
    const accentLight1 = new THREE.PointLight(0xff6b6b, 0.8, 15);
    accentLight1.position.set(8, 3, 0);
    lightGroup.add(accentLight1);
    
    const accentLight2 = new THREE.PointLight(0x4ecdc4, 0.8, 15);
    accentLight2.position.set(-8, 3, 0);
    lightGroup.add(accentLight2);
    
    // Ambient light for overall illumination
    const ambientLight = new THREE.AmbientLight(0x404040, 0.3);
    lightGroup.add(ambientLight);
    
    scene.add(lightGroup);
    return lightGroup;
  };

  // Create professional dancing figure with enhanced geometry
  const createProfessionalDancer = (modelData: typeof currentModel) => {
    const group = new THREE.Group();
    
    // Enhanced materials with PBR
    const skinMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xfdbcb4,
      roughness: 0.8,
      metalness: 0.0,
      clearcoat: 0.1,
      transmission: 0.0
    });
    
    const clothingMaterial = new THREE.MeshPhysicalMaterial({
      color: modelData.color,
      roughness: 0.4,
      metalness: 0.1,
      clearcoat: 0.3,
      transmission: 0.0
    });
    
    const accentMaterial = new THREE.MeshPhysicalMaterial({
      color: modelData.secondaryColor,
      roughness: 0.2,
      metalness: 0.6,
      clearcoat: 0.8,
      transmission: 0.0
    });
    
    // Create detailed body parts
    // Head
    const headGeometry = new THREE.SphereGeometry(0.15, 16, 16);
    const head = new THREE.Mesh(headGeometry, skinMaterial);
    head.position.y = 1.75;
    head.castShadow = true;
    group.add(head);
    
    // Torso - more detailed
    const torsoGeometry = new THREE.CapsuleGeometry(0.25, 0.8, 8, 16);
    const torso = new THREE.Mesh(torsoGeometry, clothingMaterial);
    torso.position.y = 1.2;
    torso.castShadow = true;
    group.add(torso);
    
    // Arms
    const armGeometry = new THREE.CapsuleGeometry(0.08, 0.6, 6, 12);
    const leftArm = new THREE.Mesh(armGeometry, skinMaterial);
    leftArm.position.set(-0.4, 1.2, 0);
    leftArm.rotation.z = Math.PI * 0.15;
    leftArm.castShadow = true;
    group.add(leftArm);
    
    const rightArm = new THREE.Mesh(armGeometry, skinMaterial);
    rightArm.position.set(0.4, 1.2, 0);
    rightArm.rotation.z = -Math.PI * 0.15;
    rightArm.castShadow = true;
    group.add(rightArm);
    
    // Legs
    const legGeometry = new THREE.CapsuleGeometry(0.12, 0.8, 8, 12);
    const leftLeg = new THREE.Mesh(legGeometry, clothingMaterial);
    leftLeg.position.set(-0.15, 0.4, 0);
    leftLeg.castShadow = true;
    group.add(leftLeg);
    
    const rightLeg = new THREE.Mesh(legGeometry, clothingMaterial);
    rightLeg.position.set(0.15, 0.4, 0);
    rightLeg.castShadow = true;
    group.add(rightLeg);
    
    // Shoes/feet
    const shoeGeometry = new THREE.BoxGeometry(0.08, 0.06, 0.2);
    const shoeMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x2c2c2c,
      roughness: 0.3,
      metalness: 0.1
    });
    
    const leftShoe = new THREE.Mesh(shoeGeometry, shoeMaterial);
    leftShoe.position.set(-0.15, 0.03, 0.05);
    leftShoe.castShadow = true;
    group.add(leftShoe);
    
    const rightShoe = new THREE.Mesh(shoeGeometry, shoeMaterial);
    rightShoe.position.set(0.15, 0.03, 0.05);
    rightShoe.castShadow = true;
    group.add(rightShoe);
    
    // Add shirt graphic if provided
    if (shirtGraphic) {
      const textureLoader = new THREE.TextureLoader();
      textureLoader.load(
        shirtGraphic,
        (texture) => {
          // Fix upside down texture issue
          texture.flipY = false;
          
          const graphicMaterial = new THREE.MeshPhysicalMaterial({
            map: texture,
            transparent: true,
            opacity: 0.9
          });
          
          const graphicGeometry = new THREE.PlaneGeometry(0.3, 0.3);
          const graphic = new THREE.Mesh(graphicGeometry, graphicMaterial);
          graphic.position.set(0, 1.2, 0.26);
          group.add(graphic);
        },
        undefined,
        (error) => console.warn('Failed to load shirt graphic:', error)
      );
    }
    
    return group;
  };

  // Initialize premium Three.js scene
  useEffect(() => {
    if (!mountRef.current) return;

    const scene = new THREE.Scene();
    
    // Professional gradient background
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const context = canvas.getContext('2d')!;
    
    const gradient = context.createLinearGradient(0, 0, 0, 512);
    gradient.addColorStop(0, '#0f0f23');
    gradient.addColorStop(0.5, '#16213e');
    gradient.addColorStop(1, '#1a1a2e');
    
    context.fillStyle = gradient;
    context.fillRect(0, 0, 512, 512);
    
    const texture = new THREE.CanvasTexture(canvas);
    scene.background = texture;

    // Camera setup with professional settings
    const camera = new THREE.PerspectiveCamera(
      50, // More natural field of view
      mountRef.current.clientWidth / mountRef.current.clientHeight,
      0.1,
      1000
    );
    camera.position.set(0, 2, 4.5);
    camera.lookAt(0, 1, 0);

    // Professional renderer setup
    const renderer = new THREE.WebGLRenderer({ 
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
      stencil: false,
      depth: true
    });
    renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    mountRef.current.appendChild(renderer.domElement);

    // Professional studio lighting
    const lightGroup = createStudioLighting(scene);
    lightsRef.current = lightGroup;

    // Premium stage platform
    const platformGeometry = new THREE.CylinderGeometry(2.5, 2.5, 0.08, 64);
    const platformMaterial = new THREE.MeshPhysicalMaterial({ 
      color: 0x1a1a2a,
      roughness: 0.1,
      metalness: 0.8,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
      transparent: true,
      opacity: 0.9
    });
    const platform = new THREE.Mesh(platformGeometry, platformMaterial);
    platform.position.y = -0.04;
    platform.receiveShadow = true;
    scene.add(platform);

    // Add stage edge glow
    const edgeGeometry = new THREE.TorusGeometry(2.5, 0.02, 8, 32);
    const edgeMaterial = new THREE.MeshPhysicalMaterial({
      color: currentModel.color,
      emissive: currentModel.color,
      emissiveIntensity: 0.5,
      transparent: true,
      opacity: 0.8
    });
    const edgeGlow = new THREE.Mesh(edgeGeometry, edgeMaterial);
    edgeGlow.position.y = 0;
    scene.add(edgeGlow);

    // Create professional dancing figure
    const dancerGroup = createProfessionalDancer(currentModel);
    scene.add(dancerGroup);

    // Store references
    sceneRef.current = scene;
    rendererRef.current = renderer;
    cameraRef.current = camera;
    modelRef.current = dancerGroup;

    setIsLoading(false);

    // Professional animation loop with enhanced dance movements
    let time = 0;
    const animate = () => {
      animationRef.current = requestAnimationFrame(animate);
      time += 0.016;
      
      if (mixerRef.current) {
        mixerRef.current.update(0.016);
      }

      // Enhanced dance animation
      if (isPlaying && modelRef.current) {
        const children = modelRef.current.children;
        
        // Animate different body parts for realistic dance movement
        children.forEach((child, index) => {
          if (child instanceof THREE.Mesh) {
            switch(index) {
              case 0: // Head - subtle bob
                child.position.y = 1.75 + Math.sin(time * 2) * 0.02;
                break;
              case 1: // Torso - main rhythm
                child.rotation.z = Math.sin(time * 1.5) * 0.1;
                child.position.y = 1.2 + Math.sin(time * 3) * 0.03;
                break;
              case 2: // Left arm - freestyle movement
                child.rotation.x = Math.sin(time * 2.2) * 0.4;
                child.rotation.z = Math.PI * 0.15 + Math.cos(time * 1.8) * 0.3;
                break;
              case 3: // Right arm - counter movement
                child.rotation.x = Math.cos(time * 2.5) * 0.4;
                child.rotation.z = -Math.PI * 0.15 + Math.sin(time * 1.9) * 0.3;
                break;
              case 4: // Left leg - step pattern
                child.rotation.x = Math.sin(time * 3) * 0.2;
                break;
              case 5: // Right leg - alternate step
                child.rotation.x = Math.cos(time * 3) * 0.2;
                break;
            }
          }
        });

        // Auto-rotate if not dragging
        if (!isDragging) {
          modelRef.current.rotation.y += 0.008;
        }
      }

      // Apply manual rotation with smooth interpolation
      if (modelRef.current) {
        modelRef.current.rotation.x += (modelRotation.x - modelRef.current.rotation.x) * 0.1;
        if (isDragging) {
          modelRef.current.rotation.y += modelRotation.y * 0.01;
        }
      }

      // Animate lighting for dynamic effects
      if (lightsRef.current && isPlaying) {
        const lights = lightsRef.current.children;
        lights.forEach((light, index) => {
          if (light instanceof THREE.PointLight) {
            light.intensity = 0.8 + Math.sin(time * 2 + index) * 0.2;
          }
        });
      }

      renderer.render(scene, camera);
    };
    animate();

    // Handle resize
    const handleResize = () => {
      if (!mountRef.current || !camera || !renderer) return;
      
      const width = mountRef.current.clientWidth;
      const height = mountRef.current.clientHeight;
      
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      
      if (mixerRef.current) {
        mixerRef.current.stopAllAction();
      }
      
      renderer.dispose();
    };
  }, [modelId, isDragging, isPlaying, modelRotation]);



  // Mouse interaction handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setMouseStart({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    
    const deltaX = e.clientX - mouseStart.x;
    const deltaY = e.clientY - mouseStart.y;
    
    setModelRotation({
      x: deltaY * 0.01,
      y: deltaX * 0.01
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    setModelRotation({ x: 0, y: 0 });
  };

  const resetView = () => {
    setModelRotation({ x: 0, y: 0 });
    if (modelRef.current) {
      modelRef.current.rotation.set(0, 0, 0);
    }
    if (cameraRef.current) {
      cameraRef.current.position.set(0, 1.5, 5);
    }
  };

  const toggleAnimation = () => {
    setIsPlaying(!isPlaying);
  };

  const nextAnimation = () => {
    setCurrentAnimation((prev) => (prev + 1) % currentModel.animations.length);
  };

  return (
    <div className="w-full h-full bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 rounded-xl relative overflow-hidden border border-purple-500/20">
      {/* Loading indicator */}
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm z-10">
          <div className="text-white text-lg font-semibold">Loading 3D Model...</div>
        </div>
      )}

      {/* Control Panel */}
      <div className="absolute top-4 left-4 right-4 flex justify-between items-center z-10">
        <div className="flex items-center space-x-2">
          <Button
            size="sm"
            variant="outline"
            onClick={toggleAnimation}
            className="bg-black/30 border-white/20 text-white hover:bg-white/10 backdrop-blur-sm"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={nextAnimation}
            className="bg-black/30 border-white/20 text-white hover:bg-white/10 backdrop-blur-sm"
          >
            {currentModel.animations[currentAnimation]}
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={resetView}
            className="bg-black/30 border-white/20 text-white hover:bg-white/10 backdrop-blur-sm"
          >
            <RotateCcw className="w-4 h-4" />
          </Button>
        </div>
        <div className="text-xs text-white/80 bg-black/30 px-3 py-1 rounded-full backdrop-blur-sm">
          3D Model - Drag to Rotate
        </div>
      </div>

      {/* Three.js Mount Point */}
      <div 
        ref={mountRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      />

      {/* Model Info Panel */}
      <div className="absolute bottom-4 left-4 right-4 bg-black/40 backdrop-blur-sm rounded-lg p-4 border border-white/10">
        <div className="flex items-center justify-between mb-2">
          <div>
            <div className="text-white font-semibold text-sm">{currentModel.name}</div>
            <div className="text-white/70 text-xs">{currentModel.specialty}</div>
          </div>
          <div className="flex items-center space-x-1">
            <Camera className="w-3 h-3 text-white/60" />
            <span className="text-xs text-white/60">WebGL Powered</span>
          </div>
        </div>
        
        {/* Model Selector */}
        {onModelChange && (
          <div className="flex items-center justify-center space-x-2 pt-2 border-t border-white/10">
            {models.map((model) => (
              <Button
                key={model.id}
                size="sm"
                variant={modelId === model.id ? "default" : "outline"}
                onClick={() => onModelChange(model.id)}
                className={`px-3 py-1 text-xs ${
                  modelId === model.id 
                    ? "bg-purple-600 hover:bg-purple-700" 
                    : "bg-black/30 border-white/20 text-white hover:bg-white/10"
                }`}
              >
                {model.name.split(' ')[0]}
              </Button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}