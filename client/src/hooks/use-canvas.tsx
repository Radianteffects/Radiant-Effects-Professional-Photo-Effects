import { useCallback, useRef } from "react";
import type { EffectData } from "@shared/schema";

export function useCanvas(canvasRef: React.RefObject<HTMLCanvasElement>) {
  const imageCache = useRef<HTMLImageElement | null>(null);

  const drawImageWithEffects = useCallback((imageUrl: string, effects: EffectData[]) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    
    img.onload = () => {
      imageCache.current = img;
      
      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Calculate scaling to fit image in canvas while maintaining aspect ratio
      const canvasAspect = canvas.width / canvas.height;
      const imageAspect = img.width / img.height;
      
      let drawWidth, drawHeight, drawX, drawY;
      
      if (imageAspect > canvasAspect) {
        // Image is wider than canvas
        drawWidth = canvas.width;
        drawHeight = canvas.width / imageAspect;
        drawX = 0;
        drawY = (canvas.height - drawHeight) / 2;
      } else {
        // Image is taller than canvas
        drawHeight = canvas.height;
        drawWidth = canvas.height * imageAspect;
        drawX = (canvas.width - drawWidth) / 2;
        drawY = 0;
      }
      
      // Draw the base image
      ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight);
      
      // Apply effects
      effects.forEach(effect => {
        applyEffect(ctx, canvas, effect);
      });
    };

    img.src = imageUrl;
  }, [canvasRef]);

  const applyEffect = useCallback((
    ctx: CanvasRenderingContext2D, 
    canvas: HTMLCanvasElement, 
    effect: EffectData
  ) => {
    ctx.save();
    
    // Set global alpha based on effect opacity
    ctx.globalAlpha = effect.properties.opacity / 100;
    
    switch (effect.type) {
      case 'particle':
        applyParticleEffect(ctx, canvas, effect);
        break;
      case 'glow':
        applyGlowEffect(ctx, canvas, effect);
        break;
      case 'filter':
        applyFilterEffect(ctx, canvas, effect);
        break;
      case 'overlay':
        applyOverlayEffect(ctx, canvas, effect);
        break;
      default:
        // Generic sparkle effect
        applySparkleEffect(ctx, canvas, effect);
    }
    
    ctx.restore();
  }, []);

  const applyParticleEffect = useCallback((
    ctx: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
    effect: EffectData
  ) => {
    const particleCount = Math.floor((effect.properties.intensity / 100) * 50);
    const baseSize = effect.properties.size / 100;
    
    for (let i = 0; i < particleCount; i++) {
      const x = Math.random() * canvas.width;
      const y = Math.random() * canvas.height;
      const size = (Math.random() * 4 + 2) * baseSize;
      
      // Create gradient for sparkle
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, size);
      gradient.addColorStop(0, effect.properties.color || '#ffd700');
      gradient.addColorStop(1, 'transparent');
      
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }
  }, []);

  const applyGlowEffect = useCallback((
    ctx: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
    effect: EffectData
  ) => {
    const intensity = effect.properties.intensity / 100;
    const glowSize = (effect.properties.size / 100) * 100;
    
    // Create radial gradient for glow
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    
    const gradient = ctx.createRadialGradient(
      centerX, centerY, 0,
      centerX, centerY, glowSize
    );
    
    const glowColor = effect.properties.color || '#b3e5fc';
    gradient.addColorStop(0, `${glowColor}${Math.floor(intensity * 255).toString(16).padStart(2, '0')}`);
    gradient.addColorStop(1, 'transparent');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  const applyFilterEffect = useCallback((
    ctx: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
    effect: EffectData
  ) => {
    // Apply color filter overlay
    const intensity = effect.properties.intensity / 100;
    
    switch (effect.name) {
      case 'Golden Hour':
        ctx.fillStyle = `rgba(255, 165, 0, ${intensity * 0.3})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        break;
      case 'Vintage':
        ctx.fillStyle = `rgba(139, 69, 19, ${intensity * 0.2})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        break;
    }
  }, []);

  const applyOverlayEffect = useCallback((
    ctx: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
    effect: EffectData
  ) => {
    const intensity = effect.properties.intensity / 100;
    
    // Create pattern overlay for frost effect
    if (effect.name === 'Frost') {
      ctx.fillStyle = `rgba(255, 255, 255, ${intensity * 0.4})`;
      
      // Create frost pattern
      for (let i = 0; i < 100; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        const size = Math.random() * 3 + 1;
        
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }, []);

  const applySparkleEffect = useCallback((
    ctx: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
    effect: EffectData
  ) => {
    const sparkleCount = Math.floor((effect.properties.intensity / 100) * 30);
    const baseSize = effect.properties.size / 100;
    
    for (let i = 0; i < sparkleCount; i++) {
      const x = Math.random() * canvas.width;
      const y = Math.random() * canvas.height;
      const size = (Math.random() * 3 + 1) * baseSize;
      
      ctx.fillStyle = effect.properties.color || '#ffffff';
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
      
      // Add star sparkle effect
      ctx.strokeStyle = effect.properties.color || '#ffffff';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x - size, y);
      ctx.lineTo(x + size, y);
      ctx.moveTo(x, y - size);
      ctx.lineTo(x, y + size);
      ctx.stroke();
    }
  }, []);

  const fitImageToCanvas = useCallback((imageUrl: string) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    
    img.onload = () => {
      // Clear and redraw at fit-to-screen size
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    };

    img.src = imageUrl;
  }, [canvasRef]);

  const saveCanvasState = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return null;

    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    return ctx.getImageData(0, 0, canvas.width, canvas.height);
  }, [canvasRef]);

  const restoreCanvasState = useCallback((imageData: ImageData) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.putImageData(imageData, 0, 0);
  }, [canvasRef]);

  return {
    drawImageWithEffects,
    fitImageToCanvas,
    saveCanvasState,
    restoreCanvasState,
  };
}
