import type { EffectData } from "@shared/schema";

export const effectCategories = {
  winter: {
    title: "Winter Collection",
    icon: "❄️",
    gradient: "from-blue-400 to-cyan-300"
  },
  lighting: {
    title: "Lighting Effects", 
    icon: "✨",
    gradient: "from-orange-400 to-pink-400"
  },
  glitter: {
    title: "Glitter & Stars",
    icon: "⭐",
    gradient: "from-yellow-400 to-yellow-600"
  }
};

export const quickEffectPresets = {
  'auto-enhance': {
    name: 'Auto Enhance',
    effects: [
      {
        type: 'filter',
        properties: { intensity: 70, opacity: 85, brightness: 110, contrast: 120 }
      }
    ]
  },
  'vintage': {
    name: 'Vintage',
    effects: [
      {
        type: 'filter', 
        properties: { intensity: 80, opacity: 90, sepia: 60, vignette: 40 }
      }
    ]
  },
  'glamour': {
    name: 'Glamour',
    effects: [
      {
        type: 'glow',
        properties: { intensity: 75, opacity: 80, size: 120, color: '#ffd700' }
      },
      {
        type: 'particle',
        properties: { intensity: 60, opacity: 70, size: 80, color: '#ffd700' }
      }
    ]
  },
  'dreamy': {
    name: 'Dreamy',
    effects: [
      {
        type: 'glow',
        properties: { intensity: 65, opacity: 75, size: 150, color: '#e1f5fe' }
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
