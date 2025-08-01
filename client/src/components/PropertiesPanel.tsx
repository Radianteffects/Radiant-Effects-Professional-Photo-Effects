import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Bolt, SlidersHorizontal, Download, Share, X, Box, Shirt, Upload, Maximize2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import AIToolsPanel from './AIToolsPanel';
import ThreeDViewer from './ThreeDViewer';
import FBXViewer from './FBXViewer';
import ModelPreviewScreen from './ModelPreviewScreen';
import type { EffectData, ExportSettings } from "@shared/schema";

interface PropertiesPanelProps {
  activeEffects: EffectData[];
  onEffectUpdate: (effectId: string, properties: Partial<EffectData['properties']>) => void;
  onEffectRemove: (effectId: string) => void;
  onEffectAdd: (effect: EffectData) => void;
  currentImage: string | null;
  onExport: () => void;
  exportLoading: boolean;
  onImageProcessed?: (processedImageUrl: string) => void;
}

export default function PropertiesPanel({
  activeEffects,
  onEffectUpdate,
  onEffectRemove,
  onEffectAdd,
  currentImage,
  onExport,
  exportLoading,
  onImageProcessed,
}: PropertiesPanelProps) {
  const [exportFormat, setExportFormat] = useState<'jpg' | 'png' | 'webp'>('jpg');
  const [exportQuality, setExportQuality] = useState(90);
  const [exportSize, setExportSize] = useState('original');
  const [selectedModel, setSelectedModel] = useState(1);
  const [shirtGraphic, setShirtGraphic] = useState<string | null>(null);
  const [show3DViewer, setShow3DViewer] = useState(false);
  const [viewerType, setViewerType] = useState<'css' | 'fbx'>('fbx');
  const [showFullPreview, setShowFullPreview] = useState(false);

  const currentEffect = activeEffects[activeEffects.length - 1];
  const { toast } = useToast();

  const handleIntensityChange = (effectId: string, value: number[]) => {
    onEffectUpdate(effectId, { intensity: value[0] });
  };

  const handleQuickDownload = () => {
    if (!currentImage) {
      toast({
        title: "No Image Selected",
        description: "Please select or upload an image first.",
        variant: "destructive",
      });
      return;
    }

    // Get the canvas from MainCanvas component
    const canvas = document.querySelector('canvas') as HTMLCanvasElement;
    if (!canvas) {
      toast({
        title: "Canvas Not Found",
        description: "Please wait for the image to load completely.",
        variant: "destructive",
      });
      return;
    }

    try {
      // Convert canvas to blob and download
      canvas.toBlob((blob) => {
        if (!blob) {
          toast({
            title: "Download Failed",
            description: "Unable to generate image data.",
            variant: "destructive",
          });
          return;
        }

        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `radiant-effects-${Date.now()}.${exportFormat}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        toast({
          title: "Download Complete",
          description: "Your edited image has been downloaded successfully!",
        });
      }, `image/${exportFormat}`, exportFormat === 'jpg' ? exportQuality / 100 : undefined);
    } catch (error) {
      toast({
        title: "Download Failed",
        description: "An error occurred while downloading the image.",
        variant: "destructive",
      });
    }
  };

  const handleOpacityChange = (effectId: string, value: number[]) => {
    onEffectUpdate(effectId, { opacity: value[0] });
  };

  const handleSizeChange = (effectId: string, value: number[]) => {
    onEffectUpdate(effectId, { size: value[0] });
  };

  const handleSpeedChange = (effectId: string, value: number[]) => {
    onEffectUpdate(effectId, { speed: value[0] });
  };

  const handleColorChange = (effectId: string, color: string) => {
    onEffectUpdate(effectId, { sparkleColor: color });
  };

  const handleCustomPropertyChange = (effectId: string, property: string, value: number[]) => {
    onEffectUpdate(effectId, { [property]: value[0] });
  };

  const toggle3DViewer = () => {
    setShow3DViewer(!show3DViewer);
  };

  const handleShirtGraphicUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setShirtGraphic(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleQuickEffectApply = (effectId: string) => {
    // Create effect data based on quick effect type
    const quickEffectMap: Record<string, any> = {
      'auto-enhance': {
        id: `auto-enhance-${Date.now()}`,
        type: 'enhancement-filter',
        name: 'Auto Enhance',
        properties: {
          intensity: 75,
          opacity: 90,
          brightness: 110,
          contrast: 115,
          saturation: 105,
          sharpness: 108
        }
      },
      'vintage': {
        id: `vintage-${Date.now()}`,
        type: 'vintage-filter',
        name: 'Vintage',
        properties: {
          intensity: 80,
          opacity: 85,
          warmth: 75,
          vignetting: 40,
          filmGrain: 35,
          fadeAmount: 50
        }
      },
      'glamour': {
        id: `glamour-${Date.now()}`,
        type: 'glamour-filter',
        name: 'Glamour',
        properties: {
          intensity: 85,
          opacity: 90,
          skinSmoothing: 65,
          brightness: 108,
          glow: 40,
          warmth: 70
        }
      },
      'dreamy': {
        id: `dreamy-${Date.now()}`,
        type: 'dreamy-filter',
        name: 'Dreamy',
        properties: {
          intensity: 70,
          opacity: 85,
          blur: 8,
          brightness: 105,
          softness: 80,
          pastelTones: 60
        }
      },
      'pop-art': {
        id: `pop-art-${Date.now()}`,
        type: 'pop-art-filter',
        name: 'Pop Art',
        properties: {
          intensity: 90,
          opacity: 95,
          contrast: 140,
          saturation: 150,
          colorPosterize: 85,
          vibrancy: 120
        }
      },
      'cyberpunk': {
        id: `cyberpunk-${Date.now()}`,
        type: 'cyberpunk-filter',
        name: 'Cyberpunk',
        properties: {
          intensity: 85,
          opacity: 90,
          neonGlow: 70,
          contrast: 130,
          colorShift: 80,
          digitalNoise: 25
        }
      }
    };

    const effectData = quickEffectMap[effectId];
    if (effectData) {
      onEffectAdd(effectData);
    }
  };

  const quickEffects = [
    { id: 'auto-enhance', name: 'Auto Enhance', icon: '🎨', color: 'bg-blue-500' },
    { id: 'vintage', name: 'Vintage', icon: '📷', color: 'bg-amber-500' },
    { id: 'glamour', name: 'Glamour', icon: '⭐', color: 'bg-pink-500' },
    { id: 'dreamy', name: 'Dreamy', icon: '☁️', color: 'bg-purple-500' },
    { id: 'pop-art', name: 'Pop Art', icon: '🎭', color: 'bg-red-500' },
    { id: 'cyberpunk', name: 'Cyberpunk', icon: '🌃', color: 'bg-cyan-500' },
  ];

  const exportSizes = [
    { value: 'original', label: 'Original Size' },
    { value: 'instagram-square', label: 'Instagram Square (1080x1080)' },
    { value: 'instagram-story', label: 'Instagram Story (1080x1920)' },
    { value: 'facebook-post', label: 'Facebook Post (1200x630)' },
    { value: 'twitter-header', label: 'Twitter Header (1500x500)' },
    { value: 'custom', label: 'Custom Size' },
  ];

  const getSizeLabel = (size: number) => {
    if (size < 50) return 'Small';
    if (size > 150) return 'Large';
    return 'Medium';
  };

  const getSpeedLabel = (speed: number) => {
    if (speed < 4) return 'Slow';
    if (speed > 6) return 'Fast';
    return 'Normal';
  };

  return (
    <div className="w-80 bg-dark-surface border-l border-dark-border overflow-y-auto text-white">
      {/* AI Tools Panel */}
      <AIToolsPanel 
        currentImageUrl={currentImage || undefined} 
        onImageProcessed={onImageProcessed || (() => {})} 
      />

      {/* Quick Effects */}
      <div className="p-6 border-b border-dark-border">
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <Bolt className="mr-2 text-radiant-accent" />
          Quick Effects
        </h3>
        <div className="grid grid-cols-3 gap-2">
          {quickEffects.map((effect, index) => (
            <Button
              key={effect.id}
              variant="outline"
              onClick={() => handleQuickEffectApply(effect.id)}
              className={`${effect.color} hover:opacity-80 hover:scale-110 p-2 h-auto flex flex-col items-center border-none text-white transition-all duration-300 group bounce-in`}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <span className="text-lg mb-1 group-hover:animate-bounce">{effect.icon}</span>
              <span className="text-xs font-medium">{effect.name}</span>
            </Button>
          ))}
        </div>
      </div>

      {/* Effect Controls */}
      <div className="p-6 border-b border-dark-border">
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <SlidersHorizontal className="mr-2 text-radiant-primary" />
          Effect Properties
        </h3>
        
        {currentEffect ? (
          <>
            {/* Current Effect */}
            <Card className="mb-4 p-3 bg-dark-bg border-dark-border hover:border-radiant-primary transition-all duration-300 bounce-in">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-radiant-primary">✨ {currentEffect.name}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onEffectRemove(currentEffect.id)}
                  className="text-gray-200 hover:text-red-400 hover:scale-110 transition-all duration-300 p-1 h-auto"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </Card>

            {/* Intensity Slider */}
            <div className="mb-6">
              <label className="block text-sm font-medium mb-2">Intensity</label>
              <Slider
                value={[currentEffect.properties.intensity]}
                onValueChange={(value) => handleIntensityChange(currentEffect.id, value)}
                max={100}
                min={0}
                step={1}
                className="mb-2"
              />
              <div className="flex justify-between text-xs text-gray-200">
                <span>0%</span>
                <span>{currentEffect.properties.intensity}%</span>
                <span>100%</span>
              </div>
            </div>

            {/* Opacity Slider */}
            <div className="mb-6">
              <label className="block text-sm font-medium mb-2">Opacity</label>
              <Slider
                value={[currentEffect.properties.opacity]}
                onValueChange={(value) => handleOpacityChange(currentEffect.id, value)}
                max={100}
                min={0}
                step={1}
                className="mb-2"
              />
              <div className="flex justify-between text-xs text-gray-200">
                <span>0%</span>
                <span>{currentEffect.properties.opacity}%</span>
                <span>100%</span>
              </div>
            </div>

            {/* Size Slider */}
            <div className="mb-6">
              <label className="block text-sm font-medium mb-2">Size</label>
              <Slider
                value={[currentEffect.properties.size]}
                onValueChange={(value) => handleSizeChange(currentEffect.id, value)}
                max={200}
                min={10}
                step={1}
                className="mb-2"
              />
              <div className="flex justify-between text-xs text-gray-200">
                <span>Small</span>
                <span>{getSizeLabel(currentEffect.properties.size)}</span>
                <span>Large</span>
              </div>
            </div>

            {/* Speed Control (for animated effects) */}
            {currentEffect.properties.speed !== undefined && (
              <div className="mb-6">
                <label className="block text-sm font-medium mb-2">Animation Speed</label>
                <Slider
                  value={[currentEffect.properties.speed]}
                  onValueChange={(value) => handleSpeedChange(currentEffect.id, value)}
                  max={10}
                  min={1}
                  step={1}
                  className="mb-2"
                />
                <div className="flex justify-between text-xs text-gray-200">
                  <span>Slow</span>
                  <span>{getSpeedLabel(currentEffect.properties.speed)}</span>
                  <span>Fast</span>
                </div>
              </div>
            )}

            {/* Color Control (for particle effects) */}
            {(currentEffect.type === 'particle' || currentEffect.properties.sparkleColor !== undefined) && (
              <div className="mb-6">
                <label className="block text-sm font-medium mb-2">Particle Color</label>
                <div className="flex items-center space-x-3">
                  <input
                    type="color"
                    value={currentEffect.properties.sparkleColor || '#FFD700'}
                    onChange={(e) => handleColorChange(currentEffect.id, e.target.value)}
                    className="w-16 h-10 border-2 border-dark-border rounded-lg cursor-pointer bg-dark-bg hover:border-radiant-primary transition-all duration-300"
                    title="Choose particle color"
                  />
                  <div className="flex-1">
                    <div className="text-xs text-gray-200 mb-1">Custom Color</div>
                    <div className="text-sm font-mono text-radiant-primary">
                      {currentEffect.properties.sparkleColor || '#FFD700'}
                    </div>
                  </div>
                </div>
                
                {/* Preset Color Options */}
                <div className="mt-3">
                  <div className="text-xs text-gray-200 mb-2">Quick Colors:</div>
                  <div className="flex space-x-2 flex-wrap">
                    {[
                      { color: '#FFD700', name: 'Gold' },
                      { color: '#C0C0C0', name: 'Silver' },
                      { color: '#E8B4B8', name: 'Rose Gold' },
                      { color: '#FF6B6B', name: 'Red' },
                      { color: '#4ECDC4', name: 'Cyan' },
                      { color: '#45B7D1', name: 'Blue' },
                      { color: '#96CEB4', name: 'Green' },
                      { color: '#FFEAA7', name: 'Yellow' },
                      { color: '#DDA0DD', name: 'Purple' },
                      { color: '#FFFFFF', name: 'White' }
                    ].map((preset) => (
                      <button
                        key={preset.color}
                        onClick={() => handleColorChange(currentEffect.id, preset.color)}
                        className="w-8 h-8 rounded-full border-2 border-dark-border hover:border-radiant-primary transition-all duration-300 hover:scale-110"
                        style={{ backgroundColor: preset.color }}
                        title={preset.name}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Advanced Controls */}
            {currentEffect.properties.blur !== undefined && (
              <div className="mb-6">
                <label className="block text-sm font-medium mb-2">Blur Amount</label>
                <Slider
                  value={[currentEffect.properties.blur]}
                  onValueChange={(value) => handleCustomPropertyChange(currentEffect.id, 'blur', value)}
                  max={25}
                  min={0}
                  step={1}
                  className="mb-2"
                />
                <div className="flex justify-between text-xs text-gray-200">
                  <span>0px</span>
                  <span>{currentEffect.properties.blur}px</span>
                  <span>25px</span>
                </div>
              </div>
            )}

            {currentEffect.properties.warmth !== undefined && (
              <div className="mb-6">
                <label className="block text-sm font-medium mb-2">Color Temperature</label>
                <Slider
                  value={[currentEffect.properties.warmth]}
                  onValueChange={(value) => handleCustomPropertyChange(currentEffect.id, 'warmth', value)}
                  max={150}
                  min={50}
                  step={5}
                  className="mb-2"
                />
                <div className="flex justify-between text-xs text-gray-200">
                  <span>Cool</span>
                  <span>{currentEffect.properties.warmth}%</span>
                  <span>Warm</span>
                </div>
              </div>
            )}

            {currentEffect.properties.frequency !== undefined && (
              <div className="mb-6">
                <label className="block text-sm font-medium mb-2">Effect Frequency</label>
                <Slider
                  value={[currentEffect.properties.frequency]}
                  onValueChange={(value) => handleCustomPropertyChange(currentEffect.id, 'frequency', value)}
                  max={20}
                  min={1}
                  step={1}
                  className="mb-2"
                />
                <div className="flex justify-between text-xs text-gray-200">
                  <span>1Hz</span>
                  <span>{currentEffect.properties.frequency}Hz</span>
                  <span>20Hz</span>
                </div>
              </div>
            )}

            {currentEffect.properties.chaos !== undefined && (
              <div className="mb-6">
                <label className="block text-sm font-medium mb-2">Chaos Level</label>
                <Slider
                  value={[currentEffect.properties.chaos]}
                  onValueChange={(value) => handleCustomPropertyChange(currentEffect.id, 'chaos', value)}
                  max={100}
                  min={0}
                  step={5}
                  className="mb-2"
                />
                <div className="flex justify-between text-xs text-gray-200">
                  <span>Calm</span>
                  <span>{currentEffect.properties.chaos}%</span>
                  <span>Wild</span>
                </div>
              </div>
            )}

            {currentEffect.properties.coverage !== undefined && (
              <div className="mb-6">
                <label className="block text-sm font-medium mb-2">Coverage Area</label>
                <Slider
                  value={[currentEffect.properties.coverage]}
                  onValueChange={(value) => handleCustomPropertyChange(currentEffect.id, 'coverage', value)}
                  max={100}
                  min={10}
                  step={5}
                  className="mb-2"
                />
                <div className="flex justify-between text-xs text-gray-200">
                  <span>Partial</span>
                  <span>{currentEffect.properties.coverage}%</span>
                  <span>Full</span>
                </div>
              </div>
            )}

            {/* Advanced Portrait Controls */}
            {currentEffect.properties.skinSmoothing !== undefined && (
              <div className="mb-6">
                <label className="block text-sm font-medium mb-2">Skin Smoothing</label>
                <Slider
                  value={[currentEffect.properties.skinSmoothing]}
                  onValueChange={(value) => handleCustomPropertyChange(currentEffect.id, 'skinSmoothing', value)}
                  max={100}
                  min={0}
                  step={5}
                  className="mb-2"
                />
                <div className="flex justify-between text-xs text-gray-200">
                  <span>Natural</span>
                  <span>{currentEffect.properties.skinSmoothing}%</span>
                  <span>Smooth</span>
                </div>
              </div>
            )}

            {currentEffect.properties.eyeBrightening !== undefined && (
              <div className="mb-6">
                <label className="block text-sm font-medium mb-2">Eye Brightening</label>
                <Slider
                  value={[currentEffect.properties.eyeBrightening]}
                  onValueChange={(value) => handleCustomPropertyChange(currentEffect.id, 'eyeBrightening', value)}
                  max={100}
                  min={0}
                  step={5}
                  className="mb-2"
                />
                <div className="flex justify-between text-xs text-gray-200">
                  <span>Subtle</span>
                  <span>{currentEffect.properties.eyeBrightening}%</span>
                  <span>Bright</span>
                </div>
              </div>
            )}

            {currentEffect.properties.whitening !== undefined && (
              <div className="mb-6">
                <label className="block text-sm font-medium mb-2">Teeth Whitening</label>
                <Slider
                  value={[currentEffect.properties.whitening]}
                  onValueChange={(value) => handleCustomPropertyChange(currentEffect.id, 'whitening', value)}
                  max={100}
                  min={0}
                  step={5}
                  className="mb-2"
                />
                <div className="flex justify-between text-xs text-gray-200">
                  <span>Natural</span>
                  <span>{currentEffect.properties.whitening}%</span>
                  <span>Bright</span>
                </div>
              </div>
            )}

            {/* HDR and Enhancement Controls */}
            {currentEffect.properties.dynamicRange !== undefined && (
              <div className="mb-6">
                <label className="block text-sm font-medium mb-2">Dynamic Range</label>
                <Slider
                  value={[currentEffect.properties.dynamicRange]}
                  onValueChange={(value) => handleCustomPropertyChange(currentEffect.id, 'dynamicRange', value)}
                  max={100}
                  min={0}
                  step={5}
                  className="mb-2"
                />
                <div className="flex justify-between text-xs text-gray-200">
                  <span>Standard</span>
                  <span>{currentEffect.properties.dynamicRange}%</span>
                  <span>HDR</span>
                </div>
              </div>
            )}

            {currentEffect.properties.shadowRecovery !== undefined && (
              <div className="mb-6">
                <label className="block text-sm font-medium mb-2">Shadow Recovery</label>
                <Slider
                  value={[currentEffect.properties.shadowRecovery]}
                  onValueChange={(value) => handleCustomPropertyChange(currentEffect.id, 'shadowRecovery', value)}
                  max={100}
                  min={0}
                  step={5}
                  className="mb-2"
                />
                <div className="flex justify-between text-xs text-gray-200">
                  <span>Natural</span>
                  <span>{currentEffect.properties.shadowRecovery}%</span>
                  <span>Lifted</span>
                </div>
              </div>
            )}

            {currentEffect.properties.highlightRecovery !== undefined && (
              <div className="mb-6">
                <label className="block text-sm font-medium mb-2">Highlight Recovery</label>
                <Slider
                  value={[currentEffect.properties.highlightRecovery]}
                  onValueChange={(value) => handleCustomPropertyChange(currentEffect.id, 'highlightRecovery', value)}
                  max={100}
                  min={0}
                  step={5}
                  className="mb-2"
                />
                <div className="flex justify-between text-xs text-gray-200">
                  <span>Natural</span>
                  <span>{currentEffect.properties.highlightRecovery}%</span>
                  <span>Recovered</span>
                </div>
              </div>
            )}

            {/* Film and Vintage Controls */}
            {currentEffect.properties.filmGrain !== undefined && (
              <div className="mb-6">
                <label className="block text-sm font-medium mb-2">Film Grain</label>
                <Slider
                  value={[currentEffect.properties.filmGrain]}
                  onValueChange={(value) => handleCustomPropertyChange(currentEffect.id, 'filmGrain', value)}
                  max={100}
                  min={0}
                  step={5}
                  className="mb-2"
                />
                <div className="flex justify-between text-xs text-gray-200">
                  <span>Clean</span>
                  <span>{currentEffect.properties.filmGrain}%</span>
                  <span>Grainy</span>
                </div>
              </div>
            )}

            {currentEffect.properties.vignetting !== undefined && (
              <div className="mb-6">
                <label className="block text-sm font-medium mb-2">Vignette</label>
                <Slider
                  value={[currentEffect.properties.vignetting]}
                  onValueChange={(value) => handleCustomPropertyChange(currentEffect.id, 'vignetting', value)}
                  max={100}
                  min={0}
                  step={5}
                  className="mb-2"
                />
                <div className="flex justify-between text-xs text-gray-200">
                  <span>None</span>
                  <span>{currentEffect.properties.vignetting}%</span>
                  <span>Strong</span>
                </div>
              </div>
            )}

            {/* Lighting Controls */}
            {currentEffect.properties.keyLight !== undefined && (
              <div className="mb-6">
                <label className="block text-sm font-medium mb-2">Key Light</label>
                <Slider
                  value={[currentEffect.properties.keyLight]}
                  onValueChange={(value) => handleCustomPropertyChange(currentEffect.id, 'keyLight', value)}
                  max={100}
                  min={0}
                  step={5}
                  className="mb-2"
                />
                <div className="flex justify-between text-xs text-gray-200">
                  <span>Soft</span>
                  <span>{currentEffect.properties.keyLight}%</span>
                  <span>Bright</span>
                </div>
              </div>
            )}

            {currentEffect.properties.fillLight !== undefined && (
              <div className="mb-6">
                <label className="block text-sm font-medium mb-2">Fill Light</label>
                <Slider
                  value={[currentEffect.properties.fillLight]}
                  onValueChange={(value) => handleCustomPropertyChange(currentEffect.id, 'fillLight', value)}
                  max={100}
                  min={0}
                  step={5}
                  className="mb-2"
                />
                <div className="flex justify-between text-xs text-gray-200">
                  <span>Subtle</span>
                  <span>{currentEffect.properties.fillLight}%</span>
                  <span>Strong</span>
                </div>
              </div>
            )}

            {/* Social Media Controls */}
            {currentEffect.properties.vibrancy !== undefined && (
              <div className="mb-6">
                <label className="block text-sm font-medium mb-2">Vibrancy</label>
                <Slider
                  value={[currentEffect.properties.vibrancy]}
                  onValueChange={(value) => handleCustomPropertyChange(currentEffect.id, 'vibrancy', value)}
                  max={100}
                  min={0}
                  step={5}
                  className="mb-2"
                />
                <div className="flex justify-between text-xs text-gray-200">
                  <span>Natural</span>
                  <span>{currentEffect.properties.vibrancy}%</span>
                  <span>Vibrant</span>
                </div>
              </div>
            )}

            {currentEffect.properties.popFactor !== undefined && (
              <div className="mb-6">
                <label className="block text-sm font-medium mb-2">Pop Factor</label>
                <Slider
                  value={[currentEffect.properties.popFactor]}
                  onValueChange={(value) => handleCustomPropertyChange(currentEffect.id, 'popFactor', value)}
                  max={100}
                  min={0}
                  step={5}
                  className="mb-2"
                />
                <div className="flex justify-between text-xs text-gray-200">
                  <span>Subtle</span>
                  <span>{currentEffect.properties.popFactor}%</span>
                  <span>Eye-catching</span>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="text-center text-gray-100 py-8">
            <SlidersHorizontal className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p className="text-sm">Select an effect to adjust properties</p>
          </div>
        )}
      </div>

      {/* 3D Model Viewer */}
      <div className="p-6 border-b border-dark-border">
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <Box className="mr-2 text-radiant-secondary" />
          3D Models
        </h3>

        {/* Viewer Type Selection */}
        <div className="flex items-center space-x-2 mb-4">
          <Button
            size="sm"
            variant={viewerType === 'fbx' ? 'default' : 'outline'}
            onClick={() => setViewerType('fbx')}
            className="text-xs"
          >
            FBX Models
          </Button>
          <Button
            size="sm"
            variant={viewerType === 'css' ? 'default' : 'outline'}
            onClick={() => setViewerType('css')}
            className="text-xs"
          >
            CSS Models
          </Button>
        </div>
        
        {/* 3D Model Preview */}
        <Card className="bg-dark-bg rounded-lg p-4 mb-4 border-dark-border">
          {show3DViewer ? (
            <div className="w-full h-64 rounded-lg overflow-hidden mb-3">
              {viewerType === 'fbx' ? (
                <FBXViewer 
                  modelId={selectedModel} 
                  shirtGraphic={shirtGraphic || undefined}
                  onModelChange={setSelectedModel}
                />
              ) : (
                <ThreeDViewer 
                  modelId={selectedModel} 
                  shirtGraphic={shirtGraphic || undefined}
                  onModelChange={setSelectedModel}
                />
              )}
            </div>
          ) : (
            <div className="w-full h-32 bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 rounded-lg flex items-center justify-center mb-3 cursor-pointer"
                 onClick={toggle3DViewer}>
              <div className="text-center">
                <div className="text-4xl mb-2">🕺</div>
                <p className="text-sm font-medium text-white mb-1">
                  {viewerType === 'fbx' ? 'Professional 3D Models' : 'CSS-Based Models'}
                </p>
                <p className="text-xs text-gray-300">Click to activate 3D viewer</p>
              </div>
            </div>
          )}
          <div className="text-center">
            <p className="text-sm font-medium mb-1">
              {viewerType === 'fbx' ? 'WebGL Dancer' : 'CSS Dancer'} {selectedModel}
            </p>
            <p className="text-xs text-gray-100">
              {shirtGraphic ? 'With custom shirt graphic' : 'Ready for shirt graphics'}
            </p>
            {show3DViewer && (
              <div className="flex items-center justify-center space-x-2 mt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowFullPreview(true)}
                  className="text-xs border-purple-500/30 hover:bg-purple-500/10 text-purple-400"
                >
                  <Maximize2 className="w-3 h-3 mr-1" />
                  Full Preview
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={toggle3DViewer}
                  className="text-xs border-dark-border hover:bg-gray-800"
                >
                  Hide Viewer
                </Button>
                <div className="text-xs text-green-400 flex items-center">
                  <div className="w-2 h-2 bg-green-400 rounded-full mr-1 animate-pulse"></div>
                  {viewerType === 'fbx' ? 'WebGL Active' : 'CSS Active'}
                </div>
              </div>
            )}
          </div>
        </Card>

        {/* Model Selection */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          {[1, 2, 3].map((modelId) => (
            <Button
              key={modelId}
              onClick={() => setSelectedModel(modelId)}
              className={`p-2 h-auto flex flex-col border-2 ${
                selectedModel === modelId 
                  ? 'border-radiant-primary bg-radiant-primary/10' 
                  : 'border-dark-border bg-dark-bg hover:bg-gray-800'
              }`}
            >
              <div className="w-full h-12 bg-gradient-to-br from-blue-600 to-blue-800 rounded flex items-center justify-center mb-1">
                <span className="text-white">🕺</span>
              </div>
              <span className="text-xs">Model {modelId}</span>
            </Button>
          ))}
        </div>

        {/* Shirt Graphics Upload */}
        <Card className="border-2 border-dashed border-dark-border rounded-lg p-4 text-center">
          <Shirt className="h-8 w-8 text-radiant-accent mx-auto mb-2" />
          <p className="text-sm mb-2">Upload Shirt Graphics</p>
          
          <label className="block">
            <input
              type="file"
              accept="image/*"
              onChange={handleShirtGraphicUpload}
              className="hidden"
            />
            <Button size="sm" className="bg-radiant-accent hover:bg-yellow-500 text-black cursor-pointer">
              <Upload className="mr-1 h-4 w-4" />
              {shirtGraphic ? 'Change Graphic' : 'Choose File'}
            </Button>
          </label>
          
          {shirtGraphic && (
            <div className="mt-3">
              <div className="w-16 h-16 mx-auto mb-2 rounded-lg overflow-hidden bg-gray-700">
                <img 
                  src={shirtGraphic} 
                  alt="Shirt graphic preview" 
                  className="w-full h-full object-cover"
                />
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShirtGraphic(null)}
                className="text-xs border-dark-border hover:bg-gray-800"
              >
                Remove
              </Button>
            </div>
          )}
        </Card>
      </div>

      {/* Export Options */}
      <div className="p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <Download className="mr-2 text-green-400" />
          Export
        </h3>
        
        <div className="space-y-4">
          {/* Export Size Selection */}
          <div>
            <label className="block text-sm font-medium mb-2">Export Size</label>
            <Select value={exportSize} onValueChange={setExportSize}>
              <SelectTrigger className="w-full bg-dark-bg border-dark-border">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {exportSizes.map((size) => (
                  <SelectItem key={size.value} value={size.value}>
                    {size.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Export Format */}
          <div>
            <label className="block text-sm font-medium mb-2">Format</label>
            <div className="grid grid-cols-3 gap-2">
              <Button
                variant={exportFormat === 'jpg' ? 'default' : 'outline'}
                onClick={() => setExportFormat('jpg')}
                className={exportFormat === 'jpg' ? 'bg-radiant-primary' : 'bg-dark-bg'}
                size="sm"
              >
                JPG
              </Button>
              <Button
                variant={exportFormat === 'png' ? 'default' : 'outline'}
                onClick={() => setExportFormat('png')}
                className={exportFormat === 'png' ? 'bg-radiant-primary' : 'bg-dark-bg'}
                size="sm"
              >
                PNG
              </Button>
              <Button
                variant={exportFormat === 'webp' ? 'default' : 'outline'}
                onClick={() => setExportFormat('webp')}
                className={exportFormat === 'webp' ? 'bg-radiant-primary' : 'bg-dark-bg'}
                size="sm"
              >
                WebP
              </Button>
            </div>
          </div>

          {/* Quality Slider */}
          <div>
            <label className="block text-sm font-medium mb-2">Quality</label>
            <Slider
              value={[exportQuality]}
              onValueChange={(value) => setExportQuality(value[0])}
              max={100}
              min={50}
              step={5}
              className="mb-2"
            />
            <div className="flex justify-between text-xs text-gray-200">
              <span>50%</span>
              <span>{exportQuality}%</span>
              <span>100%</span>
            </div>
          </div>

          {/* Export Buttons */}
          <div className="space-y-2 pt-4">
            <Button
              onClick={onExport}
              disabled={!currentImage || exportLoading}
              className="w-full bg-radiant-primary hover:bg-blue-600"
            >
              <Download className="mr-2 h-4 w-4" />
              {exportLoading ? 'Exporting...' : 'Export Image'}
            </Button>
            <Button
              onClick={handleQuickDownload}
              variant="outline"
              className="w-full border-radiant-accent text-radiant-accent hover:bg-radiant-accent hover:text-black hover:scale-105 transition-all duration-300 shimmer"
              disabled={!currentImage}
            >
              <Download className="mr-2 h-4 w-4" />
              Quick Download ⚡
            </Button>
          </div>
        </div>
      </div>

      {/* Clean Preview Screen Modal */}
      <ModelPreviewScreen
        modelId={selectedModel}
        shirtGraphic={shirtGraphic || undefined}
        onClose={() => setShowFullPreview(false)}
        isVisible={showFullPreview}
      />
    </div>
  );
}
