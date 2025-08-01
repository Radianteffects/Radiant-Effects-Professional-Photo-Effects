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
      // Premium Effects
      case 'luxury-particle':
        applyLuxuryParticleEffect(ctx, canvas, effect, timestamp);
        break;
      case 'diamond-sparkle':
        applyDiamondSparkleEffect(ctx, canvas, effect, timestamp);
        break;
      case 'silver-sparkle':
        applySilverSparkleEffect(ctx, canvas, effect, timestamp);
        break;
      case 'metallic-glow':
        applyMetallicGlowEffect(ctx, canvas, effect, timestamp);
        break;
      case 'gold-leaf':
        applyGoldLeafEffect(ctx, canvas, effect, timestamp);
        break;
      case 'gold-glitter':
        applyGoldGlitterEffect(ctx, canvas, effect, timestamp);
        break;
      
      // Professional Effects
      case 'portrait-enhancement':
        applyPortraitEnhancementEffect(ctx, canvas, effect);
        break;
      case 'studio-lighting':
        applyStudioLightingEffect(ctx, canvas, effect, timestamp);
        break;
      case 'editorial-enhancement':
        applyEditorialEnhancementEffect(ctx, canvas, effect);
        break;
      
      // Quick Effect Filters
      case 'enhancement-filter':
        applyEnhancementFilter(ctx, canvas, effect);
        break;
      case 'vintage-filter':
        applyVintageFilter(ctx, canvas, effect);
        break;
      case 'glamour-filter':
        applyGlamourFilter(ctx, canvas, effect);
        break;
      case 'dreamy-filter':
        applyDreamyFilter(ctx, canvas, effect);
        break;
      case 'pop-art-filter':
        applyPopArtFilter(ctx, canvas, effect);
        break;
      case 'cyberpunk-filter':
        applyCyberpunkFilter(ctx, canvas, effect);
        break;
      
      // Glitter Effects
      case 'pink-glitter':
        applyColoredGlitterEffect(ctx, canvas, effect, timestamp, '#ff69b4');
        break;
      case 'blue-glitter':
        applyColoredGlitterEffect(ctx, canvas, effect, timestamp, '#1e90ff');
        break;
      case 'purple-glitter':
        applyColoredGlitterEffect(ctx, canvas, effect, timestamp, '#8a2be2');
        break;
      case 'rainbow-glitter':
        applyRainbowGlitterEffect(ctx, canvas, effect, timestamp);
        break;
      
      // Winter Effects
      case 'snow-effect':
        applySnowEffect(ctx, canvas, effect, timestamp);
        break;
      case 'frost-effect':
        applyFrostEffect(ctx, canvas, effect, timestamp);
        break;
      case 'ice-crystals':
        applyIceCrystalsEffect(ctx, canvas, effect, timestamp);
        break;
      
      // Cinematic Effects
      case 'cinematic-grade':
        applyCinematicGradeEffect(ctx, canvas, effect);
        break;
      case 'noir-filter':
        applyNoirFilterEffect(ctx, canvas, effect);
        break;
      case 'anamorphic-effect':
        applyAnamorphicEffect(ctx, canvas, effect, timestamp);
        break;
      
      // Artistic Effects
      case 'classical-painting':
        applyClassicalPaintingEffect(ctx, canvas, effect);
        break;
      case 'impressionist-filter':
        applyImpressionistEffect(ctx, canvas, effect, timestamp);
        break;
      
      // Luxury Effects
      case 'luxury-enhancement':
        applyLuxuryEnhancementEffect(ctx, canvas, effect, timestamp);
        break;
      case 'crystal-effect':
        applyCrystalEffect(ctx, canvas, effect, timestamp);
        break;
      
      // Fantasy Effects
      case 'magical-environment':
        applyMagicalEnvironmentEffect(ctx, canvas, effect, timestamp);
        break;
      case 'fire-magic':
        applyFireMagicEffect(ctx, canvas, effect, timestamp);
        break;
      case 'celestial-effect':
        applyCelestialEffect(ctx, canvas, effect, timestamp);
        break;
      
      // Legacy Effects and Default Particle Handler
      case 'particle':
        // Handle all particle effects based on effect name
        if (effect.name === 'Golden Rain') {
          applyColoredGlitterEffect(ctx, canvas, effect, timestamp, effect.properties.sparkleColor || '#FFA500');
        } else if (effect.name === 'Diamond Sparkle') {
          applyDiamondSparkleEffect(ctx, canvas, effect, timestamp);
        } else if (effect.name === 'Silver Dust') {
          applySilverSparkleEffect(ctx, canvas, effect, timestamp);
        } else if (effect.name === 'Snowfall') {
          applySnowEffect(ctx, canvas, effect, timestamp);
        } else if (effect.name === 'Rainbow Sparkles') {
          applyRainbowGlitterEffect(ctx, canvas, effect, timestamp);
        } else {
          applyAnimatedParticleEffect(ctx, canvas, effect, timestamp);
        }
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
        // Default to particle effect for unrecognized types
        applyAnimatedParticleEffect(ctx, canvas, effect, timestamp);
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

  // Premium Effects Implementation
  const applyLuxuryParticleEffect = useCallback((
    ctx: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
    effect: EffectData,
    timestamp: number
  ) => {
    const particleCount = Math.floor(((effect.properties.intensity || 95) / 100) * 120);
    const baseSize = ((effect.properties.size || 120) / 100) * 3;
    const brilliance = (effect.properties.brilliance || 85) / 100;
    
    for (let i = 0; i < particleCount; i++) {
      const seed = (effect.id ? effect.id.hashCode() : 12345) + i;
      const x = (Math.sin(seed) * 0.5 + 0.5) * canvas.width;
      const y = (Math.cos(seed * 1.3) * 0.5 + 0.5) * canvas.height;
      
      // Diamond-like brilliance with multiple facets
      const facets = 8;
      const size = baseSize * (0.8 + Math.sin(timestamp * 0.001 + i * 0.1) * 0.4);
      
      for (let facet = 0; facet < facets; facet++) {
        const angle = (facet / facets) * Math.PI * 2 + timestamp * 0.0005;
        const facetX = x + Math.cos(angle) * size * 0.3;
        const facetY = y + Math.sin(angle) * size * 0.3;
        
        const gradient = ctx.createRadialGradient(facetX, facetY, 0, facetX, facetY, size);
        gradient.addColorStop(0, `rgba(255, 255, 255, ${brilliance})`);
        gradient.addColorStop(0.3, `rgba(200, 200, 255, ${brilliance * 0.8})`);
        gradient.addColorStop(1, 'transparent');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(facetX, facetY, size * 0.7, 0, Math.PI * 2);
        ctx.fill();
      }
      
      // Central brilliant core
      const coreGradient = ctx.createRadialGradient(x, y, 0, x, y, size * 1.5);
      coreGradient.addColorStop(0, `rgba(255, 255, 255, ${brilliance * 1.2})`);
      coreGradient.addColorStop(0.2, `rgba(240, 240, 255, ${brilliance})`);
      coreGradient.addColorStop(1, 'transparent');
      
      ctx.fillStyle = coreGradient;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }
  }, []);

  const applyMetallicGlowEffect = useCallback((
    ctx: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
    effect: EffectData,
    timestamp: number
  ) => {
    const intensity = (effect.properties.intensity || 90) / 100;
    const size = ((effect.properties.size || 140) / 100) * 250;
    const reflection = (effect.properties.reflection || 80) / 100;
    
    // Multiple metallic layers for depth
    const layers = 5;
    for (let layer = 0; layer < layers; layer++) {
      const layerIntensity = intensity * (1 - layer * 0.15);
      const layerSize = size * (1 - layer * 0.1);
      
      const centerX = canvas.width / 2 + Math.sin(timestamp * 0.0008 + layer) * 15;
      const centerY = canvas.height / 2 + Math.cos(timestamp * 0.0006 + layer) * 10;
      
      const gradient = ctx.createRadialGradient(
        centerX, centerY, 0,
        centerX, centerY, layerSize
      );
      
      // Platinum metallic colors
      gradient.addColorStop(0, `rgba(238, 238, 246, ${layerIntensity * reflection})`);
      gradient.addColorStop(0.3, `rgba(220, 220, 235, ${layerIntensity * 0.8})`);
      gradient.addColorStop(0.6, `rgba(190, 190, 215, ${layerIntensity * 0.4})`);
      gradient.addColorStop(1, 'transparent');
      
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
  }, []);

  const applyStudioLightingEffect = useCallback((
    ctx: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
    effect: EffectData,
    timestamp: number
  ) => {
    const keyLight = (effect.properties.keyLight || 88) / 100;
    const fillLight = (effect.properties.fillLight || 65) / 100;
    const rimLight = (effect.properties.rimLight || 45) / 100;
    
    // Key light (main illumination)
    const keyGradient = ctx.createRadialGradient(
      canvas.width * 0.3, canvas.height * 0.2, 0,
      canvas.width * 0.3, canvas.height * 0.2, canvas.width * 0.8
    );
    keyGradient.addColorStop(0, `rgba(255, 248, 240, ${keyLight * 0.3})`);
    keyGradient.addColorStop(0.4, `rgba(255, 248, 240, ${keyLight * 0.15})`);
    keyGradient.addColorStop(1, 'transparent');
    
    ctx.fillStyle = keyGradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Fill light (shadow reduction)
    const fillGradient = ctx.createRadialGradient(
      canvas.width * 0.7, canvas.height * 0.6, 0,
      canvas.width * 0.7, canvas.height * 0.6, canvas.width * 0.6
    );
    fillGradient.addColorStop(0, `rgba(240, 248, 255, ${fillLight * 0.2})`);
    fillGradient.addColorStop(1, 'transparent');
    
    ctx.fillStyle = fillGradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Rim light (edge definition)
    const rimGradient = ctx.createLinearGradient(0, 0, canvas.width, 0);
    rimGradient.addColorStop(0, 'transparent');
    rimGradient.addColorStop(0.85, 'transparent');
    rimGradient.addColorStop(1, `rgba(255, 255, 255, ${rimLight * 0.4})`);
    
    ctx.fillStyle = rimGradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  const applyCinematicGradeEffect = useCallback((
    ctx: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
    effect: EffectData
  ) => {
    const intensity = (effect.properties.intensity || 90) / 100;
    const vignette = (effect.properties.vignette || 35) / 100;
    
    // Cinematic color grading overlay
    ctx.fillStyle = `rgba(255, 185, 120, ${intensity * 0.15})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Dramatic vignette
    const vignetteGradient = ctx.createRadialGradient(
      canvas.width / 2, canvas.height / 2, 0,
      canvas.width / 2, canvas.height / 2, Math.max(canvas.width, canvas.height) * 0.7
    );
    vignetteGradient.addColorStop(0, 'transparent');
    vignetteGradient.addColorStop(0.6, 'transparent');
    vignetteGradient.addColorStop(1, `rgba(0, 0, 0, ${vignette})`);
    
    ctx.fillStyle = vignetteGradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  const applyMagicalEnvironmentEffect = useCallback((
    ctx: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
    effect: EffectData,
    timestamp: number
  ) => {
    const mysticalGlow = (effect.properties.mysticalGlow || 80) / 100;
    const fairyDust = (effect.properties.fairyDust || 75) / 100;
    const enchantment = (effect.properties.enchantment || 90) / 100;
    
    // Mystical aura
    const auraGradient = ctx.createRadialGradient(
      canvas.width / 2, canvas.height / 2, 0,
      canvas.width / 2, canvas.height / 2, canvas.width * 0.8
    );
    const auraColor = effect.properties.magicAura || '#9c27b0';
    auraGradient.addColorStop(0, `${auraColor}${Math.floor(mysticalGlow * 100).toString(16).padStart(2, '0')}`);
    auraGradient.addColorStop(0.5, `${auraColor}40`);
    auraGradient.addColorStop(1, 'transparent');
    
    ctx.fillStyle = auraGradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Floating fairy dust particles
    const dustCount = Math.floor(fairyDust * 60);
    for (let i = 0; i < dustCount; i++) {
      const x = (Math.sin(timestamp * 0.0008 + i * 0.5) * 0.5 + 0.5) * canvas.width;
      const y = (Math.cos(timestamp * 0.0006 + i * 0.3) * 0.5 + 0.5) * canvas.height;
      const size = Math.sin(timestamp * 0.003 + i) * 2 + 3;
      
      const dustGradient = ctx.createRadialGradient(x, y, 0, x, y, size);
      dustGradient.addColorStop(0, `rgba(255, 255, 255, ${enchantment})`);
      dustGradient.addColorStop(1, 'transparent');
      
      ctx.fillStyle = dustGradient;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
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

  // Additional Premium Effects (continued)
  const applyGoldLeafEffect = useCallback((ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, effect: EffectData, timestamp: number) => {
    const intensity = (effect.properties.intensity || 85) / 100;
    const karat = effect.properties.karat || 24;
    const leafCount = Math.floor(intensity * 40);
    
    for (let i = 0; i < leafCount; i++) {
      const seed = (effect.id ? effect.id.hashCode() : 54321) + i;
      const x = (Math.sin(seed * 0.7) * 0.5 + 0.5) * canvas.width;
      const y = (Math.cos(seed * 1.1) * 0.5 + 0.5) * canvas.height;
      
      const shimmer = Math.sin(timestamp * 0.002 + i * 0.3) * 0.5 + 0.5;
      const goldIntensity = (karat / 24) * shimmer;
      
      const leafGradient = ctx.createRadialGradient(x, y, 0, x, y, 8);
      leafGradient.addColorStop(0, `rgba(255, 215, 0, ${goldIntensity})`);
      leafGradient.addColorStop(0.5, `rgba(255, 193, 7, ${goldIntensity * 0.8})`);
      leafGradient.addColorStop(1, 'transparent');
      
      ctx.fillStyle = leafGradient;
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }, []);

  const applyPortraitEnhancementEffect = useCallback((ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, effect: EffectData) => {
    const skinSmoothing = (effect.properties.skinSmoothing || 80) / 100;
    const eyeEnhancement = (effect.properties.eyeEnhancement || 85) / 100;
    
    ctx.fillStyle = `rgba(255, 240, 230, ${skinSmoothing * 0.1})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    const eyeGradient = ctx.createRadialGradient(
      canvas.width * 0.5, canvas.height * 0.4, 0,
      canvas.width * 0.5, canvas.height * 0.4, canvas.width * 0.2
    );
    eyeGradient.addColorStop(0, `rgba(255, 255, 255, ${eyeEnhancement * 0.2})`);
    eyeGradient.addColorStop(1, 'transparent');
    
    ctx.fillStyle = eyeGradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  const applyCrystalEffect = useCallback((ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, effect: EffectData, timestamp: number) => {
    const brilliance = (effect.properties.brilliance || 88) / 100;
    const clarity = (effect.properties.clarity || 95) / 100;
    const crystalCount = Math.floor(brilliance * 30);
    
    for (let i = 0; i < crystalCount; i++) {
      const seed = (effect.id ? effect.id.hashCode() : 98765) + i;
      const x = (Math.sin(seed * 0.9) * 0.5 + 0.5) * canvas.width;
      const y = (Math.cos(seed * 1.4) * 0.5 + 0.5) * canvas.height;
      
      const facetCount = 6;
      const size = 4 + Math.sin(timestamp * 0.001 + i * 0.2) * 2;
      
      for (let facet = 0; facet < facetCount; facet++) {
        const angle = (facet / facetCount) * Math.PI * 2;
        const facetX = x + Math.cos(angle) * size;
        const facetY = y + Math.sin(angle) * size;
        
        const facetGradient = ctx.createRadialGradient(facetX, facetY, 0, facetX, facetY, size);
        facetGradient.addColorStop(0, `rgba(255, 255, 255, ${clarity})`);
        facetGradient.addColorStop(0.5, `rgba(230, 230, 255, ${clarity * 0.7})`);
        facetGradient.addColorStop(1, 'transparent');
        
        ctx.fillStyle = facetGradient;
        ctx.beginPath();
        ctx.arc(facetX, facetY, size * 0.8, 0, Math.PI * 2);
        ctx.fill();
      }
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

  // Additional effects - simplified implementations
  const applyFrostEffect = useCallback((ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, effect: EffectData, timestamp: number) => applySnowEffect(ctx, canvas, effect, timestamp), []);
  const applyIceCrystalsEffect = useCallback((ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, effect: EffectData, timestamp: number) => applyCrystalEffect(ctx, canvas, effect, timestamp), []);
  const applyGoldGlitterEffect = useCallback((ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, effect: EffectData, timestamp: number) => applyColoredGlitterEffect(ctx, canvas, effect, timestamp, '#FFD700'), []);

  // Placeholder implementations for remaining effects  
  const applyEditorialEnhancementEffect = useCallback((ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, effect: EffectData) => applyCinematicGradeEffect(ctx, canvas, effect), []);
  const applyNoirFilterEffect = useCallback((ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, effect: EffectData) => { ctx.fillStyle = `rgba(0, 0, 0, 0.3)`; ctx.fillRect(0, 0, canvas.width, canvas.height); }, []);
  const applyAnamorphicEffect = useCallback((ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, effect: EffectData, timestamp: number) => applyCinematicGradeEffect(ctx, canvas, effect), []);
  const applyClassicalPaintingEffect = useCallback((ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, effect: EffectData) => { ctx.fillStyle = `rgba(139, 69, 19, 0.1)`; ctx.fillRect(0, 0, canvas.width, canvas.height); }, []);
  const applyImpressionistEffect = useCallback((ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, effect: EffectData, timestamp: number) => { ctx.fillStyle = `rgba(255, 228, 196, 0.15)`; ctx.fillRect(0, 0, canvas.width, canvas.height); }, []);
  const applyLuxuryEnhancementEffect = useCallback((ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, effect: EffectData, timestamp: number) => applyMetallicGlowEffect(ctx, canvas, effect, timestamp), []);
  const applyFireMagicEffect = useCallback((ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, effect: EffectData, timestamp: number) => { const heat = (effect.properties.heat || 80) / 100; ctx.fillStyle = `rgba(255, 69, 0, ${heat * 0.2})`; ctx.fillRect(0, 0, canvas.width, canvas.height); }, []);
  const applyCelestialEffect = useCallback((ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, effect: EffectData, timestamp: number) => {
    const starlight = (effect.properties.starlight || 85) / 100;
    const nebula = effect.properties.nebula || '#673ab7';
    const celestialGradient = ctx.createRadialGradient(canvas.width / 2, canvas.height / 2, 0, canvas.width / 2, canvas.height / 2, canvas.width * 0.6);
    celestialGradient.addColorStop(0, `${nebula}${Math.floor(starlight * 120).toString(16).padStart(2, '0')}`);
    celestialGradient.addColorStop(1, 'transparent');
    ctx.fillStyle = celestialGradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  // Quick Effect Filter Functions
  const applyEnhancementFilter = useCallback((ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, effect: EffectData) => {
    const intensity = effect.properties.intensity / 100;
    const brightness = ((effect.properties.brightness || 110) - 100) * intensity / 100;
    const contrast = ((effect.properties.contrast || 115) - 100) * intensity / 100;
    const saturation = ((effect.properties.saturation || 105) - 100) * intensity / 100;
    
    // Apply brightness adjustment
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = `rgba(255, 255, 255, ${brightness * 0.3})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Apply contrast enhancement
    ctx.globalCompositeOperation = 'overlay';
    ctx.fillStyle = `rgba(128, 128, 128, ${contrast * 0.2})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.globalCompositeOperation = 'source-over';
  }, []);

  const applyVintageFilter = useCallback((ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, effect: EffectData) => {
    const intensity = effect.properties.intensity / 100;
    const warmth = (effect.properties.warmth || 75) / 100;
    const vignetting = (effect.properties.vignetting || 40) / 100;
    
    // Apply warm sepia tone
    ctx.fillStyle = `rgba(205, 133, 63, ${intensity * warmth * 0.3})`;
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Add vignette effect
    const vignette = ctx.createRadialGradient(canvas.width / 2, canvas.height / 2, 0, canvas.width / 2, canvas.height / 2, canvas.width * 0.7);
    vignette.addColorStop(0, 'transparent');
    vignette.addColorStop(1, `rgba(101, 67, 33, ${vignetting})`);
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.globalCompositeOperation = 'source-over';
  }, []);

  const applyGlamourFilter = useCallback((ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, effect: EffectData) => {
    const intensity = effect.properties.intensity / 100;
    const glow = (effect.properties.glow || 40) / 100;
    const warmth = (effect.properties.warmth || 70) / 100;
    
    // Add soft glow
    ctx.shadowBlur = 20 * intensity;
    ctx.shadowColor = `rgba(255, 192, 203, ${glow})`;
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = `rgba(255, 228, 225, ${intensity * 0.2})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Add warm tone
    ctx.fillStyle = `rgba(255, 215, 180, ${warmth * intensity * 0.15})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.shadowBlur = 0;
    ctx.globalCompositeOperation = 'source-over';
  }, []);

  const applyDreamyFilter = useCallback((ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, effect: EffectData) => {
    const intensity = effect.properties.intensity / 100;
    const softness = (effect.properties.softness || 80) / 100;
    
    // Create dreamy soft effect
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = `rgba(230, 230, 255, ${intensity * softness * 0.25})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Add pastel tones
    const pastel = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    pastel.addColorStop(0, `rgba(255, 182, 193, ${intensity * 0.1})`);
    pastel.addColorStop(0.5, `rgba(221, 160, 221, ${intensity * 0.1})`);
    pastel.addColorStop(1, `rgba(173, 216, 230, ${intensity * 0.1})`);
    ctx.fillStyle = pastel;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.globalCompositeOperation = 'source-over';
  }, []);

  const applyPopArtFilter = useCallback((ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, effect: EffectData) => {
    const intensity = effect.properties.intensity / 100;
    const contrast = (effect.properties.contrast || 140) / 100;
    const saturation = (effect.properties.saturation || 150) / 100;
    
    // High contrast overlay
    ctx.globalCompositeOperation = 'hard-light';
    ctx.fillStyle = `rgba(255, 0, 150, ${intensity * 0.3})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Vibrant color boost
    ctx.globalCompositeOperation = 'color';
    ctx.fillStyle = `rgba(255, 100, 0, ${saturation * intensity * 0.2})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.globalCompositeOperation = 'source-over';
  }, []);

  const applyCyberpunkFilter = useCallback((ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, effect: EffectData) => {
    const intensity = effect.properties.intensity / 100;
    const neonGlow = (effect.properties.neonGlow || 70) / 100;
    const colorShift = (effect.properties.colorShift || 80) / 100;
    
    // Neon cyan glow
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = `rgba(0, 255, 255, ${neonGlow * intensity * 0.25})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Magenta color shift
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = `rgba(255, 0, 255, ${colorShift * intensity * 0.15})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Add digital grid effect
    ctx.globalCompositeOperation = 'overlay';
    ctx.strokeStyle = `rgba(0, 255, 255, ${intensity * 0.1})`;
    ctx.lineWidth = 1;
    for (let i = 0; i < canvas.width; i += 20) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, canvas.height);
      ctx.stroke();
    }
    for (let i = 0; i < canvas.height; i += 20) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(canvas.width, i);
      ctx.stroke();
    }
    
    ctx.globalCompositeOperation = 'source-over';
  }, []);

  // Diamond Sparkle Effect - creates brilliant diamond-like sparkles
  const applyDiamondSparkleEffect = useCallback((ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, effect: EffectData, timestamp: number) => {
