import { useRef, useEffect, useState } from "react";

interface ThreeDViewerProps {
  modelId: number;
  shirtGraphic?: string;
}

export default function ThreeDViewer({ modelId, shirtGraphic }: ThreeDViewerProps) {
  const [rotation, setRotation] = useState(0);
  const [bounce, setBounce] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setRotation((prev) => prev + 1);
      setBounce((prev) => Math.sin(prev + 0.1) * 10);
    }, 50);

    return () => clearInterval(interval);
  }, []);

  // Different colors for different models
  const modelColors = {
    1: 'from-blue-400 to-blue-600',
    2: 'from-purple-400 to-purple-600',  
    3: 'from-green-400 to-green-600',
  };

  const modelColor = modelColors[modelId as keyof typeof modelColors] || modelColors[1];

  const modelNames = {
    1: 'Urban Dancer',
    2: 'Hip-Hop Star',
    3: 'Break Dancer'
  };

  const modelName = modelNames[modelId as keyof typeof modelNames] || modelNames[1];

  return (
    <div className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900 rounded-lg flex flex-col items-center justify-center relative overflow-hidden">
      {/* Animated background effects */}
      <div className="absolute inset-0 opacity-20">
        <div 
          className="absolute top-1/4 left-1/4 w-8 h-8 bg-yellow-300 rounded-full animate-pulse"
          style={{ animationDelay: '0s' }}
        />
        <div 
          className="absolute top-3/4 right-1/4 w-6 h-6 bg-pink-300 rounded-full animate-pulse"
          style={{ animationDelay: '1s' }}
        />
        <div 
          className="absolute bottom-1/4 left-1/3 w-4 h-4 bg-blue-300 rounded-full animate-pulse"
          style={{ animationDelay: '2s' }}
        />
      </div>

      {/* 3D Model Mockup */}
      <div 
        className="relative transition-transform duration-100"
        style={{ 
          transform: `rotateY(${rotation}deg) translateY(${bounce}px)`,
          transformStyle: 'preserve-3d'
        }}
      >
        {/* Head */}
        <div className={`w-8 h-8 bg-gradient-to-br ${modelColor} rounded-full mx-auto mb-1 shadow-lg`} />
        
        {/* Body with optional shirt graphic */}
        <div className={`w-12 h-16 bg-gradient-to-br ${modelColor} rounded-lg mx-auto relative shadow-lg mb-1`}>
          {shirtGraphic && (
            <div 
              className="absolute inset-1 rounded-md bg-cover bg-center opacity-80"
              style={{ backgroundImage: `url(${shirtGraphic})` }}
            />
          )}
          {/* Shirt details */}
          <div className="absolute top-2 left-1/2 transform -translate-x-1/2 w-6 h-1 bg-white/20 rounded" />
          <div className="absolute top-4 left-1/2 transform -translate-x-1/2 w-4 h-4 bg-white/10 rounded-full" />
        </div>
        
        {/* Arms */}
        <div className="flex justify-between items-center relative -mt-12 px-1">
          <div 
            className={`w-3 h-12 bg-gradient-to-br ${modelColor} rounded-full shadow-md transition-transform duration-200`}
            style={{ 
              transform: `rotate(${Math.sin(rotation * 0.1) * 20}deg)`,
              transformOrigin: 'top center'
            }}
          />
          <div 
            className={`w-3 h-12 bg-gradient-to-br ${modelColor} rounded-full shadow-md transition-transform duration-200`}
            style={{ 
              transform: `rotate(${Math.sin(rotation * 0.1 + Math.PI) * 20}deg)`,
              transformOrigin: 'top center'
            }}
          />
        </div>
        
        {/* Legs */}
        <div className="flex justify-center space-x-1 -mt-1">
          <div 
            className={`w-3 h-14 bg-gradient-to-br ${modelColor} rounded-full shadow-md transition-transform duration-200`}
            style={{ 
              transform: `rotate(${Math.sin(rotation * 0.15) * 15}deg)`,
              transformOrigin: 'top center'
            }}
          />
          <div 
            className={`w-3 h-14 bg-gradient-to-br ${modelColor} rounded-full shadow-md transition-transform duration-200`}
            style={{ 
              transform: `rotate(${Math.sin(rotation * 0.15 + Math.PI) * 15}deg)`,
              transformOrigin: 'top center'
            }}
          />
        </div>
      </div>

      {/* Model Info */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-center">
        <h4 className="text-white text-sm font-semibold mb-1">{modelName}</h4>
        <p className="text-gray-300 text-xs">
          {shirtGraphic ? '🎨 Custom Graphic Applied' : '👕 Ready for Graphics'}
        </p>
      </div>

      {/* Interactive Controls */}
      <div className="absolute top-2 right-2 flex space-x-1">
        <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" title="3D Active" />
        <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" title="Animation On" />
      </div>

      {/* Shine effect */}
      <div 
        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
        style={{
          animation: 'shine 3s infinite',
          transform: `translateX(${(rotation % 100) - 50}%)`
        }}
      />

      <style jsx>{`
        @keyframes shine {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
      `}</style>
    </div>
  );
}
