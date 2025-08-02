import { 
  projects, 
  effectTemplates, 
  donationCounter,
  type Project, 
  type EffectTemplate, 
  type DonationCounter,
  type InsertProject, 
  type InsertEffectTemplate,
  type InsertDonationCounter
} from "@shared/schema";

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

  // Donation Counter
  getDonationCounter(): Promise<DonationCounter>;
  addDonation(amount: number): Promise<DonationCounter>;
}

export class MemStorage implements IStorage {
  private projects: Map<number, Project>;
  private effectTemplates: Map<number, EffectTemplate>;
  private donationCounterData: DonationCounter;
  private currentProjectId: number;
  private currentTemplateId: number;

  constructor() {
    this.projects = new Map();
    this.effectTemplates = new Map();
    this.currentProjectId = 1;
    this.currentTemplateId = 1;
    
    // Initialize donation counter
    this.donationCounterData = {
      id: 1,
      totalAmount: 0,
      donationCount: 0,
      lastUpdated: new Date()
    };
    
    // Initialize with sample effect templates
    this.initializeEffectTemplates();
  }

  private initializeEffectTemplates() {
    const templates: Omit<EffectTemplate, 'id'>[] = [
      // GLITTER EFFECTS
      {
        name: "Diamond Sparkle",
        category: "glitter",
        type: "particle",
        properties: {
          intensity: 80,
          opacity: 70,
          size: 12,
          speed: 0.5,
          particleCount: 100,
          color: "#FFD700",
          particleType: "diamond",
          animationSpeed: 3
        },
        thumbnailUrl: null,
        visualIcon: "💎"
      },
      {
        name: "Golden Rain",
        category: "glitter",
        type: "particle",
        properties: {
          intensity: 60,
          opacity: 50,
          size: 8,
          speed: 0.8,
          particleCount: 150,
          color: "#FFA500",
          particleType: "raindrop",
          animationSpeed: 4
        },
        thumbnailUrl: null,
        visualIcon: "🌧️"
      },
      {
        name: "Silver Dust",
        category: "glitter",
        type: "particle",
        properties: {
          intensity: 70,
          opacity: 60,
          size: 6,
          speed: 0.4,
          particleCount: 200,
          color: "#C0C0C0",
          particleType: "sparkle",
          animationSpeed: 2
        },
        thumbnailUrl: null,
        visualIcon: "✨"
      },
      {
        name: "Rose Gold Shimmer",
        category: "glitter",
        type: "particle",
        properties: {
          intensity: 90,
          opacity: 80,
          size: 14,
          speed: 0.3,
          particleCount: 80,
          color: "#E8B4B8",
          particleType: "sparkle",
          animationSpeed: 1
        },
        thumbnailUrl: null,
        visualIcon: "🌹"
      },
      {
        name: "Rainbow Sparkles",
        category: "glitter",
        type: "particle",
        properties: {
          intensity: 85,
          opacity: 75,
          size: 10,
          speed: 0.6,
          particleCount: 120,
          color: "#FF69B4",
          particleType: "star",
          animationSpeed: 3
        },
        thumbnailUrl: null,
        visualIcon: "🌈"
      },
      {
        name: "Crystal Prism",
        category: "glitter",
        type: "particle",
        properties: {
          intensity: 95,
          opacity: 90,
          size: 16,
          speed: 0.2,
          particleCount: 60,
          color: "#FFFFFF",
          particleType: "diamond",
          animationSpeed: 1
        },
        thumbnailUrl: null,
        visualIcon: "🔮"
      },

      // WINTER EFFECTS
      {
        name: "Winter Frost",
        category: "winter",
        type: "particle",
        properties: {
          intensity: 70,
          opacity: 60,
          size: 10,
          speed: 0.3,
          particleCount: 80,
          color: "#FFFFFF",
          particleType: "snowflake",
          animationSpeed: 2
        },
        thumbnailUrl: null,
        visualIcon: "❄️"
      },
      {
        name: "Snowfall",
        category: "winter",
        type: "particle",
        properties: {
          intensity: 80,
          opacity: 70,
          size: 8,
          speed: 0.4,
          particleCount: 150,
          color: "#F0F8FF",
          particleType: "snowflake",
          animationSpeed: 3
        },
        thumbnailUrl: null,
        visualIcon: "🌨️"
      },
      {
        name: "Ice Crystals",
        category: "winter",
        type: "particle",
        properties: {
          intensity: 90,
          opacity: 80,
          size: 12,
          speed: 0.2,
          particleCount: 70,
          color: "#B0E0E6",
          particleType: "snowflake",
          animationSpeed: 1
        },
        thumbnailUrl: null,
        visualIcon: "🧊"
      },
      {
        name: "Blizzard",
        category: "winter",
        type: "particle",
        properties: {
          intensity: 100,
          opacity: 90,
          size: 6,
          speed: 0.9,
          particleCount: 250,
          color: "#FFFFFF",
          particleType: "snowflake",
          animationSpeed: 6
        },
        thumbnailUrl: null,
        visualIcon: "🌪️"
      },
      {
        name: "Frozen Breath",
        category: "winter",
        type: "filter",
        properties: {
          intensity: 0.7,
          opacity: 0.5,
          coolness: 0.8,
          saturation: 0.7,
          brightness: 1.1
        },
        thumbnailUrl: null,
        visualIcon: "💨"
      },

      // LIGHTING EFFECTS
      {
        name: "Golden Hour",
        category: "lighting",
        type: "filter",
        properties: {
          intensity: 0.8,
          opacity: 0.4,
          warmth: 0.7,
          saturation: 1.2,
          brightness: 1.1
        },
        thumbnailUrl: null,
        visualIcon: "🌅"
      },
      {
        name: "Cinematic Glow",
        category: "lighting",
        type: "filter",
        properties: {
          intensity: 0.9,
          opacity: 0.6,
          glowRadius: 20,
          glowIntensity: 0.8,
          color: "#FF6B35"
        },
        thumbnailUrl: null,
        visualIcon: "🎬"
      },
      {
        name: "Neon Lights",
        category: "lighting",
        type: "filter",
        properties: {
          intensity: 0.95,
          opacity: 0.7,
          glowRadius: 25,
          glowIntensity: 1.0,
          color: "#00FFFF"
        },
        thumbnailUrl: null,
        visualIcon: "💡"
      },
      {
        name: "Sunset Glow",
        category: "lighting",
        type: "filter",
        properties: {
          intensity: 0.85,
          opacity: 0.6,
          warmth: 0.9,
          saturation: 1.3,
          brightness: 1.0
        },
        thumbnailUrl: null,
        visualIcon: "🌇"
      },
      {
        name: "Studio Lights",
        category: "lighting",
        type: "filter",
        properties: {
          intensity: 0.7,
          opacity: 0.5,
          contrast: 1.2,
          brightness: 1.15,
          highlights: 1.1
        },
        thumbnailUrl: null,
        visualIcon: "💻"
      },
      {
        name: "Moonlight",
        category: "lighting",
        type: "filter",
        properties: {
          intensity: 0.6,
          opacity: 0.4,
          coolness: 0.8,
          saturation: 0.8,
          brightness: 0.9
        },
        thumbnailUrl: null,
        visualIcon: "🌙"
      },

      // PREMIUM EFFECTS
      {
        name: "Holographic",
        category: "premium",
        type: "shader",
        properties: {
          intensity: 1.0,
          opacity: 0.8,
          refraction: 0.7,
          dispersion: 0.9,
          shimmer: 0.8
        },
        thumbnailUrl: null,
        visualIcon: "🌀"
      },
      {
        name: "Oil Painting",
        category: "premium",
        type: "filter",
        properties: {
          intensity: 0.8,
          opacity: 0.9,
          brushSize: 15,
          texture: 0.7,
          saturation: 1.1
        },
        thumbnailUrl: null,
        visualIcon: "🎨"
      },
      {
        name: "Watercolor",
        category: "premium",
        type: "filter",
        properties: {
          intensity: 0.7,
          opacity: 0.8,
          bleeding: 0.6,
          transparency: 0.7,
          softness: 0.8
        },
        thumbnailUrl: null,
        visualIcon: "🖌️"
      },
      {
        name: "Cyberpunk",
        category: "premium",
        type: "shader",
        properties: {
          intensity: 0.95,
          opacity: 0.85,
          glitch: 0.3,
          neonGlow: 0.9,
          chromatic: 0.4
        },
        thumbnailUrl: null,
        visualIcon: "🤖"
      },
      {
        name: "Film Noir",
        category: "premium",
        type: "filter",
        properties: {
          intensity: 0.9,
          opacity: 0.8,
          contrast: 1.5,
          grain: 0.3,
          vignette: 0.7
        },
        thumbnailUrl: null,
        visualIcon: "🎭"
      },
      {
        name: "Vintage Film",
        category: "premium",
        type: "filter",
        properties: {
          intensity: 0.8,
          opacity: 0.7,
          grain: 0.4,
          fade: 0.3,
          sepia: 0.2
        },
        thumbnailUrl: null,
        visualIcon: "📽️"
      },
      {
        name: "3D Pop",
        category: "premium",
        type: "shader",
        properties: {
          intensity: 0.9,
          opacity: 0.8,
          depth: 0.7,
          shadow: 0.6,
          highlight: 0.8
        },
        thumbnailUrl: null,
        visualIcon: "📦"
      },
      {
        name: "Liquid Metal",
        category: "premium",
        type: "shader",
        properties: {
          intensity: 1.0,
          opacity: 0.9,
          reflection: 0.8,
          fluidity: 0.7,
          metallic: 0.9
        },
        thumbnailUrl: null,
        visualIcon: "🌊"
      },

      // NATURE EFFECTS
      {
        name: "Rain Drops",
        category: "natural",
        type: "particle",
        properties: {
          intensity: 70,
          opacity: 60,
          size: 4,
          speed: 0.8,
          particleCount: 200,
          color: "#87CEEB",
          particleType: "raindrop",
          animationSpeed: 5
        },
        thumbnailUrl: null,
        visualIcon: "💧"
      },
      {
        name: "Flower Petals",
        category: "natural",
        type: "particle",
        properties: {
          intensity: 60,
          opacity: 70,
          size: 12,
          speed: 0.3,
          particleCount: 50,
          color: "#FFB6C1",
          particleType: "petal",
          animationSpeed: 2
        },
        thumbnailUrl: null,
        visualIcon: "🌸"
      },
      {
        name: "Autumn Leaves",
        category: "natural",
        type: "particle",
        properties: {
          intensity: 80,
          opacity: 80,
          size: 14,
          speed: 0.4,
          particleCount: 60,
          color: "#FF8C00",
          particleType: "leaf",
          animationSpeed: 3
        },
        thumbnailUrl: null,
        visualIcon: "🍂"
      },
      {
        name: "Fireflies",
        category: "natural",
        type: "particle",
        properties: {
          intensity: 90,
          opacity: 80,
          size: 6,
          speed: 0.2,
          particleCount: 30,
          color: "#FFFF00",
          particleType: "firefly",
          animationSpeed: 1
        },
        thumbnailUrl: null,
        visualIcon: "🪲"
      },
      {
        name: "Ocean Waves",
        category: "natural",
        type: "filter",
        properties: {
          intensity: 0.7,
          opacity: 0.6,
          fluidity: 0.8,
          transparency: 0.7,
          color: "#006994"
        },
        thumbnailUrl: null,
        visualIcon: "🌊"
      },

      // ABSTRACT EFFECTS
      {
        name: "Geometric Patterns",
        category: "abstract",
        type: "overlay",
        properties: {
          intensity: 0.8,
          opacity: 0.5,
          complexity: 0.7,
          symmetry: 0.8,
          color: "#FF1493"
        },
        thumbnailUrl: null,
        visualIcon: "⬢"
      },
      {
        name: "Fractal Dreams",
        category: "abstract",
        type: "shader",
        properties: {
          intensity: 0.9,
          opacity: 0.7,
          iterations: 8,
          zoom: 0.6,
          color: "#9400D3"
        },
        thumbnailUrl: null,
        visualIcon: "🌀"
      },
      {
        name: "Kaleidoscope",
        category: "abstract",
        type: "shader",
        properties: {
          intensity: 1.0,
          opacity: 0.8,
          segments: 12,
          rotation: 0.5,
          symmetry: 1.0
        },
        thumbnailUrl: null,
        visualIcon: "🔄"
      },
      {
        name: "Color Splash",
        category: "abstract",
        type: "filter",
        properties: {
          intensity: 0.85,
          opacity: 0.9,
          vibrance: 1.5,
          saturation: 2.0,
          hue: 0.3
        },
        thumbnailUrl: null,
        visualIcon: "🎨"
      }
    ];

    templates.forEach(template => {
      this.effectTemplates.set(this.currentTemplateId, {
        id: this.currentTemplateId,
        ...template
      });
      this.currentTemplateId++;
    });
  }

