import { projects, effectTemplates, type Project, type InsertProject, type EffectTemplate, type InsertEffectTemplate } from "@shared/schema";

export interface IStorage {
  // Projects
  getProject(id: number): Promise<Project | undefined>;
  createProject(project: InsertProject): Promise<Project>;
  updateProject(id: number, updates: Partial<InsertProject>): Promise<Project | undefined>;
  deleteProject(id: number): Promise<boolean>;
  getAllProjects(): Promise<Project[]>;

  // Effect Templates
  getEffectTemplate(id: number): Promise<EffectTemplate | undefined>;
  createEffectTemplate(template: InsertEffectTemplate): Promise<EffectTemplate>;
  getEffectTemplatesByCategory(category: string): Promise<EffectTemplate[]>;
  getAllEffectTemplates(): Promise<EffectTemplate[]>;
}

export class MemStorage implements IStorage {
  private projects: Map<number, Project>;
  private effectTemplates: Map<number, EffectTemplate>;
  private currentProjectId: number;
  private currentTemplateId: number;

  constructor() {
    this.projects = new Map();
    this.effectTemplates = new Map();
    this.currentProjectId = 1;
    this.currentTemplateId = 1;
    
    // Initialize with sample effect templates
    this.initializeEffectTemplates();
  }

  private initializeEffectTemplates() {
    const templates: Omit<EffectTemplate, 'id'>[] = [
      // Premium Collection
      {
        name: "Diamond Sparkle",
        category: "premium",
        type: "diamond-sparkle",
        properties: { 
          intensity: 95, 
          opacity: 90, 
          size: 120, 
          speed: 6, 
          particleCount: 100, 
          brilliance: 85,
          refraction: true,
          prismatic: true,
          diamondCut: "emerald"
        },
        thumbnailUrl: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200"
      },
      {
        name: "Silver Sparkle",
        category: "premium",  
        type: "silver-sparkle",
        properties: { 
          intensity: 90, 
          opacity: 85, 
          size: 140, 
          color: "#e8eaf6", 
          metallic: "platinum",
          reflection: 80,
          shine: 95
        },
        thumbnailUrl: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200"
      },
      {
        name: "Gold Glitter",
        category: "premium",
        type: "gold-glitter",
        properties: { 
          intensity: 85, 
          opacity: 88, 
          size: 110, 
          color: "#ffd700",
          leafPattern: "scattered",
          karat: 24,
          antiquing: 15
        },
        thumbnailUrl: "https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200"
      },

      // Professional Studio Collection
      {
        name: "Studio Portrait Pro",
        category: "professional",
        type: "portrait-enhancement",
        properties: { 
          intensity: 90, 
          opacity: 95, 
          skinSmoothing: 80, 
          eyeEnhancement: 85,
          teethWhitening: 70,
          hairDefinition: 75,
          facialContouring: 60,
          colorCorrection: "professional"
        },
        thumbnailUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200"
      },
      {
        name: "Commercial Grade Lighting",
        category: "professional",
        type: "studio-lighting",
        properties: { 
          intensity: 95, 
          opacity: 100, 
          keyLight: 88,
          fillLight: 65,
          rimLight: 45,
          backgroundLight: 30,
          colorTemperature: 5600,
          shadowDetail: 75
        },
        thumbnailUrl: "https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200"
      },
      {
        name: "Fashion Editorial",
        category: "professional",
        type: "editorial-enhancement",
        properties: { 
          intensity: 85, 
          opacity: 90, 
          contrast: 130,
          saturation: 115,
          sharpness: 120,
          vignette: 25,
          style: "high-fashion",
          colorGrading: "editorial"
        },
        thumbnailUrl: "https://images.unsplash.com/photo-1469334031218-e382a71b716b?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200"
      },

      // Cinematic Collection
      {
        name: "Hollywood Blockbuster",
        category: "cinematic",
        type: "cinematic-grade",
        properties: { 
          intensity: 90, 
          opacity: 95, 
          colorGrading: "blockbuster",
          filmGrain: 20,
          vignette: 35,
          aspectRatio: "2.35:1",
          lensFlare: true,
          dramaticLighting: 85
        },
        thumbnailUrl: "https://images.unsplash.com/photo-1485846234645-a62644f84728?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200"
      },
      {
        name: "Film Noir Classic",
        category: "cinematic",
        type: "noir-filter",
        properties: { 
          intensity: 88, 
          opacity: 92, 
          contrast: 150,
          shadows: 90,
          highlights: -20,
          filmStock: "kodak-tri-x",
          grain: 35,
          vignette: 60
        },
        thumbnailUrl: "https://images.unsplash.com/photo-1518709268805-4e9042af2176?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200"
      },
      {
        name: "Anamorphic Lens",
        category: "cinematic",
        type: "anamorphic-effect",
        properties: { 
          intensity: 85, 
          opacity: 90, 
          lensFlare: "anamorphic",
          bokeh: "oval",
          aspectRatio: "2.39:1",
          colorAberration: 15,
          breathing: true
        },
        thumbnailUrl: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200"
      },

      // Artistic Masters Collection
      {
        name: "Renaissance Masterpiece",
        category: "artistic",
        type: "classical-painting",
        properties: { 
          intensity: 80, 
          opacity: 90, 
          style: "renaissance",
          brushwork: "oil",
          canvas: "linen",
          aging: 25,
          craquelure: 15,
          goldLeaf: true
        },
        thumbnailUrl: "https://images.unsplash.com/photo-1541961017774-22349e4a1262?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200"
      },
      {
        name: "Impressionist Dreams",
        category: "artistic",
        type: "impressionist-filter",
        properties: { 
          intensity: 85, 
          opacity: 88, 
          brushStrokes: "visible",
          colorBlending: "soft",
          lightPlay: 90,
          atmosphere: "dreamy",
          pastels: true
        },
        thumbnailUrl: "https://images.unsplash.com/photo-1578321272176-b7bbc0679853?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200"
      },

      // Luxury Collection
      {
        name: "Champagne Elegance",
        category: "luxury",
        type: "luxury-enhancement",
        properties: { 
          intensity: 88, 
          opacity: 92, 
          elegance: 90,
          sophistication: 85,
          colorPalette: "champagne",
          texture: "silk",
          refinement: 95
        },
        thumbnailUrl: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200"
      },
      {
        name: "Crystal Brilliance",
        category: "luxury",
        type: "crystal-effect",
        properties: { 
          intensity: 92, 
          opacity: 90, 
          clarity: 95,
          brilliance: 88,
          refraction: true,
          sparkle: 85,
          prismatic: true
        },
        thumbnailUrl: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200"
      },

      // Fantasy Realm Collection
      {
        name: "Enchanted Forest",
        category: "fantasy",
        type: "magical-environment",
        properties: { 
          intensity: 85, 
          opacity: 88, 
          mysticalGlow: 80,
          fairyDust: 75,
          enchantment: 90,
          natureSpirits: true,
          magicAura: "#9c27b0"
        },
        thumbnailUrl: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200"
      },
      {
        name: "Dragon's Breath",
        category: "fantasy",
        type: "fire-magic",
        properties: { 
          intensity: 90, 
          opacity: 85, 
          flames: "ethereal",
          heat: 80,
          embers: 70,
          magicFire: true,
          color: "#ff6d00"
        },
        thumbnailUrl: "https://images.unsplash.com/photo-1574375927938-d5a98e8ffe85?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200"
      },
      {
        name: "Celestial Magic",
        category: "fantasy",
        type: "celestial-effect",
        properties: { 
          intensity: 88, 
          opacity: 90, 
          starlight: 85,
          constellation: true,
          cosmicDust: 75,
          nebula: "#673ab7",
          galaxySwirl: true
        },
        thumbnailUrl: "https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200"
      },

      // Advanced Portrait Effects
      {
        name: "Pro Skin Smooth",
        category: "portrait",
        type: "skin-enhancement",
        properties: { 
          intensity: 75, 
          opacity: 90, 
          skinSmoothing: 80,
          poreReduction: 65,
          blemishRemoval: 85,
          naturalLook: 70,
          preserveTexture: true
        },
        thumbnailUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200"
      },
      {
        name: "Eye Enhancement Pro",
        category: "portrait",
        type: "eye-enhancement",
        properties: { 
          intensity: 80, 
          opacity: 95, 
          eyeBrightening: 85,
          irisDefinition: 75,
          catchlightAdd: 90,
          colorEnhance: 70,
          whiteBalance: true
        },
        thumbnailUrl: "https://images.unsplash.com/photo-1583195764036-6dc248ac07d9?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200"
      },
      {
        name: "Perfect Teeth",
        category: "portrait",
        type: "teeth-whitening",
        properties: { 
          intensity: 70, 
          opacity: 88, 
          whitening: 85,
          brightness: 75,
          naturalWhite: true,
          gumProtection: 90,
          teethAlign: false
        },
        thumbnailUrl: "https://images.unsplash.com/photo-1559599189-fe84dea4eb79?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200"
      },

      // HDR and Enhancement Effects
      {
        name: "HDR Master",
        category: "enhancement",
        type: "hdr-processing",
        properties: { 
          intensity: 85, 
          opacity: 95, 
          dynamicRange: 90,
          shadowRecovery: 80,
          highlightRecovery: 75,
          localContrast: 70,
          toneMappingStyle: "natural"
        },
        thumbnailUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200"
      },
      {
        name: "Dramatic Contrast",
        category: "enhancement",
        type: "advanced-contrast",
        properties: { 
          intensity: 90, 
          opacity: 92, 
          midtoneContrast: 85,
          localAdaptation: 80,
          shadowDetails: 75,
          highlightCompression: 70,
          microContrast: 65
        },
        thumbnailUrl: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200"
      },
      {
        name: "Color Grade Pro",
        category: "enhancement",
        type: "color-grading",
        properties: { 
          intensity: 80, 
          opacity: 90, 
          colorBalance: 85,
          selectiveColor: 75,
          vibrance: 70,
          saturationMask: true,
          lutStrength: 65
        },
        thumbnailUrl: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200"
      },

      // Film and Vintage Effects
      {
        name: "Analog Film Pro",
        category: "vintage",
        type: "film-emulation",
        properties: { 
          intensity: 85, 
          opacity: 90, 
          filmType: "kodak-portra",
          filmGrain: 45,
          colorCurves: "analog",
          halation: 30,
          lightLeaks: false
        },
        thumbnailUrl: "https://images.unsplash.com/photo-1452587925148-ce544e77e70d?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200"
      },
      {
        name: "Instant Camera",
        category: "vintage",
        type: "polaroid-effect",
        properties: { 
          intensity: 80, 
          opacity: 95, 
          borderStyle: "polaroid",
          fadeAmount: 60,
          colorShift: "warm",
          vignetting: 40,
          authenticAging: true
        },
        thumbnailUrl: "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200"
      },

      // Advanced Lighting Effects
      {
        name: "Studio Light Pro",
        category: "lighting",
        type: "professional-lighting",
        properties: { 
          intensity: 90, 
          opacity: 95, 
          keyLight: 85,
          fillLight: 60,
          rimLight: 45,
          backgroundLight: 30,
          lightTemperature: 5600,
          softness: 70
        },
        thumbnailUrl: "https://images.unsplash.com/photo-1518709268805-4e9042af2176?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200"
      },
      {
        name: "Volumetric Rays",
        category: "lighting",
        type: "god-rays",
        properties: { 
          intensity: 80, 
          opacity: 85, 
          rayCount: 50,
          rayLength: 120,
          dustParticles: 60,
          lightScattering: 75,
          atmosphericDepth: 80
        },
        thumbnailUrl: "https://images.unsplash.com/photo-1440342359743-84fcb8c21f21?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200"
      },
      {
        name: "Neon Glow",
        category: "lighting",
        type: "neon-effect",
        properties: { 
          intensity: 85, 
          opacity: 90, 
          glowRadius: 25,
          neonColor: "#ff0080",
          flickering: false,
          tubeEffect: true,
          electricBuzz: 20
        },
        thumbnailUrl: "https://images.unsplash.com/photo-1518709779652-4ac5ac7021e5?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200"
      },

      // Nature and Weather Effects
      {
        name: "Autumn Magic",
        category: "nature", 
        type: "seasonal-filter",
        properties: { 
          intensity: 80, 
          opacity: 88, 
          leafColors: "autumn",
          warmth: 85,
          goldenHour: true,
          fallingLeaves: 60,
          crispness: 75
        },
        thumbnailUrl: "https://images.unsplash.com/photo-1476820865390-c52aeebb9891?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200"
      },
      {
        name: "Stormy Drama",
        category: "nature",
        type: "weather-effect",
        properties: { 
          intensity: 85, 
          opacity: 90, 
          stormClouds: 80,
          lightning: false,
          rainEffect: 40,
          dramaTone: 85,
          moodiness: 75
        },
        thumbnailUrl: "https://images.unsplash.com/photo-1605727216801-e27ce1d0cc28?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200"
      },

      // Glitter Collection
      {
        name: "Pink Glitter",
        category: "glitter",
        type: "pink-glitter",
        properties: { 
          intensity: 88, 
          opacity: 90, 
          size: 110, 
          speed: 5,
          sparkleCount: 120,
          color: "#ff69b4",
          shimmer: true
        },
        thumbnailUrl: "https://images.unsplash.com/photo-1518709268805-4e9042af2176?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200"
      },
      {
        name: "Blue Glitter",
        category: "glitter",
        type: "blue-glitter",
        properties: { 
          intensity: 85, 
          opacity: 88, 
          size: 105, 
          speed: 6,
          sparkleCount: 110,
          color: "#1e90ff",
          shimmer: true
        },
        thumbnailUrl: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200"
      },
      {
        name: "Purple Glitter",
        category: "glitter",
        type: "purple-glitter", 
        properties: { 
          intensity: 90, 
          opacity: 92, 
          size: 115, 
          speed: 5,
          sparkleCount: 130,
          color: "#8a2be2",
          shimmer: true
        },
        thumbnailUrl: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200"
      },
      {
        name: "Rainbow Glitter",
        category: "glitter",
        type: "rainbow-glitter",
        properties: { 
          intensity: 95, 
          opacity: 88, 
          size: 120, 
          speed: 7,
          sparkleCount: 150,
          colorShift: true,
          prismatic: true
        },
        thumbnailUrl: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200"
      },

      // Winter Effects
      {
        name: "Snow Effect",
        category: "winter",
        type: "snow-effect",
        properties: { 
          intensity: 80, 
          opacity: 85, 
          size: 90, 
          speed: 3,
          snowflakeCount: 200,
          driftPattern: "natural",
          accumulation: false
        },
        thumbnailUrl: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200"
      },
      {
        name: "Frost Effect",
        category: "winter",
        type: "frost-effect",
        properties: { 
          intensity: 75, 
          opacity: 90, 
          crystallization: 85,
          icePattern: "natural",
          freezeStrength: 70,
          edgeFrost: true
        },
        thumbnailUrl: "https://images.unsplash.com/photo-1546026423-cc4642628d2b?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200"
      },
      {
        name: "Ice Crystals",
        category: "winter",
        type: "ice-crystals",
        properties: { 
          intensity: 85, 
          opacity: 88, 
          crystalSize: 110,
          crystalCount: 80,
          refraction: true,
          hexagonal: true,
          clarity: 95
        },
        thumbnailUrl: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200"
      },

      // Social Media Optimized
      {
        name: "Instagram Viral",
        category: "social",
        type: "social-optimization",
        properties: { 
          intensity: 85, 
          opacity: 92,
          vibrancy: 90,
          popFactor: 85,
          engagement: "high",
          hashtagReady: true,
          trendingStyle: "current"
        },
        thumbnailUrl: "https://images.unsplash.com/photo-1611162617474-5b21e879e113?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200"
      },
      {
        name: "TikTok Perfect",
        category: "social",
        type: "mobile-optimization",
        properties: { 
          intensity: 88, 
          opacity: 95,
          mobileFriendly: true,
          verticalBoost: 85,
          attention: 90,
          youthAppeal: 80,
          viralPotential: "high"
        },
        thumbnailUrl: "https://images.unsplash.com/photo-1611605698335-8b1569810432?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200"
      }
    ];

    templates.forEach(template => {
      const id = this.currentTemplateId++;
      this.effectTemplates.set(id, { 
        ...template, 
        id,
        thumbnailUrl: template.thumbnailUrl || null
      });
    });
  }

