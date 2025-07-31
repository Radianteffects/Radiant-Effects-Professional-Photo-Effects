import type { EffectData } from "@shared/schema";

export const effectCategories = {
  premium: {
    title: "Premium Collection",
    icon: "💎",
    gradient: "from-purple-600 via-pink-600 to-yellow-500"
  },
  professional: {
    title: "Professional Studio", 
    icon: "🎬",
    gradient: "from-slate-900 via-purple-900 to-slate-900"
  },
  cinematic: {
    title: "Cinematic",
    icon: "🎭",
    gradient: "from-orange-600 via-red-600 to-yellow-600"
  },
  artistic: {
    title: "Artistic Masters",
    icon: "🎨",
    gradient: "from-indigo-600 via-blue-600 to-cyan-600"
  },
  luxury: {
    title: "Luxury Collection",
    icon: "✨",
    gradient: "from-yellow-600 via-yellow-500 to-amber-400"
  },
  fantasy: {
    title: "Fantasy Realm",
    icon: "🔮",
    gradient: "from-violet-600 via-purple-600 to-pink-600"
  }
};

export const quickEffectPresets = {
  'platinum-enhance': {
    name: 'Platinum Enhance',
    effects: [
      {
        type: 'professional-grade',
        properties: { 
          intensity: 85, 
          opacity: 95, 
          brightness: 115, 
          contrast: 135,
          saturation: 120,
          sharpness: 110,
          highlights: -15,
          shadows: 25,
          vibrance: 130
        }
      }
    ]
  },
  'cinematic-gold': {
    name: 'Cinematic Gold',
    effects: [
      {
        type: 'cinematic-filter', 
        properties: { 
          intensity: 90, 
          opacity: 95, 
          warmth: 85, 
          vignette: 60,
          filmGrain: 25,
          colorGrading: 'golden-hour',
          aspectRatio: 'anamorphic'
        }
      }
    ]
  },
  'luxury-portrait': {
    name: 'Luxury Portrait',
    effects: [
      {
        type: 'portrait-pro',
        properties: { 
          intensity: 80, 
          opacity: 90, 
          skinSmoothing: 75, 
          eyeEnhancement: 85,
          teethWhitening: 60,
          hairDefinition: 70,
          makeup: 'natural'
        }
      },
      {
        type: 'luxury-glow',
        properties: { 
          intensity: 70, 
          opacity: 85, 
          size: 140, 
          color: '#ffd700',
          bloom: 45,
          halo: 30
        }
      }
    ]
  },
  'fantasy-magic': {
    name: 'Fantasy Magic',
    effects: [
      {
        type: 'magical-aura',
        properties: { 
          intensity: 85, 
          opacity: 80, 
          size: 160, 
          color: '#9c27b0',
          sparkleIntensity: 90,
          mysticalGlow: 75,
          particleCount: 120
        }
      },
      {
        type: 'enchanted-particles',
        properties: { 
          intensity: 75, 
          opacity: 85, 
          size: 95, 
          speed: 7,
          magicTrails: true,
          colorShift: true
        }
      }
    ]
  },
  'professional-studio': {
    name: 'Professional Studio',
    effects: [
      {
        type: 'studio-lighting',
        properties: { 
          intensity: 95, 
          opacity: 100, 
          keyLight: 85,
          fillLight: 60,
          rimLight: 40,
          shadowDetail: 70,
          colorTemperature: 5600
        }
      }
    ]
  },
  'artistic-masterpiece': {
    name: 'Artistic Masterpiece',
    effects: [
      {
        type: 'artistic-filter',
        properties: { 
          intensity: 80, 
          opacity: 90, 
          style: 'renaissance',
          brushStrokes: 65,
          canvas: 'oil-painting',
          colorDepth: 85,
          textureOverlay: 40
        }
      }
    ]
  }
};

export function createEffectFromTemplate(templateId: number, templateData: any): EffectData {
  return {
    id: `${templateId}-${Date.now()}`,
    type: templateData.type,
    name: templateData.name,
    properties: { ...templateData.properties }
  };
}

export function getEffectPropertyLimits(effectType: string) {
  const limits = {
    particle: {
      intensity: { min: 0, max: 100, default: 75 },
      opacity: { min: 0, max: 100, default: 90 },
      size: { min: 10, max: 200, default: 100 },
      speed: { min: 1, max: 10, default: 5 }
    },
    glow: {
      intensity: { min: 0, max: 100, default: 60 },
      opacity: { min: 0, max: 100, default: 85 },
      size: { min: 50, max: 300, default: 120 }
    },
    filter: {
      intensity: { min: 0, max: 100, default: 70 },
      opacity: { min: 0, max: 100, default: 90 }
    },
    overlay: {
      intensity: { min: 0, max: 100, default: 65 },
      opacity: { min: 0, max: 100, default: 75 },
      size: { min: 10, max: 200, default: 100 }
    }
  };

  return limits[effectType as keyof typeof limits] || limits.particle;
}
