import { useRef, useEffect, useState } from "react";
import { RotateCcw, Play, Pause, SkipForward, Camera, Maximize2, Wifi, WifiOff, HardDrive } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ThreeDViewerProps {
  modelId: number;
  shirtGraphic?: string;
  onModelChange?: (modelId: number) => void;
}

export default function ThreeDViewer({ modelId, shirtGraphic, onModelChange }: ThreeDViewerProps) {
  const [rotation, setRotation] = useState(0);
  const [animationPhase, setAnimationPhase] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentPose, setCurrentPose] = useState(0);
  const [viewAngle, setViewAngle] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const intervalRef = useRef<NodeJS.Timeout>();
  const containerRef = useRef<HTMLDivElement>(null);

  const poses = [
    { name: 'Hip-Hop', bounce: 15, armAngle: 45, legSpread: 20 },
    { name: 'Break Dance', bounce: 25, armAngle: 90, legSpread: 40 },
    { name: 'Freestyle', bounce: 10, armAngle: 30, legSpread: 15 },
    { name: 'Jumping', bounce: 35, armAngle: 120, legSpread: 50 },
    { name: 'Moonwalk', bounce: 8, armAngle: 20, legSpread: 10 }
  ];

  const currentPoseData = poses[currentPose];

  useEffect(() => {
    if (isPlaying) {
      intervalRef.current = setInterval(() => {
        setRotation((prev) => prev + 2);
        setAnimationPhase((prev) => prev + 0.15);
      }, 60);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isPlaying]);

  // Enhanced model configurations
  const modelConfigs = {
    1: { 
      name: 'Street Dancer', 
      skinTone: 'from-amber-200 to-amber-300',
      hairColor: 'from-gray-800 to-black',
      style: 'urban',
      specialty: 'Hip-Hop & Breakdancing'
    },
    2: { 
      name: 'Pop Star', 
      skinTone: 'from-rose-200 to-rose-300',
      hairColor: 'from-yellow-600 to-yellow-400',
      style: 'pop',
      specialty: 'Commercial & Jazz'
    },
    3: { 
      name: 'Contemporary Artist', 
      skinTone: 'from-stone-200 to-stone-300',
      hairColor: 'from-red-800 to-red-600',
      style: 'artistic',
      specialty: 'Modern & Contemporary'
    }
  };

  const config = modelConfigs[modelId as keyof typeof modelConfigs] || modelConfigs[1];

  const bounceOffset = Math.sin(animationPhase) * currentPoseData.bounce;
  const armMovement = Math.sin(animationPhase * 1.5) * currentPoseData.armAngle;
  const legMovement = Math.sin(animationPhase * 0.8) * currentPoseData.legSpread;

  const resetView = () => {
    setRotation(0);
    setViewAngle(0);
    setAnimationPhase(0);
  };

  const nextPose = () => {
    setCurrentPose((prev) => (prev + 1) % poses.length);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
    setIsPlaying(false); // Pause animation while dragging
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const deltaX = e.clientX - dragStart.x;
    setViewAngle(deltaX * 0.5); // Adjust sensitivity
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    setIsPlaying(true); // Resume animation
  };

  return (
    <div 
      ref={containerRef}
      className="w-full h-full bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 rounded-xl flex flex-col relative overflow-hidden border border-purple-500/20 cursor-grab active:cursor-grabbing select-none"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      {/* Dynamic background effects */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-purple-500/10 to-transparent animate-pulse" />
        {[...Array(12)].map((_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 bg-white rounded-full animate-pulse"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${i * 0.5}s`,
              animationDuration: `${2 + Math.random() * 2}s`
            }}
          />
        ))}
      </div>

      {/* Control Panel */}
      <div className="absolute top-3 left-3 right-3 flex justify-between items-center z-10">
        <div className="flex items-center space-x-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setIsPlaying(!isPlaying)}
            className="bg-black/30 border-white/20 text-white hover:bg-white/10"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={nextPose}
            className="bg-black/30 border-white/20 text-white hover:bg-white/10"
          >
            <SkipForward className="w-4 h-4" />
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={resetView}
            className="bg-black/30 border-white/20 text-white hover:bg-white/10"
          >
            <RotateCcw className="w-4 h-4" />
          </Button>
        </div>
        <div className="text-xs text-white/80 bg-black/30 px-2 py-1 rounded">
          {currentPoseData.name}
        </div>
      </div>

      {/* Enhanced 3D Model */}
      <div className="flex-1 flex items-center justify-center">
        <div 
          className="relative transition-all duration-200 scale-150"
          style={{ 
            transform: `rotateY(${rotation + viewAngle}deg) translateY(${bounceOffset}px) perspective(500px)`,
            transformStyle: 'preserve-3d'
          }}
        >
          {/* Shadow */}
          <div 
            className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 w-16 h-4 bg-black/20 rounded-full blur-sm"
            style={{ transform: `translateY(${-bounceOffset * 0.3}px) scaleX(${1 + bounceOffset * 0.01})` }}
          />

          {/* Hair */}
          <div className={`w-10 h-6 bg-gradient-to-br ${config.hairColor} rounded-t-full mx-auto -mb-2 shadow-lg`} 
               style={{ transform: `rotateX(${armMovement * 0.1}deg)` }} />
          
          {/* Head with face details */}
          <div className={`w-9 h-9 bg-gradient-to-br ${config.skinTone} rounded-full mx-auto mb-1 shadow-lg relative border border-white/10`}>
            {/* Eyes */}
            <div className="absolute top-3 left-2 w-1 h-1 bg-gray-800 rounded-full" />
            <div className="absolute top-3 right-2 w-1 h-1 bg-gray-800 rounded-full" />
            {/* Smile */}
            <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 w-3 h-1 border-b border-gray-700 rounded-full" />
          </div>

          {/* Neck */}
          <div className={`w-3 h-2 bg-gradient-to-br ${config.skinTone} mx-auto shadow-sm`} />
          
          {/* Arms */}
          <div className="absolute top-8 flex w-20 justify-between" style={{ left: '-16px' }}>
            <div 
              className={`w-3 h-12 bg-gradient-to-br ${config.skinTone} rounded-full shadow-md origin-top`}
              style={{ transform: `rotateZ(${-armMovement - 20}deg)` }}
            />
            <div 
              className={`w-3 h-12 bg-gradient-to-br ${config.skinTone} rounded-full shadow-md origin-top`}
              style={{ transform: `rotateZ(${armMovement + 20}deg)` }}
            />
          </div>

          {/* Body with enhanced shirt graphic */}
          <div className={`w-14 h-18 bg-gradient-to-br ${config.skinTone} rounded-lg mx-auto relative shadow-xl border border-white/10`}>
            {shirtGraphic ? (
              <div 
                className="absolute inset-1 rounded-md shadow-inner"
                style={{ 
                  backgroundImage: `url(${shirtGraphic})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat',
                  filter: 'contrast(1.1) saturate(1.2)'
                }}
              />
            ) : (
              <div className="absolute inset-1 bg-gradient-to-br from-gray-600 to-gray-800 rounded-md shadow-inner">
                <div className="absolute inset-2 border border-white/20 rounded-sm" />
              </div>
            )}
          </div>

          {/* Legs */}
          <div className="flex justify-center space-x-1 mt-1">
            <div 
              className={`w-4 h-16 bg-gradient-to-br from-blue-800 to-blue-900 rounded-lg shadow-lg origin-top`}
              style={{ transform: `rotateZ(${-legMovement * 0.5}deg)` }}
            />
            <div 
              className={`w-4 h-16 bg-gradient-to-br from-blue-800 to-blue-900 rounded-lg shadow-lg origin-top`}
              style={{ transform: `rotateZ(${legMovement * 0.5}deg)` }}
            />
          </div>

          {/* Feet */}
          <div className="flex justify-center space-x-2 mt-1">
            <div className="w-5 h-3 bg-gradient-to-br from-gray-800 to-black rounded-full shadow-md" />
            <div className="w-5 h-3 bg-gradient-to-br from-gray-800 to-black rounded-full shadow-md" />
          </div>
        </div>
      </div>

      {/* Model Info Panel */}
      <div className="absolute bottom-3 left-3 right-3 bg-black/40 backdrop-blur-sm rounded-lg p-3 border border-white/10">
        <div className="text-white font-semibold text-sm">{config.name}</div>
        <div className="text-white/70 text-xs">{config.specialty}</div>
        <div className="flex items-center justify-between mt-2">
          <div className="text-xs text-white/60">Style: {config.style}</div>
          <div className="flex items-center space-x-1">
            <Camera className="w-3 h-3 text-white/60" />
            <span className="text-xs text-white/60">360° View</span>
          </div>
        </div>
        
        {/* Model Selector */}
        {onModelChange && (
          <div className="flex items-center justify-center space-x-2 mt-3 pt-2 border-t border-white/10">
            {[1, 2, 3].map((id) => (
              <Button
                key={id}
                size="sm"
                variant={modelId === id ? "default" : "outline"}
                onClick={() => onModelChange(id)}
                className={`w-8 h-8 p-0 ${
                  modelId === id 
                    ? "bg-purple-600 hover:bg-purple-700" 
                    : "bg-black/30 border-white/20 text-white hover:bg-white/10"
                }`}
              >
                {id}
              </Button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
