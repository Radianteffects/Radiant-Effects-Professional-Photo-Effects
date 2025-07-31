import { useCallback, useRef } from "react";
import type { EffectData } from "@shared/schema";

// Helper function for consistent random seed
declare global {
  interface String {
    hashCode(): number;
  }
}

String.prototype.hashCode = function() {
  let hash = 0;
  for (let i = 0; i < this.length; i++) {
    const char = this.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return Math.abs(hash);
};

export function useCanvas(canvasRef: React.RefObject<HTMLCanvasElement>) {
  const imageCache = useRef<HTMLImageElement | null>(null);
  const animationRef = useRef<number | null>(null);
  const timeRef = useRef<number>(0);

  const drawImageWithEffects = useCallback((imageUrl: string, effects: EffectData[]) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    
    img.onload = () => {
      imageCache.current = img;
      
      // Start animation loop for dynamic effects
      const animate = (timestamp: number) => {
        timeRef.current = timestamp;
        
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
        
        // Apply effects with animation
        effects.forEach(effect => {
          applyAnimatedEffect(ctx, canvas, effect, timestamp);
        });
        
        // Continue animation if effects require it
        if (effects.some(effect => ['particle', 'glow', 'sparkle'].includes(effect.type))) {
          animationRef.current = requestAnimationFrame(animate);
        }
      };
      
      // Cancel previous animation
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      
      // Start new animation
      animate(0);
    };

    img.src = imageUrl;
  }, [canvasRef]);

  const applyAnimatedEffect = useCallback((
    ctx: CanvasRenderingContext2D, 
    canvas: HTMLCanvasElement, 
    effect: EffectData,
    timestamp: number
  ) => {
    ctx.save();
    
    // Set global alpha based on effect opacity
    ctx.globalAlpha = effect.properties.opacity / 100;
    
    switch (effect.type) {
      case 'particle':
        applyAnimatedParticleEffect(ctx, canvas, effect, timestamp);
        break;
      case 'glow':
        applyAnimatedGlowEffect(ctx, canvas, effect, timestamp);
        break;
      case 'filter':
        applyFilterEffect(ctx, canvas, effect);
        break;
      case 'overlay':
        applyOverlayEffect(ctx, canvas, effect);
        break;
      default:
        // Generic sparkle effect
        applyAnimatedSparkleEffect(ctx, canvas, effect, timestamp);
    }
    
    ctx.restore();
  }, []);

  const applyEffect = useCallback((
    ctx: CanvasRenderingContext2D, 
    canvas: HTMLCanvasElement, 
    effect: EffectData
  ) => {
    applyAnimatedEffect(ctx, canvas, effect, 0);
  }, []);

  const applyAnimatedParticleEffect = useCallback((
    ctx: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
    effect: EffectData,
    timestamp: number
  ) => {
    const particleCount = Math.floor((effect.properties.intensity / 100) * 80);
    const baseSize = (effect.properties.size || 100) / 100;
    const speed = (effect.properties.speed || 5) / 10;
    
    // Create seed for consistent particle positions across frames
    const seed = effect.id ? effect.id.hashCode() : 12345;
    
    for (let i = 0; i < particleCount; i++) {
      // Use seeded random for consistent positioning
      const particleSeed = seed + i;
      const baseX = (Math.sin(particleSeed) * 0.5 + 0.5) * canvas.width;
      const baseY = (Math.cos(particleSeed * 1.3) * 0.5 + 0.5) * canvas.height;
      
      // Add movement based on timestamp
      const moveSpeed = speed * 0.001;
      const x = baseX + Math.sin(timestamp * moveSpeed + i * 0.1) * 20;
      const y = baseY + Math.cos(timestamp * moveSpeed * 0.7 + i * 0.15) * 15;
      
      // Animated size with pulse effect
      const pulsePhase = (timestamp * 0.003 + i * 0.2) % (Math.PI * 2);
      const sizePulse = 1 + Math.sin(pulsePhase) * 0.3;
      const size = (Math.random() * 4 + 3) * baseSize * sizePulse;
      
      // Animated opacity
      const opacityPhase = (timestamp * 0.002 + i * 0.3) % (Math.PI * 2);
      const opacity = 0.6 + Math.sin(opacityPhase) * 0.4;
      
      // Create animated gradient
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, size * 2);
      const color = effect.properties.color || '#ffd700';
      gradient.addColorStop(0, `${color}${Math.floor(opacity * 255).toString(16).padStart(2, '0')}`);
      gradient.addColorStop(0.7, `${color}40`);
      gradient.addColorStop(1, 'transparent');
      
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
      
      // Add sparkle cross effect
      if (opacity > 0.7) {
        ctx.strokeStyle = `${color}80`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x - size * 1.5, y);
        ctx.lineTo(x + size * 1.5, y);
        ctx.moveTo(x, y - size * 1.5);
        ctx.lineTo(x, y + size * 1.5);
        ctx.stroke();
      }
    }
  }, []);

  const applyParticleEffect = useCallback((
    ctx: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
    effect: EffectData
  ) => {
    applyAnimatedParticleEffect(ctx, canvas, effect, 0);
  }, []);

  const applyAnimatedGlowEffect = useCallback((
    ctx: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
    effect: EffectData,
    timestamp: number
  ) => {
    const baseIntensity = (effect.properties.intensity || 60) / 100;
    const glowSize = ((effect.properties.size || 120) / 100) * 200;
    
    // Animated intensity with breathing effect
    const breathPhase = (timestamp * 0.002) % (Math.PI * 2);
    const intensity = baseIntensity * (0.7 + Math.sin(breathPhase) * 0.3);
    
    // Multiple glow layers for depth
    const layers = 3;
    for (let layer = 0; layer < layers; layer++) {
      const centerX = canvas.width / 2 + Math.sin(timestamp * 0.001 + layer) * 10;
      const centerY = canvas.height / 2 + Math.cos(timestamp * 0.0008 + layer) * 8;
      
      const layerSize = glowSize * (1 - layer * 0.2);
      const layerIntensity = intensity * (1 - layer * 0.3);
      
      const gradient = ctx.createRadialGradient(
        centerX, centerY, 0,
        centerX, centerY, layerSize
      );
      
      const glowColor = effect.properties.color || '#b3e5fc';
      gradient.addColorStop(0, `${glowColor}${Math.floor(layerIntensity * 180).toString(16).padStart(2, '0')}`);
      gradient.addColorStop(0.6, `${glowColor}30`);
      gradient.addColorStop(1, 'transparent');
      
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
  }, []);

  const applyGlowEffect = useCallback((
    ctx: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
    effect: EffectData
  ) => {
    applyAnimatedGlowEffect(ctx, canvas, effect, 0);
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

  const applyAnimatedSparkleEffect = useCallback((
    ctx: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
    effect: EffectData,
    timestamp: number
  ) => {
    const sparkleCount = Math.floor(((effect.properties.intensity || 75) / 100) * 40);
    const baseSize = ((effect.properties.size || 100) / 100) * 2;
    const speed = ((effect.properties.speed || 5) / 10) * 0.001;
    
    // Create seed for consistent sparkle positions
    const seed = effect.id ? effect.id.hashCode() : 54321;
    
    for (let i = 0; i < sparkleCount; i++) {
      const sparkleSeed = seed + i * 17;
      const baseX = (Math.sin(sparkleSeed) * 0.5 + 0.5) * canvas.width;
      const baseY = (Math.cos(sparkleSeed * 1.7) * 0.5 + 0.5) * canvas.height;
      
      // Floating movement
      const x = baseX + Math.sin(timestamp * speed + i * 0.3) * 30;
      const y = baseY + Math.cos(timestamp * speed * 0.8 + i * 0.2) * 20;
      
      // Twinkling effect
      const twinklePhase = (timestamp * 0.004 + i * 0.5) % (Math.PI * 2);
      const twinkle = 0.3 + Math.sin(twinklePhase) * 0.7;
      const size = (Math.random() * 3 + 2) * baseSize * twinkle;
      
      // Color intensity based on twinkle
      const color = effect.properties.color || '#ffffff';
      const alpha = Math.floor(twinkle * 255).toString(16).padStart(2, '0');
      
      // Draw sparkle center
      ctx.fillStyle = `${color}${alpha}`;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
      
      // Draw animated star rays
      ctx.strokeStyle = `${color}${alpha}`;
      ctx.lineWidth = Math.max(1, size * 0.3);
      
      const rayLength = size * (2 + twinkle);
      const rotation = (timestamp * 0.001 + i * 0.1) % (Math.PI * 2);
      
      ctx.beginPath();
      // Horizontal ray
      ctx.moveTo(x - rayLength * Math.cos(rotation), y - rayLength * Math.sin(rotation));
      ctx.lineTo(x + rayLength * Math.cos(rotation), y + rayLength * Math.sin(rotation));
      // Vertical ray
      ctx.moveTo(x - rayLength * Math.cos(rotation + Math.PI/2), y - rayLength * Math.sin(rotation + Math.PI/2));
      ctx.lineTo(x + rayLength * Math.cos(rotation + Math.PI/2), y + rayLength * Math.sin(rotation + Math.PI/2));
      ctx.stroke();
      
      // Add smaller diagonal rays for bright sparkles
      if (twinkle > 0.7) {
        ctx.lineWidth = Math.max(0.5, size * 0.2);
        ctx.beginPath();
        const diagLength = rayLength * 0.7;
        ctx.moveTo(x - diagLength * Math.cos(rotation + Math.PI/4), y - diagLength * Math.sin(rotation + Math.PI/4));
        ctx.lineTo(x + diagLength * Math.cos(rotation + Math.PI/4), y + diagLength * Math.sin(rotation + Math.PI/4));
        ctx.moveTo(x - diagLength * Math.cos(rotation - Math.PI/4), y - diagLength * Math.sin(rotation - Math.PI/4));
        ctx.lineTo(x + diagLength * Math.cos(rotation - Math.PI/4), y + diagLength * Math.sin(rotation - Math.PI/4));
        ctx.stroke();
      }
    }
  }, []);

  const applySparkleEffect = useCallback((
    ctx: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
    effect: EffectData
  ) => {
    applyAnimatedSparkleEffect(ctx, canvas, effect, 0);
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
