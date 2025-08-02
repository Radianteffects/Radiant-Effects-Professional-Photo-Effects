import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Type, Smile, Palette, Move, RotateCw, AlignCenter, AlignLeft, AlignRight, Bold, Italic } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface TextOverlay {
  id: string;
  text: string;
  x: number;
  y: number;
  fontSize: number;
  fontFamily: string;
  color: string;
  rotation: number;
  alignment: 'left' | 'center' | 'right';
  fontWeight: 'normal' | 'bold';
  fontStyle: 'normal' | 'italic';
  opacity: number;
  shadow: boolean;
  background: boolean;
  backgroundColor: string;
}

interface TextOverlayPanelProps {
  onAddTextOverlay: (overlay: TextOverlay) => void;
  onUpdateTextOverlay: (id: string, overlay: Partial<TextOverlay>) => void;
  onRemoveTextOverlay: (id: string) => void;
  activeOverlays: TextOverlay[];
}

const popularEmojis = [
  '😍', '🔥', '✨', '💯', '🎉', '❤️', '👑', '💎', '🌟', '🚀',
  '💫', '🌈', '☀️', '🌙', '⭐', '💖', '🎊', '🎈', '🦄', '🌸',
  '🌺', '🌼', '🍃', '🌿', '💝', '🎁', '🏆', '🥇', '👀', '💅'
];

const fontFamilies = [
  { name: 'Modern', value: 'Inter, sans-serif' },
  { name: 'Bold', value: 'Montserrat, sans-serif' },
  { name: 'Script', value: 'Dancing Script, cursive' },
  { name: 'Retro', value: 'Fredoka One, cursive' },
  { name: 'Elegant', value: 'Playfair Display, serif' },
  { name: 'Tech', value: 'JetBrains Mono, monospace' }
];

const textPresets = [
  { text: '✨ Glow Up ✨', style: { fontSize: 32, color: '#FFD700', fontFamily: 'Montserrat, sans-serif', fontWeight: 'bold' as const } },
  { text: '🔥 FIRE 🔥', style: { fontSize: 28, color: '#FF4500', fontFamily: 'Fredoka One, cursive', fontWeight: 'bold' as const } },
  { text: '💯 Perfect', style: { fontSize: 24, color: '#00FF00', fontFamily: 'Inter, sans-serif', fontWeight: 'bold' as const } },
  { text: 'Vibes ✨', style: { fontSize: 30, color: '#FF69B4', fontFamily: 'Dancing Script, cursive', fontWeight: 'normal' as const } },
  { text: '🌟 Radiant', style: { fontSize: 26, color: '#4169E1', fontFamily: 'Playfair Display, serif', fontWeight: 'bold' as const } },
  { text: 'Aesthetic 🌙', style: { fontSize: 22, color: '#9370DB', fontFamily: 'Inter, sans-serif', fontWeight: 'normal' as const } }
];

const gradientColors = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD',
  '#FFD93D', '#6C5CE7', '#A29BFE', '#FD79A8', '#FDCB6E', '#E17055'
];

