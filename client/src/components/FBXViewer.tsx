import { useRef, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Play, Pause, RotateCcw, Upload, Camera, Maximize2 } from "lucide-react";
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
  
  const [isLoading, setIsLoading] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentAnimation, setCurrentAnimation] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [mouseStart, setMouseStart] = useState({ x: 0, y: 0 });
  const [modelRotation, setModelRotation] = useState({ x: 0, y: 0 });

  // Available models with different dance styles
  const models = [
    {
      id: 1,
      name: "Hip-Hop Dancer",
      style: "Urban Street",
      specialty: "Breaking & Popping",
      color: "#6366f1",
      animations: ["idle", "dance1", "dance2", "freestyle"]
    },
    {
      id: 2,
      name: "Contemporary Dancer", 
      style: "Modern Ballet",
      specialty: "Fluid Movement",
      color: "#ec4899",
      animations: ["idle", "contemporary", "spin", "leap"]
    },
    {
      id: 3,
      name: "Breakdancer",
      style: "B-Boy/B-Girl",
      specialty: "Power Moves",
      color: "#10b981",
      animations: ["idle", "toprock", "freeze", "windmill"]
    }
  ];

  const currentModel = models.find(m => m.id === modelId) || models[0];

  // Initialize Three.js scene
  useEffect(() => {
    if (!mountRef.current) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1a1a2e);
    
    // Add gradient background
    const geometry = new THREE.PlaneGeometry(2, 2, 1, 1);
    const material = new THREE.ShaderMaterial({
      vertexShader: `
        void main() {
          gl_Position = vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec2 resolution;
        void main() {
          vec2 st = gl_Position.xy / gl_Position.w;
          vec3 color1 = vec3(0.4, 0.2, 0.8);
          vec3 color2 = vec3(0.1, 0.1, 0.4);
          float mixValue = (st.y + 1.0) * 0.5;
          gl_FragColor = vec4(mix(color1, color2, mixValue), 1.0);
        }
      `,
      uniforms: {
        resolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) }
      }
    });
    const backgroundMesh = new THREE.Mesh(geometry, material);
    backgroundMesh.renderOrder = -1;
    scene.add(backgroundMesh);

    // Camera setup
    const camera = new THREE.PerspectiveCamera(
      75,
      mountRef.current.clientWidth / mountRef.current.clientHeight,
      0.1,
      1000
    );
    camera.position.set(0, 1.5, 5);

    // Renderer setup
    const renderer = new THREE.WebGLRenderer({ 
      antialias: true,
      alpha: true,
      powerPreference: "high-performance"
    });
    renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mountRef.current.appendChild(renderer.domElement);

    // Lighting setup
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(5, 10, 5);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    scene.add(directionalLight);

    // Spot lights for dramatic effect
    const spotLight1 = new THREE.SpotLight(currentModel.color, 1, 100, 0.3, 0.5);
    spotLight1.position.set(-5, 8, 2);
    spotLight1.target.position.set(0, 0, 0);
    scene.add(spotLight1);
    scene.add(spotLight1.target);

    const spotLight2 = new THREE.SpotLight(0xff6b9d, 0.8, 100, 0.4, 0.5);
    spotLight2.position.set(5, 6, -2);
    spotLight2.target.position.set(0, 0, 0);
    scene.add(spotLight2);
    scene.add(spotLight2.target);

    // Add platform/stage
    const platformGeometry = new THREE.CylinderGeometry(3, 3, 0.1, 32);
    const platformMaterial = new THREE.MeshLambertMaterial({ 
      color: 0x333333,
      transparent: true,
      opacity: 0.7
    });
    const platform = new THREE.Mesh(platformGeometry, platformMaterial);
    platform.position.y = -0.05;
    platform.receiveShadow = true;
    scene.add(platform);

    // Create a procedural dancing figure since we can't load FBX without a file
    const dancerGroup = createProceduralDancer(currentModel.color);
    scene.add(dancerGroup);

    // Store references
    sceneRef.current = scene;
    rendererRef.current = renderer;
    cameraRef.current = camera;
    modelRef.current = dancerGroup;

    setIsLoading(false);

    // Render loop
    const animate = () => {
      animationRef.current = requestAnimationFrame(animate);
      
      if (mixerRef.current) {
        mixerRef.current.update(0.016);
      }

      // Auto-rotate if not dragging
      if (!isDragging && isPlaying && modelRef.current) {
        modelRef.current.rotation.y += 0.01;
      }

      // Apply manual rotation
      if (modelRef.current) {
        modelRef.current.rotation.x = modelRotation.x;
        modelRef.current.rotation.y += modelRotation.y * 0.01;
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

  // Create a procedural dancing figure
  const createProceduralDancer = (color: string) => {
    const group = new THREE.Group();
    
    // Body
    const bodyGeometry = new THREE.CapsuleGeometry(0.3, 1.2, 4, 8);
    const bodyMaterial = new THREE.MeshPhongMaterial({ 
      color: color,
      shininess: 100
    });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.position.y = 1;
    body.castShadow = true;
    group.add(body);

    // Head
    const headGeometry = new THREE.SphereGeometry(0.25, 16, 16);
    const headMaterial = new THREE.MeshPhongMaterial({ 
      color: 0xffdbac,
      shininess: 50
    });
    const head = new THREE.Mesh(headGeometry, headMaterial);
    head.position.y = 2;
    head.castShadow = true;
    group.add(head);

    // Arms
    const armGeometry = new THREE.CapsuleGeometry(0.1, 0.8, 4, 8);
    const armMaterial = new THREE.MeshPhongMaterial({ color: 0xffdbac });
    
    const leftArm = new THREE.Mesh(armGeometry, armMaterial);
    leftArm.position.set(-0.5, 1.2, 0);
    leftArm.castShadow = true;
    group.add(leftArm);
    
    const rightArm = new THREE.Mesh(armGeometry, armMaterial);
    rightArm.position.set(0.5, 1.2, 0);
    rightArm.castShadow = true;
    group.add(rightArm);

    // Legs
    const legGeometry = new THREE.CapsuleGeometry(0.15, 1, 4, 8);
    const legMaterial = new THREE.MeshPhongMaterial({ color: 0x333333 });
    
    const leftLeg = new THREE.Mesh(legGeometry, legMaterial);
    leftLeg.position.set(-0.2, 0.2, 0);
    leftLeg.castShadow = true;
    group.add(leftLeg);
    
    const rightLeg = new THREE.Mesh(legGeometry, legMaterial);
    rightLeg.position.set(0.2, 0.2, 0);
    rightLeg.castShadow = true;
    group.add(rightLeg);

    // Add shirt graphic if provided
    if (shirtGraphic) {
      const loader = new THREE.TextureLoader();
      loader.load(shirtGraphic, (texture) => {
        const shirtMaterial = new THREE.MeshPhongMaterial({ 
          map: texture,
          transparent: true
        });
        body.material = shirtMaterial;
      });
    }

    return group;
  };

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