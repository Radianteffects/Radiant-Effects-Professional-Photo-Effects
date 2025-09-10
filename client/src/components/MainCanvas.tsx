import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Undo, Redo, ExpandIcon, HelpCircle, Box, Move, PaintbrushVertical, Eraser, Users, Video, Sparkles } from "lucide-react";
import { useCanvas } from "@/hooks/use-canvas";
import { useTextCanvas } from "@/hooks/use-text-canvas";
import ModelSwapTool from "./ModelSwapTool";
import SocialAdTemplates from "./SocialAdTemplates";
import ModelPreviewScreen from "./ModelPreviewScreen";
import type { EffectData } from "@shared/schema";

interface MainCanvasProps {
  currentImage: string | null;
  activeEffects: EffectData[];
  textOverlays?: any[];
  onUpdateTextOverlay?: (id: string, updates: any) => void;
}

export default function MainCanvas({ 
  currentImage, 
  activeEffects,
  textOverlays = [],
  onUpdateTextOverlay
}: MainCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [zoomLevel, setZoomLevel] = useState(100);
  const [selectedTool, setSelectedTool] = useState('move');
  const [show3D, setShow3D] = useState(false);
  const [showModelSwap, setShowModelSwap] = useState(false);
  const [showSocialTemplates, setShowSocialTemplates] = useState(false);
  const [currentModelId, setCurrentModelId] = useState(1);
  const [undoStack, setUndoStack] = useState<ImageData[]>([]);
  const [redoStack, setRedoStack] = useState<ImageData[]>([]);
  
  // Canvas size controls
  const [canvasWidth, setCanvasWidth] = useState(400);
  const [canvasHeight, setCanvasHeight] = useState(300);
  const [showSizeControls, setShowSizeControls] = useState(false);
  
  // Canvas size presets
  const sizePresets = [
    { name: 'Small', width: 400, height: 300 },
    { name: 'Medium', width: 600, height: 450 },
    { name: 'Large', width: 800, height: 600 },
    { name: 'Square Small', width: 400, height: 400 },
    { name: 'Square Large', width: 600, height: 600 },
    { name: 'Portrait', width: 500, height: 700 },
    { name: 'Landscape', width: 800, height: 500 },
    { name: 'Social Media', width: 1080, height: 1080 },
  ];

  const { 
    drawImageWithEffects, 
    fitImageToCanvas, 
    saveCanvasState, 
    restoreCanvasState 
  } = useCanvas(canvasRef);
  
  const { renderTextOverlays, addTextInteractivity } = useTextCanvas();

  useEffect(() => {
    if (currentImage && canvasRef.current) {
      drawImageWithEffects(currentImage, activeEffects);
      
      // Render text overlays after image and effects
      setTimeout(() => {
        if (canvasRef.current && textOverlays.length > 0) {
          renderTextOverlays(canvasRef.current, textOverlays);
        }
      }, 100);
    }
  }, [currentImage, activeEffects, textOverlays, drawImageWithEffects, renderTextOverlays]);

  // Add text interactivity
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !onUpdateTextOverlay || textOverlays.length === 0) return;

    const cleanup = addTextInteractivity(canvas, textOverlays, onUpdateTextOverlay);
    return cleanup;
  }, [textOverlays, onUpdateTextOverlay, addTextInteractivity]);

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const currentState = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const previousState = undoStack[undoStack.length - 1];
    
    setRedoStack(prev => [...prev, currentState]);
    setUndoStack(prev => prev.slice(0, -1));
    
    ctx.putImageData(previousState, 0, 0);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const currentState = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const nextState = redoStack[redoStack.length - 1];
    
    setUndoStack(prev => [...prev, currentState]);
    setRedoStack(prev => prev.slice(0, -1));
    
    ctx.putImageData(nextState, 0, 0);
  };

  const handleFitToScreen = () => {
    if (currentImage && canvasRef.current) {
      fitImageToCanvas(currentImage);
      setZoomLevel(100);
    }
  };

  const handleCanvasSizeChange = (width: number, height: number) => {
    setCanvasWidth(width);
    setCanvasHeight(height);
    
    // Re-draw the current image with effects after size change
    setTimeout(() => {
      if (currentImage && canvasRef.current) {
        drawImageWithEffects(currentImage, activeEffects);
      }
    }, 100);
  };

  const handleToolSelect = (tool: string) => {
    setSelectedTool(tool);
    // Save current state when switching tools
    if (canvasRef.current) {
      const state = saveCanvasState();
      if (state) {
        setUndoStack(prev => [...prev, state]);
        setRedoStack([]);
      }
    }
  };

  return (
    <main className="flex-1 flex flex-col">
      {/* Canvas Size Controls - Top of Page */}
      {showSizeControls && (
        <div className="bg-dark-surface border-b border-dark-border p-4 z-50">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-medium text-white">Canvas Size Options</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowSizeControls(false)}
                className="text-xs text-gray-400 hover:text-white"
              >
                Close
              </Button>
            </div>
            
            <div className="flex flex-wrap items-center gap-4">
              {/* Size Presets */}
              <div className="flex flex-wrap gap-2">
                {sizePresets.map((preset) => (
                  <Button
                    key={preset.name}
                    variant="outline"
                    size="sm"
                    onClick={() => handleCanvasSizeChange(preset.width, preset.height)}
                    className={`text-xs ${
                      canvasWidth === preset.width && canvasHeight === preset.height
                        ? 'bg-radiant-primary text-white border-radiant-primary'
                        : 'text-gray-300 border-gray-600 hover:bg-gray-700'
                    }`}
                  >
                    {preset.name} ({preset.width}×{preset.height})
                  </Button>
                ))}
              </div>
              
              {/* Custom Size Inputs */}
              <div className="flex items-center space-x-2 border-l border-gray-600 pl-4">
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Width</label>
                  <input
                    type="number"
                    value={canvasWidth}
                    onChange={(e) => setCanvasWidth(parseInt(e.target.value) || 400)}
                    className="w-20 px-2 py-1 text-xs bg-dark-bg border border-gray-600 rounded text-white"
                    min={100}
                    max={2000}
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Height</label>
                  <input
                    type="number"
                    value={canvasHeight}
                    onChange={(e) => setCanvasHeight(parseInt(e.target.value) || 300)}
                    className="w-20 px-2 py-1 text-xs bg-dark-bg border border-gray-600 rounded text-white"
                    min={100}
                    max={2000}
                  />
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleCanvasSizeChange(canvasWidth, canvasHeight)}
                  className="mt-4 text-xs"
                >
                  Apply Custom
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Canvas Header */}
      <div className="bg-dark-surface border-b border-dark-border px-6 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleUndo}
            disabled={undoStack.length === 0}
            className="text-gray-200 hover:text-white"
          >
            <Undo className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleRedo}
            disabled={redoStack.length === 0}
            className="text-gray-200 hover:text-white"
          >
            <Redo className="h-4 w-4" />
          </Button>
          <span className="text-gray-200">|</span>
          <span className="text-sm text-gray-200">{zoomLevel}%</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleFitToScreen}
            className="text-gray-200 hover:text-white"
          >
            <ExpandIcon className="h-4 w-4" />
          </Button>
          <span className="text-gray-200">|</span>
          <span className="text-xs text-gray-200">{canvasWidth}×{canvasHeight}</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowSizeControls(!showSizeControls)}
            className={`text-gray-200 hover:text-white ${
              showSizeControls ? 'bg-gray-700' : ''
            }`}
          >
            <Box className="h-4 w-4" />
          </Button>
        </div>
        
        <div className="flex items-center space-x-2">
          {/* POD Tools */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowModelSwap(true)}
            className="border-radiant-primary/30 text-radiant-primary hover:bg-radiant-primary/10"
          >
            <Users className="mr-1 h-4 w-4" />
            Models
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowSocialTemplates(true)}
            className="border-radiant-secondary/30 text-radiant-secondary hover:bg-radiant-secondary/10"
          >
            <Video className="mr-1 h-4 w-4" />
            Social Ads
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setShow3D(!show3D)}
            className={show3D ? "bg-radiant-primary text-white" : ""}
          >
            <Box className="mr-1 h-4 w-4" />
            3D View
          </Button>
        </div>
      </div>

      {/* Canvas Area */}
      <div className="flex-1 flex">
        <div className="flex-1 bg-gray-900 flex items-center justify-center p-8 relative">
          {currentImage ? (
            <div className="relative max-w-4xl max-h-full">
              <canvas
                ref={canvasRef}
                className="rounded-lg shadow-2xl bg-white"
                width={canvasWidth}
                height={canvasHeight}
              />
              
              {/* Canvas Tools */}
              <div className="absolute top-4 left-4 bg-dark-surface bg-opacity-90 rounded-lg p-2 space-y-2">
                <Button
                  size="sm"
                  onClick={() => handleToolSelect('move')}
                  className={`w-10 h-10 p-0 ${
                    selectedTool === 'move' 
                      ? 'bg-radiant-primary text-white' 
                      : 'bg-dark-border text-white hover:bg-gray-600'
                  }`}
                >
                  <Move className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  onClick={() => handleToolSelect('brush')}
                  className={`w-10 h-10 p-0 ${
                    selectedTool === 'brush' 
                      ? 'bg-radiant-primary text-white' 
                      : 'bg-dark-border text-white hover:bg-gray-600'
                  }`}
                >
                  <PaintbrushVertical className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  onClick={() => handleToolSelect('eraser')}
                  className={`w-10 h-10 p-0 ${
                    selectedTool === 'eraser' 
                      ? 'bg-radiant-primary text-white' 
                      : 'bg-dark-border text-white hover:bg-gray-600'
                  }`}
                >
                  <Eraser className="h-4 w-4" />
                </Button>
              </div>

              {/* Effect Animation Overlay */}
              <div className="absolute inset-0 pointer-events-none effect-overlay">
                {activeEffects.map((effect) => (
                  <div key={effect.id}>
                    {effect.type === 'particle' && (
                      <>
                        <div 
                          className="absolute w-2 h-2 bg-yellow-400 rounded-full sparkle-animation"
                          style={{ 
                            top: '10%', 
                            right: '15%',
                            opacity: effect.properties.opacity / 100,
                            animationDelay: '0s'
                          }}
                        />
                        <div 
                          className="absolute w-1 h-1 bg-yellow-300 rounded-full sparkle-animation"
                          style={{ 
                            top: '20%', 
                            right: '25%',
                            opacity: effect.properties.opacity / 100,
                            animationDelay: '0.5s'
                          }}
                        />
                        <div 
                          className="absolute w-1.5 h-1.5 bg-yellow-500 rounded-full sparkle-animation"
                          style={{ 
                            top: '15%', 
                            right: '35%',
                            opacity: effect.properties.opacity / 100,
                            animationDelay: '1s'
                          }}
                        />
                      </>
                    )}
                    {effect.type === 'glow' && (
                      <div 
                        className="absolute inset-0 rounded-lg"
                        style={{
                          background: `radial-gradient(circle, ${effect.properties.color || '#b3e5fc'}33 0%, transparent 70%)`,
                          opacity: effect.properties.opacity / 100,
                        }}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center text-gray-200">
              <div className="w-32 h-32 mx-auto mb-6 border-2 border-dashed border-gray-600 rounded-lg flex items-center justify-center">
                <PaintbrushVertical className="h-16 w-16" />
              </div>
              <h3 className="text-xl font-semibold mb-2">No Image Selected</h3>
              <p className="text-sm">Upload an image or choose a sample photo to get started</p>
            </div>
          )}
        </div>
      </div>

      {/* POD Tool Modals */}
      <ModelSwapTool
        isOpen={showModelSwap}
        onClose={() => setShowModelSwap(false)}
        onModelSelect={(modelId) => setCurrentModelId(modelId)}
        currentModelId={currentModelId}
      />

      <SocialAdTemplates
        isOpen={showSocialTemplates}
        onClose={() => setShowSocialTemplates(false)}
        onTemplateSelect={(template) => {
          console.log('Selected social ad template:', template);
          // TODO: Implement template application logic
        }}
      />

      <ModelPreviewScreen
        modelId={currentModelId}
        shirtGraphic={currentImage || undefined}
        onClose={() => setShow3D(false)}
        isVisible={show3D}
      />
    </main>
  );
}
