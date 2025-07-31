import { useRef, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { X, Maximize2, Download, RotateCcw, Play, Pause } from "lucide-react";
import * as THREE from "three";

interface ModelPreviewScreenProps {
  modelId: number;
  shirtGraphic?: string;
  onClose: () => void;
  isVisible: boolean;
}

export default function ModelPreviewScreen({ 
  modelId, 
  shirtGraphic, 
  onClose, 
  isVisible 
}: ModelPreviewScreenProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const modelRef = useRef<THREE.Group | null>(null);
  const animationRef = useRef<number | null>(null);
  const lightsRef = useRef<THREE.Group | null>(null);
  
  const [isLoading, setIsLoading] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [mouseStart, setMouseStart] = useState({ x: 0, y: 0 });
  const [modelRotation, setModelRotation] = useState({ x: 0, y: 0 });

  // Premium models with clean specifications
  const models = [
    {
      id: 1,
      name: "Elite Hip-Hop Performer",
      color: "#4f46e5",
      secondaryColor: "#7c3aed",
      bodyType: "athletic"
    },
    {
      id: 2,
      name: "Prima Ballerina", 
      color: "#ec4899",
      secondaryColor: "#f97316",
      bodyType: "elegant"
    },
    {
      id: 3,
      name: "Champion Breakdancer",
      color: "#059669",
      secondaryColor: "#0891b2",
      bodyType: "powerful"
    }
  ];

  const currentModel = models.find(m => m.id === modelId) || models[0];

  // Create cinematic lighting setup
  const createCinematicLighting = (scene: THREE.Scene) => {
    const lightGroup = new THREE.Group();
    
    // Main key light
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.5);
    keyLight.position.set(6, 10, 8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 4096;
    keyLight.shadow.mapSize.height = 4096;
    keyLight.shadow.camera.near = 0.1;
    keyLight.shadow.camera.far = 100;
    keyLight.shadow.camera.left = -20;
    keyLight.shadow.camera.right = 20;
    keyLight.shadow.camera.top = 20;
    keyLight.shadow.camera.bottom = -20;
    keyLight.shadow.radius = 8;
    lightGroup.add(keyLight);
    
    // Soft fill light
    const fillLight = new THREE.DirectionalLight(0xffffff, 0.3);
    fillLight.position.set(-4, 6, 4);
    lightGroup.add(fillLight);
    
    // Dramatic rim light
    const rimLight = new THREE.DirectionalLight(0x66d9ff, 0.8);
    rimLight.position.set(-8, 8, -8);
    lightGroup.add(rimLight);
    
    // Accent spot lights
    const spotLight1 = new THREE.SpotLight(currentModel.color, 1.2, 30, 0.2, 0.3);
    spotLight1.position.set(10, 12, 5);
    spotLight1.target.position.set(0, 1, 0);
    lightGroup.add(spotLight1);
    lightGroup.add(spotLight1.target);
    
    const spotLight2 = new THREE.SpotLight(currentModel.secondaryColor, 1.0, 25, 0.3, 0.4);
    spotLight2.position.set(-10, 8, 0);
    spotLight2.target.position.set(0, 1, 0);
    lightGroup.add(spotLight2);
    lightGroup.add(spotLight2.target);
    
    // Subtle ambient
    const ambientLight = new THREE.AmbientLight(0x404040, 0.15);
    lightGroup.add(ambientLight);
    
    scene.add(lightGroup);
    return lightGroup;
  };

  // Create ultra-detailed dancer model
  const createUltraDetailedDancer = (modelData: typeof currentModel) => {
    const group = new THREE.Group();
    
    // Ultra-realistic materials
    const skinMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xfdbcb4,
      roughness: 0.7,
      metalness: 0.0,
      clearcoat: 0.2,
      clearcoatRoughness: 0.3,
      transmission: 0.0,
      ior: 1.4
    });
    
    const clothingMaterial = new THREE.MeshPhysicalMaterial({
      color: modelData.color,
      roughness: 0.3,
      metalness: 0.05,
      clearcoat: 0.4,
      clearcoatRoughness: 0.2,
      transmission: 0.0
    });
    
    const accentMaterial = new THREE.MeshPhysicalMaterial({
      color: modelData.secondaryColor,
      roughness: 0.1,
      metalness: 0.7,
      clearcoat: 0.9,
      clearcoatRoughness: 0.05,
      transmission: 0.0
    });
    
    // Enhanced body geometry
    // Head with more detail
    const headGeometry = new THREE.SphereGeometry(0.16, 32, 32);
    const head = new THREE.Mesh(headGeometry, skinMaterial);
    head.position.y = 1.78;
    head.castShadow = true;
    head.receiveShadow = true;
    group.add(head);
    
    // Detailed torso
    const torsoGeometry = new THREE.CapsuleGeometry(0.28, 0.85, 16, 32);
    const torso = new THREE.Mesh(torsoGeometry, clothingMaterial);
    torso.position.y = 1.25;
    torso.castShadow = true;
    torso.receiveShadow = true;
    group.add(torso);
    
    // Refined arms
    const armGeometry = new THREE.CapsuleGeometry(0.09, 0.65, 12, 24);
    const leftArm = new THREE.Mesh(armGeometry, skinMaterial);
    leftArm.position.set(-0.42, 1.25, 0);
    leftArm.rotation.z = Math.PI * 0.12;
    leftArm.castShadow = true;
    leftArm.receiveShadow = true;
    group.add(leftArm);
    
    const rightArm = new THREE.Mesh(armGeometry, skinMaterial);
    rightArm.position.set(0.42, 1.25, 0);
    rightArm.rotation.z = -Math.PI * 0.12;
    rightArm.castShadow = true;
    rightArm.receiveShadow = true;
    group.add(rightArm);
    
    // Athletic legs
    const legGeometry = new THREE.CapsuleGeometry(0.14, 0.85, 16, 24);
    const leftLeg = new THREE.Mesh(legGeometry, clothingMaterial);
    leftLeg.position.set(-0.16, 0.42, 0);
    leftLeg.castShadow = true;
    leftLeg.receiveShadow = true;
    group.add(leftLeg);
    
    const rightLeg = new THREE.Mesh(legGeometry, clothingMaterial);
    rightLeg.position.set(0.16, 0.42, 0);
    rightLeg.castShadow = true;
    rightLeg.receiveShadow = true;
    group.add(rightLeg);
    
    // Premium footwear
    const shoeGeometry = new THREE.BoxGeometry(0.1, 0.08, 0.25);
    const shoeMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x1a1a1a,
      roughness: 0.2,
      metalness: 0.3,
      clearcoat: 0.5
    });
    
    const leftShoe = new THREE.Mesh(shoeGeometry, shoeMaterial);
    leftShoe.position.set(-0.16, 0.04, 0.06);
    leftShoe.castShadow = true;
    leftShoe.receiveShadow = true;
    group.add(leftShoe);
    
    const rightShoe = new THREE.Mesh(shoeGeometry, shoeMaterial);
    rightShoe.position.set(0.16, 0.04, 0.06);
    rightShoe.castShadow = true;
    rightShoe.receiveShadow = true;
    group.add(rightShoe);
    
    // High-quality shirt graphic mapping
    if (shirtGraphic) {
      const textureLoader = new THREE.TextureLoader();
      textureLoader.load(
        shirtGraphic,
        (texture) => {
          texture.flipY = false;
          const graphicMaterial = new THREE.MeshPhysicalMaterial({
            map: texture,
            transparent: true,
            opacity: 0.95,
            roughness: 0.4,
            metalness: 0.0,
            clearcoat: 0.2
          });
          
          const graphicGeometry = new THREE.PlaneGeometry(0.35, 0.35);
          const graphic = new THREE.Mesh(graphicGeometry, graphicMaterial);
          graphic.position.set(0, 1.25, 0.29);
          graphic.castShadow = true;
          group.add(graphic);
        }
      );
    }
    
    return group;
  };

  // Initialize ultra-premium scene
  useEffect(() => {
    if (!mountRef.current || !isVisible) return;

    const scene = new THREE.Scene();
    
    // Ultra-smooth gradient background
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const context = canvas.getContext('2d')!;
    
    const gradient = context.createRadialGradient(512, 400, 0, 512, 400, 800);
    gradient.addColorStop(0, '#1a1a2e');
    gradient.addColorStop(0.4, '#16213e');
    gradient.addColorStop(0.8, '#0f0f23');
    gradient.addColorStop(1, '#000000');
    
    context.fillStyle = gradient;
    context.fillRect(0, 0, 1024, 1024);
    
    const texture = new THREE.CanvasTexture(canvas);
    scene.background = texture;

    // Ultra-wide camera for cinematic feel
    const camera = new THREE.PerspectiveCamera(
      45,
      mountRef.current.clientWidth / mountRef.current.clientHeight,
      0.1,
      1000
    );
    camera.position.set(0, 2.2, 5.5);
    camera.lookAt(0, 1.2, 0);

    // Ultra-high quality renderer
    const renderer = new THREE.WebGLRenderer({ 
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
      stencil: false,
      depth: true,
      logarithmicDepthBuffer: true
    });
    renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.4;
    mountRef.current.appendChild(renderer.domElement);

    // Cinematic lighting
    const lightGroup = createCinematicLighting(scene);
    lightsRef.current = lightGroup;

    // Ultra-premium stage
    const stageGeometry = new THREE.CylinderGeometry(3.5, 3.5, 0.06, 128);
    const stageMaterial = new THREE.MeshPhysicalMaterial({ 
      color: 0x0a0a1a,
      roughness: 0.05,
      metalness: 0.9,
      clearcoat: 1.0,
      clearcoatRoughness: 0.0,
      reflectivity: 1.0,
      transparent: true,
      opacity: 0.95
    });
    const stage = new THREE.Mesh(stageGeometry, stageMaterial);
    stage.position.y = -0.03;
    stage.receiveShadow = true;
    scene.add(stage);

    // Glowing stage rim
    const rimGeometry = new THREE.TorusGeometry(3.5, 0.03, 16, 64);
    const rimMaterial = new THREE.MeshPhysicalMaterial({
      color: currentModel.color,
      emissive: currentModel.color,
      emissiveIntensity: 0.8,
      transparent: true,
      opacity: 0.9
    });
    const rim = new THREE.Mesh(rimGeometry, rimMaterial);
    rim.position.y = 0.03;
    scene.add(rim);

    // Create ultra-detailed dancer
    const dancerGroup = createUltraDetailedDancer(currentModel);
    scene.add(dancerGroup);

    // Store references
    sceneRef.current = scene;
    rendererRef.current = renderer;
    cameraRef.current = camera;
    modelRef.current = dancerGroup;

    setIsLoading(false);

    // Ultra-smooth animation loop
    let time = 0;
    const animate = () => {
      animationRef.current = requestAnimationFrame(animate);
      time += 0.012; // Slower, more elegant timing
      
      // Elegant dance animation
      if (isPlaying && modelRef.current) {
        const children = modelRef.current.children;
        
        children.forEach((child, index) => {
          if (child instanceof THREE.Mesh) {
            switch(index) {
              case 0: // Head - gentle movement
                child.position.y = 1.78 + Math.sin(time * 1.8) * 0.015;
                child.rotation.y = Math.sin(time * 0.8) * 0.05;
                break;
              case 1: // Torso - core movement
                child.rotation.z = Math.sin(time * 1.2) * 0.08;
                child.position.y = 1.25 + Math.sin(time * 2.4) * 0.025;
                break;
              case 2: // Left arm - graceful flow
                child.rotation.x = Math.sin(time * 1.8) * 0.35;
                child.rotation.z = Math.PI * 0.12 + Math.cos(time * 1.4) * 0.25;
                break;
              case 3: // Right arm - counter flow
                child.rotation.x = Math.cos(time * 2.0) * 0.35;
                child.rotation.z = -Math.PI * 0.12 + Math.sin(time * 1.6) * 0.25;
                break;
              case 4: // Left leg - subtle stepping
                child.rotation.x = Math.sin(time * 2.2) * 0.15;
                break;
              case 5: // Right leg - alternate stepping
                child.rotation.x = Math.cos(time * 2.2) * 0.15;
                break;
            }
          }
        });

        // Gentle auto-rotation
        if (!isDragging) {
          modelRef.current.rotation.y += 0.005;
        }
      }

      // Smooth manual rotation
      if (modelRef.current && isDragging) {
        modelRef.current.rotation.x += (modelRotation.x - modelRef.current.rotation.x) * 0.15;
        modelRef.current.rotation.y += modelRotation.y * 0.008;
      }

      // Dynamic lighting animation
      if (lightsRef.current && isPlaying) {
        const lights = lightsRef.current.children;
        lights.forEach((light, index) => {
          if (light instanceof THREE.SpotLight) {
            light.intensity = (index === 3 ? 1.2 : 1.0) + Math.sin(time * 1.5 + index) * 0.15;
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
      
      renderer.dispose();
    };
  }, [modelId, isDragging, isPlaying, modelRotation, isVisible]);

  // Interaction handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setMouseStart({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    
    const deltaX = e.clientX - mouseStart.x;
    const deltaY = e.clientY - mouseStart.y;
    
    setModelRotation({
      x: deltaY * 0.008,
      y: deltaX * 0.008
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
      cameraRef.current.position.set(0, 2.2, 5.5);
      cameraRef.current.lookAt(0, 1.2, 0);
    }
  };

  const togglePlayback = () => {
    setIsPlaying(!isPlaying);
  };

  const captureScreenshot = () => {
    if (rendererRef.current) {
      const link = document.createElement('a');
      link.download = `${currentModel.name.replace(/\s+/g, '_')}_preview.png`;
      link.href = rendererRef.current.domElement.toDataURL();
      link.click();
    }
  };

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-sm">
      {/* Clean Header */}
      <div className="absolute top-0 left-0 right-0 z-20 p-6">
        <div className="flex items-center justify-between">
          <div className="text-white">
            <h1 className="text-2xl font-bold">{currentModel.name}</h1>
            <p className="text-white/70 text-sm">3D Model Preview</p>
          </div>
          
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={togglePlayback}
              className="text-white hover:bg-white/10"
            >
              {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={resetView}
              className="text-white hover:bg-white/10"
            >
              <RotateCcw className="w-5 h-5" />
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={captureScreenshot}
              className="text-white hover:bg-white/10"
            >
              <Download className="w-5 h-5" />
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="text-white hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Loading Overlay */}
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center z-30">
          <div className="bg-black/60 backdrop-blur-sm rounded-xl px-8 py-6">
            <div className="text-white text-xl font-semibold mb-2">Loading Ultra Model...</div>
            <div className="w-64 h-1 bg-white/20 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full animate-pulse"></div>
            </div>
          </div>
        </div>
      )}

      {/* 3D Viewer */}
      <div 
        ref={mountRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      />

      {/* Minimal Bottom Info */}
      <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 z-20">
        <div className="bg-black/40 backdrop-blur-sm rounded-full px-6 py-3 border border-white/10">
          <p className="text-white/80 text-sm text-center">
            Drag to rotate • {shirtGraphic ? 'Custom graphics applied' : 'Ready for shirt graphics'}
          </p>
        </div>
      </div>
    </div>
  );
}