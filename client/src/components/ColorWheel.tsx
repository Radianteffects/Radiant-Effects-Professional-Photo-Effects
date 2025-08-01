import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Palette, RotateCcw } from "lucide-react";

interface ColorWheelProps {
  value: string;
  onChange: (color: string) => void;
  label?: string;
}

const presetColors = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F',
  '#BB8FCE', '#F8C471', '#85C1E9', '#F1948A', '#82E0AA', '#D2B4DE',
  '#FFD93D', '#6BCF7F', '#4D96FF', '#9B59B6', '#E74C3C', '#3498DB',
  '#2ECC71', '#F39C12', '#8E44AD', '#E67E22', '#1ABC9C', '#34495E',
  '#FFFFFF', '#ECF0F1', '#BDC3C7', '#95A5A6', '#7F8C8D', '#2C3E50'
];

export default function ColorWheel({ value, onChange, label = "Color" }: ColorWheelProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [customColor, setCustomColor] = useState(value);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    setCustomColor(value);
  }, [value]);

  useEffect(() => {
    if (isOpen && canvasRef.current) {
      drawColorWheel();
    }
  }, [isOpen]);

  const drawColorWheel = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 10;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw color wheel
    for (let angle = 0; angle < 360; angle += 1) {
      const startAngle = (angle - 1) * Math.PI / 180;
      const endAngle = angle * Math.PI / 180;
      
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, startAngle, endAngle);
      ctx.lineWidth = 2;
      ctx.strokeStyle = `hsl(${angle}, 100%, 50%)`;
      ctx.stroke();
    }

    // Draw saturation/lightness gradient
    const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(0.7, 'rgba(255, 255, 255, 0)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0.2)');
    
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
    ctx.fill();
  };

  const handleCanvasClick = (event: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    
    const dx = x - centerX;
    const dy = y - centerY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const radius = Math.min(centerX, centerY) - 10;
    
    if (distance <= radius) {
      const angle = Math.atan2(dy, dx) * 180 / Math.PI;
      const hue = (angle + 360) % 360;
      const saturation = Math.min(distance / radius * 100, 100);
      const lightness = 50;
      
      const color = `hsl(${hue}, ${saturation}%, ${lightness}%)`;
      const hexColor = hslToHex(hue, saturation, lightness);
      onChange(hexColor);
      setCustomColor(hexColor);
    }
  };

  const hslToHex = (h: number, s: number, l: number): string => {
    l /= 100;
    const a = s * Math.min(l, 1 - l) / 100;
    const f = (n: number) => {
      const k = (n + h / 30) % 12;
      const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
      return Math.round(255 * color).toString(16).padStart(2, '0');
    };
    return `#${f(0)}${f(8)}${f(4)}`;
  };

  const handlePresetClick = (color: string) => {
    onChange(color);
    setCustomColor(color);
    setIsOpen(false);
  };

  const handleCustomColorChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const color = event.target.value;
    setCustomColor(color);
    onChange(color);
  };

  const resetToDefault = () => {
    const defaultColor = '#FFFFFF';
    onChange(defaultColor);
    setCustomColor(defaultColor);
  };

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-white">{label}</label>
      
      <div className="flex items-center space-x-2">
        <Button
          onClick={() => setIsOpen(!isOpen)}
          variant="outline"
          size="sm"
          className="flex items-center space-x-2 bg-dark-surface border-dark-border hover:bg-dark-border"
        >
          <div 
            className="w-4 h-4 rounded border border-gray-600" 
            style={{ backgroundColor: value }}
          />
          <Palette className="h-4 w-4" />
        </Button>
        
        <input
          type="color"
          value={customColor}
          onChange={handleCustomColorChange}
          className="w-8 h-8 rounded border border-gray-600 bg-transparent cursor-pointer"
        />
        
        <Button
          onClick={resetToDefault}
          variant="outline"
          size="sm"
          className="p-2 bg-dark-surface border-dark-border hover:bg-dark-border"
        >
          <RotateCcw className="h-4 w-4" />
        </Button>
      </div>

      {isOpen && (
        <Card className="p-4 bg-dark-surface border-dark-border space-y-4">
          {/* Preset Colors */}
          <div>
            <label className="text-xs font-medium text-gray-400 mb-2 block">Preset Colors</label>
            <div className="grid grid-cols-6 gap-1">
              {presetColors.map((color) => (
                <button
                  key={color}
                  onClick={() => handlePresetClick(color)}
                  className="w-8 h-8 rounded border border-gray-600 hover:scale-110 transition-transform"
                  style={{ backgroundColor: color }}
                  title={color}
                />
              ))}
            </div>
          </div>

          {/* Color Wheel */}
          <div>
            <label className="text-xs font-medium text-gray-400 mb-2 block">Color Wheel</label>
            <canvas
              ref={canvasRef}
              width={150}
              height={150}
              onClick={handleCanvasClick}
              className="border border-gray-600 rounded cursor-crosshair mx-auto block"
            />
          </div>

          {/* Custom Input */}
          <div>
            <label className="text-xs font-medium text-gray-400 mb-2 block">Custom Hex</label>
            <input
              type="text"
              value={customColor}
              onChange={(e) => {
                setCustomColor(e.target.value);
                if (/^#[0-9A-F]{6}$/i.test(e.target.value)) {
                  onChange(e.target.value);
                }
              }}
              className="w-full px-3 py-2 text-sm bg-dark-bg border border-gray-600 rounded text-white"
              placeholder="#FFFFFF"
            />
          </div>
        </Card>
      )}
    </div>
  );
}