export default function TextOverlayPanel({ onAddTextOverlay, onUpdateTextOverlay, onRemoveTextOverlay, activeOverlays }: TextOverlayPanelProps) {
  const [selectedOverlay, setSelectedOverlay] = useState<string | null>(null);
  const [currentText, setCurrentText] = useState('');
  const { toast } = useToast();

  const generateId = () => Math.random().toString(36).substr(2, 9);

  const handleAddText = (preset?: typeof textPresets[0]) => {
    const newOverlay: TextOverlay = {
      id: generateId(),
      text: preset?.text || currentText || 'Your Text',
      x: 50, // Center position as percentage
      y: 50,
      fontSize: preset?.style.fontSize || 24,
      fontFamily: preset?.style.fontFamily || 'Inter, sans-serif',
      color: preset?.style.color || '#FFFFFF',
      rotation: 0,
      alignment: 'center',
      fontWeight: preset?.style.fontWeight || 'normal',
      fontStyle: 'normal',
      opacity: 100,
      shadow: true,
      background: false,
      backgroundColor: '#000000'
    };
    
    onAddTextOverlay(newOverlay);
    setSelectedOverlay(newOverlay.id);
    setCurrentText('');
    
    toast({
      title: "Text Added! 🎨",
      description: "Click and drag on the canvas to reposition your text.",
    });
  };

  const handleEmojiClick = (emoji: string) => {
    setCurrentText(prev => prev + emoji);
  };

  const selectedOverlayData = activeOverlays.find(o => o.id === selectedOverlay);

  return (
    <div className="space-y-4">
      {/* Quick Text Input */}
      <Card className="p-4 bg-dark-bg border-dark-border">
        <h3 className="text-sm font-semibold mb-3 text-radiant-accent flex items-center">
          <Type className="mr-2 h-4 w-4" />
          Add Text
        </h3>
        
        <div className="space-y-3">
          <div className="flex gap-2">
            <Input
              value={currentText}
              onChange={(e) => setCurrentText(e.target.value)}
              placeholder="Enter your text..."
              className="flex-1 bg-dark-surface border-dark-border text-white"
              onKeyPress={(e) => e.key === 'Enter' && handleAddText()}
            />
            <Button 
              onClick={() => handleAddText()}
              disabled={!currentText.trim()}
              className="bg-radiant-primary hover:bg-blue-600"
            >
              Add
            </Button>
          </div>
          
          {/* Popular Emojis */}
          <div>
            <p className="text-xs text-gray-400 mb-2 flex items-center">
              <Smile className="mr-1 h-3 w-3" />
              Quick Emojis
            </p>
            <div className="grid grid-cols-10 gap-1">
              {popularEmojis.map((emoji, index) => (
                <Button
                  key={index}
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 hover:bg-radiant-primary/20"
                  onClick={() => handleEmojiClick(emoji)}
                >
                  {emoji}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* Text Presets */}
      <Card className="p-4 bg-dark-bg border-dark-border">
        <h3 className="text-sm font-semibold mb-3 text-radiant-accent">
          Quick Presets
        </h3>
        
        <div className="grid grid-cols-2 gap-2">
          {textPresets.map((preset, index) => (
            <Button
              key={index}
              variant="outline"
              size="sm"
              className="h-auto p-2 border-dark-border hover:border-radiant-primary text-xs"
              onClick={() => handleAddText(preset)}
              style={{ 
                color: preset.style.color,
                fontFamily: preset.style.fontFamily,
                fontWeight: preset.style.fontWeight
              }}
            >
              {preset.text}
            </Button>
          ))}
        </div>
      </Card>

      {/* Active Text Overlays */}
      {activeOverlays.length > 0 && (
        <Card className="p-4 bg-dark-bg border-dark-border">
          <h3 className="text-sm font-semibold mb-3 text-radiant-accent">
            Text Layers ({activeOverlays.length})
          </h3>
          
          <div className="space-y-2">
            {activeOverlays.map((overlay) => (
              <div
                key={overlay.id}
                className={`p-2 rounded border cursor-pointer transition-colors ${
                  selectedOverlay === overlay.id 
                    ? 'border-radiant-primary bg-radiant-primary/10' 
                    : 'border-dark-border hover:border-gray-600'
                }`}
                onClick={() => setSelectedOverlay(overlay.id)}
              >
                <div className="flex items-center justify-between">
                  <span 
                    className="text-sm truncate flex-1"
                    style={{ 
                      color: overlay.color,
                      fontFamily: overlay.fontFamily,
                      fontWeight: overlay.fontWeight
                    }}
                  >
                    {overlay.text}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0 text-gray-400 hover:text-red-400"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveTextOverlay(overlay.id);
                      if (selectedOverlay === overlay.id) setSelectedOverlay(null);
                    }}
                  >
                    ×
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Text Properties */}
      {selectedOverlayData && (
        <Card className="p-4 bg-dark-bg border-dark-border">
          <h3 className="text-sm font-semibold mb-3 text-radiant-accent flex items-center">
            <Palette className="mr-2 h-4 w-4" />
            Text Properties
          </h3>
          
          <div className="space-y-4">
            {/* Text Content */}
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Text</label>
              <Input
                value={selectedOverlayData.text}
                onChange={(e) => onUpdateTextOverlay(selectedOverlay!, { text: e.target.value })}
                className="bg-dark-surface border-dark-border text-white"
              />
            </div>

            {/* Font Family */}
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Font</label>
              <Select 
                value={selectedOverlayData.fontFamily}
                onValueChange={(value) => onUpdateTextOverlay(selectedOverlay!, { fontFamily: value })}
              >
                <SelectTrigger className="bg-dark-surface border-dark-border text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-dark-surface border-dark-border">
                  {fontFamilies.map(font => (
                    <SelectItem key={font.value} value={font.value} className="text-white hover:bg-dark-bg">
                      <span style={{ fontFamily: font.value }}>{font.name}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Font Size */}
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Size: {selectedOverlayData.fontSize}px</label>
              <Slider
                value={[selectedOverlayData.fontSize]}
                onValueChange={([value]) => onUpdateTextOverlay(selectedOverlay!, { fontSize: value })}
                min={12}
                max={72}
                step={2}
                className="w-full"
              />
            </div>

            {/* Color Picker */}
            <div>
              <label className="text-xs text-gray-400 mb-2 block">Color</label>
              <div className="grid grid-cols-6 gap-2">
                {gradientColors.map((color, index) => (
                  <button
                    key={index}
                    className={`w-8 h-8 rounded border-2 transition-all ${
                      selectedOverlayData.color === color ? 'border-white scale-110' : 'border-gray-600'
                    }`}
                    style={{ backgroundColor: color }}
                    onClick={() => onUpdateTextOverlay(selectedOverlay!, { color })}
                  />
                ))}
              </div>
            </div>

            {/* Style Options */}
            <div className="flex gap-2">
              <Button
                variant={selectedOverlayData.fontWeight === 'bold' ? 'default' : 'outline'}
                size="sm"
                className="flex-1"
                onClick={() => onUpdateTextOverlay(selectedOverlay!, { 
                  fontWeight: selectedOverlayData.fontWeight === 'bold' ? 'normal' : 'bold' 
                })}
              >
                <Bold className="h-4 w-4" />
              </Button>
              <Button
                variant={selectedOverlayData.fontStyle === 'italic' ? 'default' : 'outline'}
                size="sm"
                className="flex-1"
                onClick={() => onUpdateTextOverlay(selectedOverlay!, { 
                  fontStyle: selectedOverlayData.fontStyle === 'italic' ? 'normal' : 'italic' 
                })}
              >
                <Italic className="h-4 w-4" />
              </Button>
            </div>

            {/* Alignment */}
            <div>
              <label className="text-xs text-gray-400 mb-2 block">Alignment</label>
              <div className="flex gap-1">
                {(['left', 'center', 'right'] as const).map((align) => {
                  const Icon = align === 'left' ? AlignLeft : align === 'center' ? AlignCenter : AlignRight;
                  return (
                    <Button
                      key={align}
                      variant={selectedOverlayData.alignment === align ? 'default' : 'outline'}
                      size="sm"
                      className="flex-1"
                      onClick={() => onUpdateTextOverlay(selectedOverlay!, { alignment: align })}
                    >
                      <Icon className="h-4 w-4" />
                    </Button>
                  );
                })}
              </div>
            </div>

            {/* Opacity */}
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Opacity: {selectedOverlayData.opacity}%</label>
              <Slider
                value={[selectedOverlayData.opacity]}
                onValueChange={([value]) => onUpdateTextOverlay(selectedOverlay!, { opacity: value })}
                min={10}
                max={100}
                step={5}
                className="w-full"
              />
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}