  // Projects
  async getProject(id: number): Promise<Project | undefined> {
    return this.projects.get(id);
  }

  async createProject(project: InsertProject): Promise<Project> {
    const id = this.currentProjectId++;
    const newProject: Project = {
      ...project,
      id,
      createdAt: new Date().toISOString(),
      imageUrl: project.imageUrl || null,
      effects: project.effects || [],
      exportSettings: project.exportSettings || null,
    };
    this.projects.set(id, newProject);
    return newProject;
  }

  async updateProject(id: number, updates: Partial<InsertProject>): Promise<Project | undefined> {
    const existing = this.projects.get(id);
    if (!existing) return undefined;

    const updated: Project = { ...existing, ...updates };
    this.projects.set(id, updated);
    return updated;
  }

  async deleteProject(id: number): Promise<boolean> {
    return this.projects.delete(id);
  }

  async getAllProjects(): Promise<Project[]> {
    return Array.from(this.projects.values());
  }

  // Effect Templates
  async getEffectTemplate(id: number): Promise<EffectTemplate | undefined> {
    return this.effectTemplates.get(id);
  }

  async createEffectTemplate(template: InsertEffectTemplate): Promise<EffectTemplate> {
    const id = this.currentTemplateId++;
    const newTemplate: EffectTemplate = { ...template, id };
    this.effectTemplates.set(id, newTemplate);
    return newTemplate;
  }

  async getEffectTemplatesByCategory(category: string): Promise<EffectTemplate[]> {
    return Array.from(this.effectTemplates.values()).filter(
      template => template.category === category
    );
  }

  async getAllEffectTemplates(): Promise<EffectTemplate[]> {
    return Array.from(this.effectTemplates.values());
  }
}

export const storage = new MemStorage();