  // Projects
  async getProject(id: number): Promise<Project | undefined> {
    return this.projects.get(id);
  }

  async createProject(project: InsertProject): Promise<Project> {
    const newProject: Project = {
      id: this.currentProjectId++,
      ...project,
      createdAt: new Date().toISOString()
    };
    this.projects.set(newProject.id, newProject);
    return newProject;
  }

  async updateProject(id: number, updates: Partial<InsertProject>): Promise<Project | undefined> {
    const existing = this.projects.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...updates };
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
    const newTemplate: EffectTemplate = {
      id: this.currentTemplateId++,
      ...template
    };
    this.effectTemplates.set(newTemplate.id, newTemplate);
    return newTemplate;
  }

  async getEffectTemplatesByCategory(category: string): Promise<EffectTemplate[]> {
    return Array.from(this.effectTemplates.values())
      .filter(template => template.category === category);
  }

  async getAllEffectTemplates(): Promise<EffectTemplate[]> {
    return Array.from(this.effectTemplates.values());
  }

  // Donation Counter methods
  async getDonationCounter(): Promise<DonationCounter> {
    return this.donationCounterData;
  }

  async addDonation(amount: number): Promise<DonationCounter> {
    this.donationCounterData.totalAmount += amount;
    this.donationCounterData.donationCount += 1;
    this.donationCounterData.lastUpdated = new Date();
    return this.donationCounterData;
  }
}

export const storage = new MemStorage();