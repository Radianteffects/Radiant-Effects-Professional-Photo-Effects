import { useCallback, useRef } from 'react';
import { type EffectData } from '@shared/schema';

// Add hash function to string prototype for deterministic randomness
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
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash);
};

export function useCanvas() {
  const canvasStatesRef = useRef<ImageData[]>([]);

  const saveCanvasState = useCallback((canvas: HTMLCanvasElement) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    canvasStatesRef.current.push(imageData);
    
    // Keep only last 20 states to prevent memory issues
    if (canvasStatesRef.current.length > 20) {
      canvasStatesRef.current.shift();
    }
  }, []);

  const restoreCanvasState = useCallback((canvas: HTMLCanvasElement) => {
    const ctx = canvas.getContext('2d');
    if (!ctx || canvasStatesRef.current.length === 0) return false;
    
    const previousState = canvasStatesRef.current.pop();
    if (previousState) {
      ctx.putImageData(previousState, 0, 0);
      return true;
    }
    return false;
  }, []);

  const fitImageToCanvas = useCallback((image: HTMLImageElement, canvas: HTMLCanvasElement) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const canvasAspectRatio = canvas.width / canvas.height;
    const imageAspectRatio = image.width / image.height;

    let drawWidth, drawHeight, offsetX, offsetY;

    if (imageAspectRatio > canvasAspectRatio) {
      // Image is wider than canvas
      drawWidth = canvas.width;
      drawHeight = canvas.width / imageAspectRatio;
      offsetX = 0;
      offsetY = (canvas.height - drawHeight) / 2;
    } else {
      // Image is taller than canvas
      drawWidth = canvas.height * imageAspectRatio;
      drawHeight = canvas.height;
      offsetX = (canvas.width - drawWidth) / 2;
      offsetY = 0;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, offsetX, offsetY, drawWidth, drawHeight);
  }, []);

  // Basic particle effect
  const applyAnimatedParticleEffect = useCallback((ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, effect: EffectData, timestamp: number) => {
    const particleCount = Math.floor(((effect.properties.particleCount || 100) * (effect.properties.intensity || 80)) / 10000);
    const baseSize = (effect.properties.size || 8) / 4;
    const speed = (effect.properties.speed || 0.5) * 0.001;
    const sparkleColor = effect.properties.sparkleColor || '#FFD700';
    
    const seed = effect.id ? effect.id.hashCode() : 12345;
    
    for (let i = 0; i < particleCount; i++) {
      const particleSeed = seed + i;
      const baseX = (Math.sin(particleSeed) * 0.5 + 0.5) * canvas.width;
      const baseY = (Math.cos(particleSeed * 1.3) * 0.5 + 0.5) * canvas.height;
      
      const x = baseX + Math.sin(timestamp * speed + i * 0.1) * 20;
      const y = baseY + Math.cos(timestamp * speed * 0.7 + i * 0.15) * 15;
      
      const twinklePhase = (timestamp * 0.004 + i * 0.5) % (Math.PI * 2);
      const twinkle = 0.4 + Math.sin(twinklePhase) * 0.6;
      const size = baseSize * twinkle;
      
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, size * 2);
      gradient.addColorStop(0, `${sparkleColor}${Math.floor(twinkle * 255).toString(16).padStart(2, '0')}`);
      gradient.addColorStop(1, 'transparent');
      
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }
  }, []);

  // Diamond Sparkle Effect
  const applyDiamondSparkleEffect = useCallback((ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, effect: EffectData, timestamp: number) => {
    const particleCount = Math.floor(((effect.properties.particleCount || 100) * (effect.properties.intensity || 80)) / 10000);
    const baseSize = (effect.properties.size || 12) / 4;
    const speed = (effect.properties.speed || 0.5) * 0.001;
    const sparkleColor = effect.properties.sparkleColor || '#FFD700';
    
    const seed = effect.id ? effect.id.hashCode() : 12345;
    
    for (let i = 0; i < particleCount; i++) {
      const particleSeed = seed + i;
      const baseX = (Math.sin(particleSeed) * 0.5 + 0.5) * canvas.width;
      const baseY = (Math.cos(particleSeed * 1.3) * 0.5 + 0.5) * canvas.height;
      
      const x = baseX + Math.sin(timestamp * speed + i * 0.1) * 20;
      const y = baseY + Math.cos(timestamp * speed * 0.7 + i * 0.15) * 15;
      
      const twinklePhase = (timestamp * 0.004 + i * 0.5) % (Math.PI * 2);
      const twinkle = 0.4 + Math.sin(twinklePhase) * 0.6;
      const size = baseSize * twinkle;
      
      // Diamond sparkle with multiple facets
      const facets = 4;
      for (let facet = 0; facet < facets; facet++) {
        const angle = (facet / facets) * Math.PI * 2;
        const facetLength = size * (1.5 + twinkle);
        
        ctx.strokeStyle = `${sparkleColor}${Math.floor(twinkle * 255).toString(16).padStart(2, '0')}`;
        ctx.lineWidth = Math.max(1, size * 0.3);
        
        ctx.beginPath();
        ctx.moveTo(x - facetLength * Math.cos(angle), y - facetLength * Math.sin(angle));
        ctx.lineTo(x + facetLength * Math.cos(angle), y + facetLength * Math.sin(angle));
        ctx.stroke();
      }
      
      // Central diamond
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, size * 2);
      gradient.addColorStop(0, `${sparkleColor}${Math.floor(twinkle * 255).toString(16).padStart(2, '0')}`);
      gradient.addColorStop(1, 'transparent');
      
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }
  }, []);

  // Silver Dust Effect
  const applySilverSparkleEffect = useCallback((ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, effect: EffectData, timestamp: number) => {
    const particleCount = Math.floor(((effect.properties.particleCount || 200) * (effect.properties.intensity || 70)) / 10000);
    const baseSize = (effect.properties.size || 6) / 6;
    const speed = (effect.properties.speed || 0.4) * 0.001;
    const sparkleColor = effect.properties.sparkleColor || '#C0C0C0';
    
    const seed = effect.id ? effect.id.hashCode() : 54321;
    
    for (let i = 0; i < particleCount; i++) {
      const particleSeed = seed + i;
      const baseX = (Math.sin(particleSeed * 0.8) * 0.5 + 0.5) * canvas.width;
      const baseY = (Math.cos(particleSeed * 1.1) * 0.5 + 0.5) * canvas.height;
      
      const x = baseX + Math.sin(timestamp * speed + i * 0.2) * 15;
      const y = baseY + Math.cos(timestamp * speed * 0.9 + i * 0.1) * 10;
      
      const dustPhase = (timestamp * 0.003 + i * 0.3) % (Math.PI * 2);
      const dust = 0.3 + Math.sin(dustPhase) * 0.7;
      const size = baseSize * dust;
      
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, size * 3);
      gradient.addColorStop(0, `${sparkleColor}${Math.floor(dust * 200).toString(16).padStart(2, '0')}`);
      gradient.addColorStop(0.7, `${sparkleColor}60`);
      gradient.addColorStop(1, 'transparent');
      
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }
  }, []);

  // Snow Effect for Winter category
  const applySnowEffect = useCallback((ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, effect: EffectData, timestamp: number) => {
    const particleCount = Math.floor(((effect.properties.particleCount || 150) * (effect.properties.intensity || 80)) / 10000);
    const baseSize = (effect.properties.size || 8) / 4;
    const speed = (effect.properties.speed || 0.4) * 0.001;
    const sparkleColor = effect.properties.sparkleColor || '#F0F8FF';
    
    const seed = effect.id ? effect.id.hashCode() : 11111;
    
    for (let i = 0; i < particleCount; i++) {
      const particleSeed = seed + i;
      const baseX = (Math.sin(particleSeed * 0.6) * 0.5 + 0.5) * canvas.width;
      const baseY = (Math.cos(particleSeed * 0.9) * 0.5 + 0.5) * canvas.height;
      
      // Falling snow motion
      const fallSpeed = speed * 800;
      const x = baseX + Math.sin(timestamp * speed + i * 0.1) * 8;
      const y = (baseY + (timestamp * fallSpeed + i * 100) % (canvas.height + 100)) % (canvas.height + 100) - 50;
      
      const snowPhase = (timestamp * 0.002 + i * 0.4) % (Math.PI * 2);
      const snow = 0.5 + Math.sin(snowPhase) * 0.5;
      const size = baseSize * snow;
      
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, size * 2);
      gradient.addColorStop(0, `${sparkleColor}${Math.floor(snow * 220).toString(16).padStart(2, '0')}`);
      gradient.addColorStop(1, 'transparent');
      
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }
  }, []);

  // Colored Glitter Effects  
  const applyColoredGlitterEffect = useCallback((ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, effect: EffectData, timestamp: number, color: string) => {
    const particleCount = Math.floor(((effect.properties.particleCount || 120) * (effect.properties.intensity || 85)) / 10000);
    const baseSize = (effect.properties.size || 10) / 5;
    const speed = (effect.properties.speed || 0.6) * 0.001;
    
    const seed = effect.id ? effect.id.hashCode() : 33333;
    
    for (let i = 0; i < particleCount; i++) {
      const particleSeed = seed + i;
      const baseX = (Math.sin(particleSeed * 0.7) * 0.5 + 0.5) * canvas.width;
      const baseY = (Math.cos(particleSeed * 1.2) * 0.5 + 0.5) * canvas.height;
      
      const x = baseX + Math.sin(timestamp * speed + i * 0.15) * 25;
      const y = baseY + Math.cos(timestamp * speed * 0.8 + i * 0.2) * 18;
      
      const glitterPhase = (timestamp * 0.005 + i * 0.6) % (Math.PI * 2);
      const glitter = 0.4 + Math.sin(glitterPhase) * 0.6;
      const size = baseSize * glitter;
      
      // Multi-ray sparkle
      const rays = 6;
      for (let ray = 0; ray < rays; ray++) {
        const angle = (ray / rays) * Math.PI * 2 + timestamp * 0.001;
        const rayLength = size * (1 + glitter);
        
        ctx.strokeStyle = `${color}${Math.floor(glitter * 200).toString(16).padStart(2, '0')}`;
        ctx.lineWidth = Math.max(0.5, size * 0.2);
        
        ctx.beginPath();
        ctx.moveTo(x - rayLength * Math.cos(angle), y - rayLength * Math.sin(angle));
        ctx.lineTo(x + rayLength * Math.cos(angle), y + rayLength * Math.sin(angle));
        ctx.stroke();
      }
      
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, size * 1.5);
      gradient.addColorStop(0, `${color}${Math.floor(glitter * 255).toString(16).padStart(2, '0')}`);
      gradient.addColorStop(1, 'transparent');
      
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }
  }, []);

  // Helper function to get effect color
  const getEffectColor = (effect: EffectData) => {
    return effect.properties.sparkleColor || '#FFD700';
  };

  // Rainbow Glitter Effect
  const applyRainbowGlitterEffect = useCallback((ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, effect: EffectData, timestamp: number) => {
    const particleCount = Math.floor(((effect.properties.particleCount || 120) * (effect.properties.intensity || 85)) / 10000);
    const baseSize = (effect.properties.size || 10) / 5;
    const speed = (effect.properties.speed || 0.6) * 0.001;
    
    const seed = effect.id ? effect.id.hashCode() : 44444;
    const rainbowColors = ['#ff0000', '#ff8000', '#ffff00', '#00ff00', '#0080ff', '#8000ff'];
    
    for (let i = 0; i < particleCount; i++) {
      const particleSeed = seed + i;
      const baseX = (Math.sin(particleSeed * 0.7) * 0.5 + 0.5) * canvas.width;
      const baseY = (Math.cos(particleSeed * 1.2) * 0.5 + 0.5) * canvas.height;
      
      const x = baseX + Math.sin(timestamp * speed + i * 0.15) * 25;
      const y = baseY + Math.cos(timestamp * speed * 0.8 + i * 0.2) * 18;
      
      const glitterPhase = (timestamp * 0.005 + i * 0.6) % (Math.PI * 2);
      const glitter = 0.4 + Math.sin(glitterPhase) * 0.6;
      const size = baseSize * glitter;
      
      const colorIndex = Math.floor((timestamp * 0.002 + i * 0.3) % rainbowColors.length);
      const color = rainbowColors[colorIndex];
      
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, size * 2);
      gradient.addColorStop(0, `${color}${Math.floor(glitter * 255).toString(16).padStart(2, '0')}`);
      gradient.addColorStop(1, 'transparent');
      
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
      
      // Rainbow sparkle rays
      const rays = 4;
      for (let ray = 0; ray < rays; ray++) {
        const angle = (ray / rays) * Math.PI * 2 + timestamp * 0.001;
        const rayLength = size * (1.5 + glitter);
        
        ctx.strokeStyle = `${color}${Math.floor(glitter * 180).toString(16).padStart(2, '0')}`;
        ctx.lineWidth = Math.max(0.5, size * 0.25);
        
        ctx.beginPath();
        ctx.moveTo(x - rayLength * Math.cos(angle), y - rayLength * Math.sin(angle));
        ctx.lineTo(x + rayLength * Math.cos(angle), y + rayLength * Math.sin(angle));
        ctx.stroke();
      }
    }
  }, []);

  // Rose Gold Shimmer Effect
  const applyRoseGoldShimmerEffect = useCallback((ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, effect: EffectData, timestamp: number) => {
    const particleCount = Math.floor(((effect.properties.particleCount || 140) * (effect.properties.intensity || 90)) / 10000);
    const baseSize = (effect.properties.size || 8) / 4;
    const speed = (effect.properties.speed || 0.4) * 0.001;
    
    // Rose gold color palette
    const roseGoldColors = ['#E8B4B8', '#D4A574', '#C9A96E', '#B76E79', '#E2A478'];
    const seed = effect.id ? effect.id.hashCode() : 55555;
    
    for (let i = 0; i < particleCount; i++) {
      const particleSeed = seed + i;
      const baseX = (Math.sin(particleSeed * 0.8) * 0.5 + 0.5) * canvas.width;
      const baseY = (Math.cos(particleSeed * 1.1) * 0.5 + 0.5) * canvas.height;
      
      // Gentle floating motion
      const x = baseX + Math.sin(timestamp * speed + i * 0.12) * 18;
      const y = baseY + Math.cos(timestamp * speed * 0.6 + i * 0.18) * 12;
      
      const shimmerPhase = (timestamp * 0.003 + i * 0.4) % (Math.PI * 2);
      const shimmer = 0.3 + Math.sin(shimmerPhase) * 0.7;
      const size = baseSize * (0.8 + shimmer * 0.4);
      
      // Color variation for organic feel
      const colorIndex = Math.floor((i * 0.3 + timestamp * 0.0005) % roseGoldColors.length);
      const baseColor = roseGoldColors[colorIndex];
      
      // Main rose gold particle
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, size * 3);
      gradient.addColorStop(0, `${baseColor}${Math.floor(shimmer * 255).toString(16).padStart(2, '0')}`);
      gradient.addColorStop(0.4, `${baseColor}${Math.floor(shimmer * 180).toString(16).padStart(2, '0')}`);
      gradient.addColorStop(0.8, `${baseColor}${Math.floor(shimmer * 100).toString(16).padStart(2, '0')}`);
      gradient.addColorStop(1, 'transparent');
      
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
      
      // Elegant shimmer rays for brighter particles
      if (shimmer > 0.6) {
        const rays = 6;
        for (let ray = 0; ray < rays; ray++) {
          const angle = (ray / rays) * Math.PI * 2 + timestamp * 0.0008;
          const rayLength = size * (1.2 + shimmer * 0.8);
          
          ctx.strokeStyle = `#F4E4BC${Math.floor(shimmer * 150).toString(16).padStart(2, '0')}`;
          ctx.lineWidth = Math.max(0.3, size * 0.15);
          
          ctx.beginPath();
          ctx.moveTo(x - rayLength * Math.cos(angle), y - rayLength * Math.sin(angle));
          ctx.lineTo(x + rayLength * Math.cos(angle), y + rayLength * Math.sin(angle));
          ctx.stroke();
        }
        
        // Soft golden center highlight
        const centerGradient = ctx.createRadialGradient(x, y, 0, x, y, size * 0.8);
        centerGradient.addColorStop(0, `#F5E6D3${Math.floor(shimmer * 200).toString(16).padStart(2, '0')}`);
        centerGradient.addColorStop(1, 'transparent');
        
        ctx.fillStyle = centerGradient;
        ctx.beginPath();
        ctx.arc(x, y, size * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }, []);

  // Winter Frost Effect
  const applyWinterFrostEffect = useCallback((ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, effect: EffectData, timestamp: number) => {
    const intensity = (effect.properties.intensity || 75) / 100;
    const crystallization = (effect.properties.crystallization || 85) / 100;
    
    // Edge frost pattern
    const frostGradient = ctx.createRadialGradient(
      canvas.width / 2, canvas.height / 2, 0,
      canvas.width / 2, canvas.height / 2, Math.max(canvas.width, canvas.height) * 0.8
    );
    frostGradient.addColorStop(0, 'transparent');
    frostGradient.addColorStop(0.6, `rgba(200, 220, 255, ${intensity * 0.1})`);
    frostGradient.addColorStop(1, `rgba(255, 255, 255, ${intensity * 0.4})`);
    
    ctx.fillStyle = frostGradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Frost crystal formations
    const crystalCount = Math.floor(crystallization * 100);
    const seed = effect.id ? effect.id.hashCode() : 66666;
    
    for (let i = 0; i < crystalCount; i++) {
      const particleSeed = seed + i;
      const x = (Math.sin(particleSeed * 0.6) * 0.5 + 0.5) * canvas.width;
      const y = (Math.cos(particleSeed * 1.3) * 0.5 + 0.5) * canvas.height;
      
      const crystalSize = 1 + (particleSeed % 4);
      const branches = 4 + (particleSeed % 4);
      
      ctx.strokeStyle = `rgba(230, 240, 255, ${intensity * 0.6})`;
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      
      for (let branch = 0; branch < branches; branch++) {
        const angle = (branch / branches) * Math.PI * 2;
        const length = crystalSize * (3 + Math.sin(timestamp * 0.002 + i * 0.1));
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(angle) * length, y + Math.sin(angle) * length);
        
        // Sub-branches
        const subX = x + Math.cos(angle) * length * 0.7;
        const subY = y + Math.sin(angle) * length * 0.7;
        ctx.moveTo(subX, subY);
        ctx.lineTo(subX + Math.cos(angle + 0.5) * length * 0.3, subY + Math.sin(angle + 0.5) * length * 0.3);
        ctx.moveTo(subX, subY);
        ctx.lineTo(subX + Math.cos(angle - 0.5) * length * 0.3, subY + Math.sin(angle - 0.5) * length * 0.3);
      }
      ctx.stroke();
    }
  }, []);

  // Ice Crystals Effect
  const applyIceCrystalsEffect = useCallback((ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, effect: EffectData, timestamp: number) => {
    const particleCount = Math.floor(((effect.properties.particleCount || 80) * (effect.properties.intensity || 85)) / 10000);
    const baseSize = (effect.properties.size || 10) / 3;
    const speed = (effect.properties.speed || 0.2) * 0.001;
    
    const seed = effect.id ? effect.id.hashCode() : 77777;
    
    for (let i = 0; i < particleCount; i++) {
      const particleSeed = seed + i;
      const x = (Math.sin(particleSeed * 0.5) * 0.5 + 0.5) * canvas.width;
      const y = (Math.cos(particleSeed * 1.1) * 0.5 + 0.5) * canvas.height;
      
      const crystalSize = baseSize + (particleSeed % 5);
      const rotation = timestamp * (speed + (particleSeed % 3) * 0.0001);
      
      // Hexagonal ice crystal structure
      ctx.strokeStyle = `rgba(200, 230, 255, ${(effect.properties.intensity || 85) / 100})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      
      const sides = 6;
      for (let side = 0; side < sides; side++) {
        const angle = (side / sides) * Math.PI * 2 + rotation;
        const x1 = x + Math.cos(angle) * crystalSize;
        const y1 = y + Math.sin(angle) * crystalSize;
        
        if (side === 0) {
          ctx.moveTo(x1, y1);
        } else {
          ctx.lineTo(x1, y1);
        }
      }
      ctx.closePath();
      ctx.stroke();
      
      // Inner hexagon details
      ctx.beginPath();
      for (let side = 0; side < sides; side++) {
        const angle = (side / sides) * Math.PI * 2 + rotation;
        const x1 = x + Math.cos(angle) * crystalSize * 0.5;
        const y1 = y + Math.sin(angle) * crystalSize * 0.5;
        
        if (side === 0) {
          ctx.moveTo(x1, y1);
        } else {
          ctx.lineTo(x1, y1);
        }
      }
      ctx.closePath();
      ctx.stroke();
      
      // Radiating lines from center
      for (let spoke = 0; spoke < sides; spoke++) {
        const angle = (spoke / sides) * Math.PI * 2 + rotation;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(angle) * crystalSize, y + Math.sin(angle) * crystalSize);
        ctx.stroke();
      }
    }
  }, []);

  // Blizzard Effect
  const applyBlizzardEffect = useCallback((ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, effect: EffectData, timestamp: number) => {
    const particleCount = Math.floor(((effect.properties.particleCount || 300) * (effect.properties.intensity || 90)) / 10000);
    const baseSize = (effect.properties.size || 4) / 6;
    const speed = (effect.properties.speed || 1.2) * 0.001;
    
    const seed = effect.id ? effect.id.hashCode() : 88888;
    
    for (let i = 0; i < particleCount; i++) {
      const particleSeed = seed + i;
      const baseX = (Math.sin(particleSeed * 0.4) * 0.5 + 0.5) * canvas.width;
      const baseY = (Math.cos(particleSeed * 0.7) * 0.5 + 0.5) * canvas.height;
      
      // Intense blizzard motion
      const windForce = Math.sin(timestamp * speed * 2 + i * 0.05) * 60;
      const fallSpeed = speed * 1200;
      const x = (baseX + windForce + (timestamp * speed * 300 + i * 50) % (canvas.width + 200)) % (canvas.width + 200) - 100;
      const y = (baseY + (timestamp * fallSpeed + i * 100) % (canvas.height + 200)) % (canvas.height + 200) - 100;
      
      if (x > -50 && x < canvas.width + 50 && y > -50 && y < canvas.height + 50) {
        const snowPhase = (timestamp * 0.004 + i * 0.2) % (Math.PI * 2);
        const snow = 0.4 + Math.sin(snowPhase) * 0.6;
        const size = baseSize * (0.5 + snow);
        
        // Blurred snow for storm effect
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, size * 4);
        gradient.addColorStop(0, `rgba(255, 255, 255, ${snow * 0.8})`);
        gradient.addColorStop(0.5, `rgba(240, 248, 255, ${snow * 0.4})`);
        gradient.addColorStop(1, 'transparent');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
        
        // Motion blur streaks
        if (Math.abs(windForce) > 30) {
          ctx.strokeStyle = `rgba(255, 255, 255, ${snow * 0.3})`;
          ctx.lineWidth = size * 0.5;
          ctx.beginPath();
          ctx.moveTo(x - windForce * 0.3, y);
          ctx.lineTo(x + windForce * 0.3, y);
          ctx.stroke();
        }
      }
    }
  }, []);

  // Frozen Breath Effect
  const applyFrozenBreathEffect = useCallback((ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, effect: EffectData, timestamp: number) => {
    const intensity = (effect.properties.intensity || 70) / 100;
    const coolness = (effect.properties.coolness || 80) / 100;
    const brightness = effect.properties.brightness || 1.1;
    
    // Cool blue overlay
    ctx.globalCompositeOperation = 'overlay';
    ctx.fillStyle = `rgba(173, 216, 230, ${intensity * coolness * 0.3})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Brightness adjustment
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = `rgba(255, 255, 255, ${(brightness - 1) * 0.2})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.globalCompositeOperation = 'source-over';
  }, []);

  // Basic effects for fallback
  const applyAnimatedGlowEffect = useCallback((ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, effect: EffectData, timestamp: number) => {
    const intensity = (effect.properties.intensity || 50) / 100;
    const glowPulse = 0.5 + 0.5 * Math.sin(timestamp * 0.003);
    
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = `rgba(255, 215, 0, ${intensity * glowPulse * 0.1})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = 'source-over';
  }, []);

  const applyFilterEffect = useCallback((ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, effect: EffectData) => {
    const intensity = (effect.properties.intensity || 50) / 100;
    ctx.fillStyle = `rgba(0, 0, 0, ${intensity * 0.2})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  const applyOverlayEffect = useCallback((ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, effect: EffectData) => {
    const intensity = (effect.properties.intensity || 50) / 100;
    ctx.fillStyle = `rgba(255, 255, 255, ${intensity * 0.1})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  const drawImageWithEffects = useCallback((
    canvas: HTMLCanvasElement,
    image: HTMLImageElement,
    effects: EffectData[]
  ) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas and draw base image
    fitImageToCanvas(image, canvas);

    // Apply each effect
    effects.forEach(effect => {
      const timestamp = performance.now();
      
      switch (effect.type) {
        case 'particle':
          // Handle all particle effects based on effect name
          const effectColor = getEffectColor(effect);
          
          if (effect.name === 'Golden Rain') {
            applyColoredGlitterEffect(ctx, canvas, effect, timestamp, effectColor);
          } else if (effect.name === 'Diamond Sparkle') {
            applyColoredGlitterEffect(ctx, canvas, effect, timestamp, effectColor);
          } else if (effect.name === 'Silver Dust') {
            applyColoredGlitterEffect(ctx, canvas, effect, timestamp, effectColor);
          } else if (effect.name === 'Snowfall') {
            applyColoredGlitterEffect(ctx, canvas, effect, timestamp, effectColor);
          } else if (effect.name === 'Winter Frost') {
            applyWinterFrostEffect(ctx, canvas, effect, timestamp);
          } else if (effect.name === 'Ice Crystals') {
            applyIceCrystalsEffect(ctx, canvas, effect, timestamp);
          } else if (effect.name === 'Blizzard') {
            applyColoredGlitterEffect(ctx, canvas, effect, timestamp, effectColor);
          } else if (effect.name === 'Frozen Breath') {
            applyFrozenBreathEffect(ctx, canvas, effect, timestamp);
          } else if (effect.name === 'Rainbow Sparkles') {
            applyRainbowGlitterEffect(ctx, canvas, effect, timestamp);
          } else if (effect.name === 'Rose Gold Shimmer') {
            applyRoseGoldShimmerEffect(ctx, canvas, effect, timestamp);
          } else {
            applyColoredGlitterEffect(ctx, canvas, effect, timestamp, effectColor);
          }
          break;
        case 'glow':
          applyAnimatedGlowEffect(ctx, canvas, effect, timestamp);
          break;
        case 'filter':
          if (effect.name === 'Frozen Breath') {
            applyFrozenBreathEffect(ctx, canvas, effect, timestamp);
          } else {
            applyFilterEffect(ctx, canvas, effect);
          }
          break;
        case 'overlay':
          applyOverlayEffect(ctx, canvas, effect);
          break;
        default:
          applyAnimatedParticleEffect(ctx, canvas, effect, timestamp);
      }
    });
  }, [fitImageToCanvas, applyAnimatedParticleEffect, getEffectColor, applySnowEffect, applyWinterFrostEffect, applyIceCrystalsEffect, applyBlizzardEffect, applyFrozenBreathEffect, applyColoredGlitterEffect, applyRainbowGlitterEffect, applyRoseGoldShimmerEffect, applyAnimatedGlowEffect, applyFilterEffect, applyOverlayEffect]);

  return {
    drawImageWithEffects,
    fitImageToCanvas,
    saveCanvasState,
    restoreCanvasState,
  };
}