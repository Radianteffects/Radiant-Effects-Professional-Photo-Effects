import { useCallback, useRef } from "react";
import type { EffectData } from "@shared/schema";
import { ParticleRenderer } from "@/lib/particle-renderer";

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
  const particleRenderer = useRef<ParticleRenderer | null>(null);

  const drawImageWithEffects = useCallback((imageUrl: string, effects: EffectData[]) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    
    img.onload = () => {
      imageCache.current = img;
      
      // Initialize particle renderer
      if (!particleRenderer.current) {
        particleRenderer.current = new ParticleRenderer(canvas);
      }
      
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
          
          // Handle particle effects
          if (effect.type === 'particle' && particleRenderer.current) {
            const particleType = effect.properties.particleType || 'sparkle';
            const color = effect.properties.color || '#FFFFFF';
            const size = (effect.properties.size || 50) / 5; // Scale for particles
            const intensity = effect.properties.intensity || 50;
            const count = effect.properties.particleCount || 50;
            
            // Add particles periodically
            if (timestamp % 100 < 16) { // Add particles every ~100ms
              particleRenderer.current.addParticles(
                particleType,
                Math.floor(count / 10), // Add fraction each frame
                color,
                size,
                intensity
              );
            }
          }
        });
        
        // Render particles
        if (particleRenderer.current) {
          particleRenderer.current.render();
        }
        
        // Continue animation if effects require it
        if (effects.some(effect => ['particle', 'glow', 'sparkle'].includes(effect.type))) {
          animationRef.current = requestAnimationFrame(animate);
        } else if (effects.length === 0 && particleRenderer.current) {
          // Clear all particles when no effects are active
          particleRenderer.current.clearParticles();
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
      // New Particle System
      case 'particle':
        // Particle effects are now handled in the main animation loop
        // with the ParticleRenderer system
        break;
        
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
      
      // Legacy Effects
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

  // Gold Glitter Effect - creates sparkling gold particles
  const applyGoldGlitterEffect = useCallback((ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, effect: EffectData, timestamp: number) => {
    const intensity = (effect.properties.intensity || 85) / 100;
    const sparkleCount = Math.floor(intensity * 150);
    const karat = effect.properties.karat || 24;
    
    for (let i = 0; i < sparkleCount; i++) {
      const seed = (effect.id ? effect.id.hashCode() : 54321) + i;
      const x = (Math.sin(seed * 0.7) * 0.5 + 0.5) * canvas.width;
      const y = (Math.cos(seed * 1.1) * 0.5 + 0.5) * canvas.height;
      
      // Animated sparkle with varying intensity
      const sparkleTime = timestamp * 0.005 + i * 0.3;
      const sparkleIntensity = Math.abs(Math.sin(sparkleTime)) * intensity;
      const size = (2 + Math.sin(sparkleTime * 1.5) * 1.5) * (karat / 24);
      
      if (sparkleIntensity > 0.3) {
        // Golden glitter particle
        const glitterGradient = ctx.createRadialGradient(x, y, 0, x, y, size * 3);
        glitterGradient.addColorStop(0, `rgba(255, 215, 0, ${sparkleIntensity})`);
        glitterGradient.addColorStop(0.3, `rgba(255, 193, 7, ${sparkleIntensity * 0.8})`);
        glitterGradient.addColorStop(0.6, `rgba(255, 235, 59, ${sparkleIntensity * 0.4})`);
        glitterGradient.addColorStop(1, 'transparent');
        
        ctx.fillStyle = glitterGradient;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
        
        // Add cross sparkle effect for brighter particles
        if (sparkleIntensity > 0.7) {
          ctx.strokeStyle = `rgba(255, 255, 255, ${sparkleIntensity * 0.8})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x - size * 2, y);
          ctx.lineTo(x + size * 2, y);
          ctx.moveTo(x, y - size * 2);
          ctx.lineTo(x, y + size * 2);
          ctx.stroke();
        }
      }
    }
  }, []);

  // Diamond Sparkle Effect - creates brilliant diamond-like sparkles
  const applyDiamondSparkleEffect = useCallback((ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, effect: EffectData, timestamp: number) => {
    const intensity = (effect.properties.intensity || 95) / 100;
    const sparkleCount = Math.floor(intensity * 80);
    const brilliance = (effect.properties.brilliance || 85) / 100;
    
    for (let i = 0; i < sparkleCount; i++) {
      const seed = (effect.id ? effect.id.hashCode() : 12345) + i;
      const x = (Math.sin(seed) * 0.5 + 0.5) * canvas.width;
      const y = (Math.cos(seed * 1.3) * 0.5 + 0.5) * canvas.height;
      
      const sparkleTime = timestamp * 0.008 + i * 0.4;
      const sparkleIntensity = Math.abs(Math.sin(sparkleTime)) * intensity;
      const size = (3 + Math.sin(sparkleTime * 2) * 2) * brilliance;
      
      if (sparkleIntensity > 0.4) {
        // Diamond core
        const diamondGradient = ctx.createRadialGradient(x, y, 0, x, y, size * 2);
        diamondGradient.addColorStop(0, `rgba(255, 255, 255, ${sparkleIntensity})`);
        diamondGradient.addColorStop(0.2, `rgba(200, 200, 255, ${sparkleIntensity * 0.9})`);
        diamondGradient.addColorStop(0.5, `rgba(150, 150, 255, ${sparkleIntensity * 0.6})`);
        diamondGradient.addColorStop(1, 'transparent');
        
        ctx.fillStyle = diamondGradient;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
        
        // Diamond cross sparkle
        if (sparkleIntensity > 0.6) {
          ctx.strokeStyle = `rgba(255, 255, 255, ${sparkleIntensity})`;
          ctx.lineWidth = 2;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(x - size * 3, y);
          ctx.lineTo(x + size * 3, y);
          ctx.moveTo(x, y - size * 3);
          ctx.lineTo(x, y + size * 3);
          // Diagonal sparkles for extra brilliance
          ctx.moveTo(x - size * 2, y - size * 2);
          ctx.lineTo(x + size * 2, y + size * 2);
          ctx.moveTo(x + size * 2, y - size * 2);
          ctx.lineTo(x - size * 2, y + size * 2);
          ctx.stroke();
        }
      }
    }
  }, []);

  // Silver Sparkle Effect - creates elegant silver sparkles
  const applySilverSparkleEffect = useCallback((ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, effect: EffectData, timestamp: number) => {
    const intensity = (effect.properties.intensity || 90) / 100;
    const sparkleCount = Math.floor(intensity * 100);
    const reflection = (effect.properties.reflection || 80) / 100;
    
    for (let i = 0; i < sparkleCount; i++) {
      const seed = (effect.id ? effect.id.hashCode() : 67890) + i;
      const x = (Math.sin(seed * 0.8) * 0.5 + 0.5) * canvas.width;
      const y = (Math.cos(seed * 1.2) * 0.5 + 0.5) * canvas.height;
      
      const sparkleTime = timestamp * 0.006 + i * 0.25;
      const sparkleIntensity = Math.abs(Math.sin(sparkleTime)) * intensity;
      const size = (2.5 + Math.sin(sparkleTime * 1.8) * 1.5) * reflection;
      
      if (sparkleIntensity > 0.35) {
        // Silver sparkle gradient
        const silverGradient = ctx.createRadialGradient(x, y, 0, x, y, size * 2.5);
        silverGradient.addColorStop(0, `rgba(240, 240, 255, ${sparkleIntensity})`);
        silverGradient.addColorStop(0.3, `rgba(220, 220, 235, ${sparkleIntensity * 0.8})`);
        silverGradient.addColorStop(0.6, `rgba(190, 190, 215, ${sparkleIntensity * 0.5})`);
        silverGradient.addColorStop(1, 'transparent');
        
        ctx.fillStyle = silverGradient;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
        
        // Silver cross sparkle for brighter particles
        if (sparkleIntensity > 0.7) {
          ctx.strokeStyle = `rgba(255, 255, 255, ${sparkleIntensity * 0.9})`;
          ctx.lineWidth = 1.5;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(x - size * 2.5, y);
          ctx.lineTo(x + size * 2.5, y);
          ctx.moveTo(x, y - size * 2.5);
          ctx.lineTo(x, y + size * 2.5);
          ctx.stroke();
        }
      }
    }
  }, []);

  // Colored Glitter Effect - creates sparkles in any color
  const applyColoredGlitterEffect = useCallback((ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, effect: EffectData, timestamp: number, color: string) => {
    const intensity = (effect.properties.intensity || 88) / 100;
    const sparkleCount = Math.floor(intensity * (effect.properties.sparkleCount || 120));
    const shimmer = effect.properties.shimmer !== false;
    
    for (let i = 0; i < sparkleCount; i++) {
      const seed = (effect.id ? effect.id.hashCode() : 11111) + i;
      const x = (Math.sin(seed * 0.9) * 0.5 + 0.5) * canvas.width;
      const y = (Math.cos(seed * 1.4) * 0.5 + 0.5) * canvas.height;
      
      const sparkleTime = timestamp * 0.007 + i * 0.2;
      const sparkleIntensity = shimmer ? Math.abs(Math.sin(sparkleTime)) * intensity : intensity;
      const size = (2 + Math.sin(sparkleTime * 1.3) * 1.5);
      
      if (sparkleIntensity > 0.3) {
        // Convert hex color to RGB for manipulation
        const rgb = hexToRgb(color);
        
        const glitterGradient = ctx.createRadialGradient(x, y, 0, x, y, size * 3);
        glitterGradient.addColorStop(0, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${sparkleIntensity})`);
        glitterGradient.addColorStop(0.3, `rgba(${Math.min(255, rgb.r + 50)}, ${Math.min(255, rgb.g + 50)}, ${Math.min(255, rgb.b + 50)}, ${sparkleIntensity * 0.8})`);
        glitterGradient.addColorStop(0.6, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${sparkleIntensity * 0.4})`);
        glitterGradient.addColorStop(1, 'transparent');
        
        ctx.fillStyle = glitterGradient;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
        
        // Add sparkle cross for brighter particles
        if (sparkleIntensity > 0.6) {
          ctx.strokeStyle = `rgba(255, 255, 255, ${sparkleIntensity * 0.7})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x - size * 2, y);
          ctx.lineTo(x + size * 2, y);
          ctx.moveTo(x, y - size * 2);
          ctx.lineTo(x, y + size * 2);
          ctx.stroke();
        }
      }
    }
  }, []);

  // Rainbow Glitter Effect - creates multicolor shifting glitter
  const applyRainbowGlitterEffect = useCallback((ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, effect: EffectData, timestamp: number) => {
    const intensity = (effect.properties.intensity || 95) / 100;
    const sparkleCount = Math.floor(intensity * (effect.properties.sparkleCount || 150));
    const colorShift = effect.properties.colorShift !== false;
    
    for (let i = 0; i < sparkleCount; i++) {
      const seed = (effect.id ? effect.id.hashCode() : 22222) + i;
      const x = (Math.sin(seed * 0.85) * 0.5 + 0.5) * canvas.width;
      const y = (Math.cos(seed * 1.25) * 0.5 + 0.5) * canvas.height;
      
      const sparkleTime = timestamp * 0.008 + i * 0.15;
      const sparkleIntensity = Math.abs(Math.sin(sparkleTime)) * intensity;
      const size = (2.5 + Math.sin(sparkleTime * 1.5) * 2);
      
      if (sparkleIntensity > 0.35) {
        // Rainbow color calculation
        const hue = colorShift ? ((timestamp * 0.001 + i * 0.1) % 1) * 360 : (i * 60) % 360;
        const color = hslToRgb(hue / 360, 1, 0.5);
        
        const rainbowGradient = ctx.createRadialGradient(x, y, 0, x, y, size * 3);
        rainbowGradient.addColorStop(0, `rgba(${color.r}, ${color.g}, ${color.b}, ${sparkleIntensity})`);
        rainbowGradient.addColorStop(0.3, `rgba(255, 255, 255, ${sparkleIntensity * 0.8})`);
        rainbowGradient.addColorStop(0.6, `rgba(${color.r}, ${color.g}, ${color.b}, ${sparkleIntensity * 0.4})`);
        rainbowGradient.addColorStop(1, 'transparent');
        
        ctx.fillStyle = rainbowGradient;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
        
        // Prismatic cross sparkle
        if (sparkleIntensity > 0.7) {
          ctx.strokeStyle = `rgba(255, 255, 255, ${sparkleIntensity})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(x - size * 2.5, y);
          ctx.lineTo(x + size * 2.5, y);
          ctx.moveTo(x, y - size * 2.5);
          ctx.lineTo(x, y + size * 2.5);
          ctx.stroke();
        }
      }
    }
  }, []);

  // Snow Effect - creates falling snowflakes
  const applySnowEffect = useCallback((ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, effect: EffectData, timestamp: number) => {
    const intensity = (effect.properties.intensity || 80) / 100;
    const snowflakeCount = Math.floor(intensity * (effect.properties.snowflakeCount || 200));
    const speed = (effect.properties.speed || 3) / 10;
    
    for (let i = 0; i < snowflakeCount; i++) {
      const seed = (effect.id ? effect.id.hashCode() : 33333) + i;
      const baseX = (Math.sin(seed * 0.7) * 0.5 + 0.5) * canvas.width;
      const baseY = (Math.cos(seed * 1.1) * 0.5 + 0.5) * canvas.height;
      
      // Animated falling motion
      const fallOffset = (timestamp * speed + i * 100) % (canvas.height + 100);
      const x = baseX + Math.sin(timestamp * 0.001 + i * 0.1) * 20; // Drift
      const y = (baseY + fallOffset) % (canvas.height + 100) - 50;
      
      if (y > -10 && y < canvas.height + 10) {
        const size = 2 + (seed % 3);
        const opacity = 0.6 + (seed % 40) / 100;
        
        // Snowflake shape
        ctx.fillStyle = `rgba(255, 255, 255, ${opacity * intensity})`;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
        
        // Snowflake details for larger flakes
        if (size > 3) {
          ctx.strokeStyle = `rgba(255, 255, 255, ${opacity * intensity * 0.7})`;
          ctx.lineWidth = 0.5;
          ctx.beginPath();
          for (let spoke = 0; spoke < 6; spoke++) {
            const angle = (spoke / 6) * Math.PI * 2;
            const spokeLength = size * 1.5;
            ctx.moveTo(x, y);
            ctx.lineTo(x + Math.cos(angle) * spokeLength, y + Math.sin(angle) * spokeLength);
          }
          ctx.stroke();
        }
      }
    }
  }, []);

  // Frost Effect - creates frost patterns on edges
  const applyFrostEffect = useCallback((ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, effect: EffectData, timestamp: number) => {
    const intensity = (effect.properties.intensity || 75) / 100;
    const crystallization = (effect.properties.crystallization || 85) / 100;
    const edgeFrost = effect.properties.edgeFrost !== false;
    
    // Edge frost pattern
    if (edgeFrost) {
      const frostGradient = ctx.createRadialGradient(
        canvas.width / 2, canvas.height / 2, 0,
        canvas.width / 2, canvas.height / 2, Math.max(canvas.width, canvas.height) * 0.8
      );
      frostGradient.addColorStop(0, 'transparent');
      frostGradient.addColorStop(0.6, `rgba(200, 220, 255, ${intensity * 0.1})`);
      frostGradient.addColorStop(1, `rgba(255, 255, 255, ${intensity * 0.4})`);
      
      ctx.fillStyle = frostGradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    
    // Frost crystal formations
    const crystalCount = Math.floor(crystallization * 100);
    for (let i = 0; i < crystalCount; i++) {
      const seed = (effect.id ? effect.id.hashCode() : 44444) + i;
      const x = (Math.sin(seed * 0.6) * 0.5 + 0.5) * canvas.width;
      const y = (Math.cos(seed * 1.3) * 0.5 + 0.5) * canvas.height;
      
      const crystalSize = 1 + (seed % 4);
      const branches = 4 + (seed % 4);
      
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

  // Ice Crystals Effect - creates large hexagonal ice crystals
  const applyIceCrystalsEffect = useCallback((ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, effect: EffectData, timestamp: number) => {
    const intensity = (effect.properties.intensity || 85) / 100;
    const crystalCount = Math.floor(intensity * (effect.properties.crystalCount || 80));
    const clarity = (effect.properties.clarity || 95) / 100;
    const hexagonal = effect.properties.hexagonal !== false;
    
    for (let i = 0; i < crystalCount; i++) {
      const seed = (effect.id ? effect.id.hashCode() : 55555) + i;
      const x = (Math.sin(seed * 0.8) * 0.5 + 0.5) * canvas.width;
      const y = (Math.cos(seed * 1.2) * 0.5 + 0.5) * canvas.height;
      
      const crystalSize = 5 + (seed % 15);
      const rotation = timestamp * 0.0005 + seed * 0.1;
      
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotation);
      
      if (hexagonal) {
        // Hexagonal ice crystal
        ctx.strokeStyle = `rgba(200, 230, 255, ${clarity * intensity})`;
        ctx.fillStyle = `rgba(220, 240, 255, ${clarity * intensity * 0.3})`;
        ctx.lineWidth = 1;
        
        ctx.beginPath();
        for (let side = 0; side < 6; side++) {
          const angle = (side / 6) * Math.PI * 2;
          const px = Math.cos(angle) * crystalSize;
          const py = Math.sin(angle) * crystalSize;
          if (side === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        
        // Internal crystal structure
        ctx.beginPath();
        for (let spoke = 0; spoke < 6; spoke++) {
          const angle = (spoke / 6) * Math.PI * 2;
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(angle) * crystalSize * 0.8, Math.sin(angle) * crystalSize * 0.8);
        }
        ctx.stroke();
      }
      
      ctx.restore();
    }
  }, []);

  // Helper functions for color conversion
  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : { r: 255, g: 255, b: 255 };
  };

  const hslToRgb = (h: number, s: number, l: number) => {
    let r, g, b;
    if (s === 0) {
      r = g = b = l;
    } else {
      const hue2rgb = (p: number, q: number, t: number) => {
        if (t < 0) t += 1;
        if (t > 1) t -= 1;
        if (t < 1/6) return p + (q - p) * 6 * t;
        if (t < 1/2) return q;
        if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
        return p;
      };
      const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      const p = 2 * l - q;
      r = hue2rgb(p, q, h + 1/3);
      g = hue2rgb(p, q, h);
      b = hue2rgb(p, q, h - 1/3);
    }
    return {
      r: Math.round(r * 255),
      g: Math.round(g * 255),
      b: Math.round(b * 255)
    };
  };

  return {
    drawImageWithEffects,
    fitImageToCanvas,
    saveCanvasState,
    restoreCanvasState,
  };
}
