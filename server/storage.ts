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
      // Winter Effects
      {
        name: "Snowfall",
        category: "winter",
        type: "particle",
        properties: { intensity: 75, opacity: 90, size: 100, speed: 5, particleCount: 50, animationType: "drift" },
        thumbnailUrl: "https://images.unsplash.com/photo-1547036967-23d11aacaee0?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=80"
      },
      {
        name: "Heavy Snow",
        category: "winter",
        type: "particle",
        properties: { intensity: 95, opacity: 80, size: 120, speed: 7, particleCount: 80, animationType: "fall" },
        thumbnailUrl: "https://images.unsplash.com/photo-1551582045-6ec9c11d8697?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=80"
      },
      {
        name: "Winter Glow",
        category: "winter",
        type: "glow",
        properties: { intensity: 60, opacity: 85, size: 120, color: "#b3e5fc", blur: 15 },
        thumbnailUrl: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=80"
      },
      {
        name: "Ice Crystals",
        category: "winter",
        type: "crystal",
        properties: { intensity: 80, opacity: 70, size: 90, sparkle: true, frequency: 8 },
        thumbnailUrl: "https://images.unsplash.com/photo-1548777123-e216912df7d8?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=80"
      },
      {
        name: "Frost",
        category: "winter",
        type: "overlay",
        properties: { intensity: 65, opacity: 75, size: 100, pattern: "frost", coverage: 60 },
        thumbnailUrl: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=80"
      },
      {
        name: "Blizzard",
        category: "winter",
        type: "storm",
        properties: { intensity: 90, opacity: 70, size: 80, speed: 9, chaos: 85 },
        thumbnailUrl: "https://images.unsplash.com/photo-1551524164-6cf64ac2c4b4?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=80"
      },

      // Lighting Effects
      {
        name: "Lens Flare",
        category: "lighting",
        type: "flare",
        properties: { intensity: 85, opacity: 80, size: 150, color: "#ffa726", rays: 6 },
        thumbnailUrl: "https://images.unsplash.com/photo-1501594907352-04cda38ebc29?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=80"
      },
      {
        name: "Golden Hour",
        category: "lighting",
        type: "filter",
        properties: { intensity: 70, opacity: 90, size: 100, warmth: 80, saturation: 110 },
        thumbnailUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=80"
      },
      {
        name: "Neon Glow",
        category: "lighting",
        type: "neon",
        properties: { intensity: 90, opacity: 85, size: 110, color: "#e91e63", pulse: true },
        thumbnailUrl: "https://images.unsplash.com/photo-1518709268805-4e9042af2176?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=80"
      },
      {
        name: "Spotlight",
        category: "lighting",
        type: "spotlight",
        properties: { intensity: 75, opacity: 80, size: 200, focus: 50, beam: 45 },
        thumbnailUrl: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=80"
      },
      {
        name: "Volumetric Light",
        category: "lighting",
        type: "volumetric",
        properties: { intensity: 80, opacity: 75, size: 180, rays: 12, atmosphere: 70 },
        thumbnailUrl: "https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=80"
      },
      {
        name: "Aurora",
        category: "lighting",
        type: "aurora",
        properties: { intensity: 85, opacity: 90, size: 250, flow: 6, colors: ["#00ff88", "#0088ff", "#8800ff"] },
        thumbnailUrl: "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=80"
      },

      // Glitter & Stars
      {
        name: "Gold Glitter",
        category: "glitter",
        type: "particle",
        properties: { intensity: 75, opacity: 85, size: 100, speed: 3, color: "#ffd700", sparkleRate: 80 },
        thumbnailUrl: null
      },
      {
        name: "Silver Stars",
        category: "glitter",
        type: "particle",
        properties: { intensity: 70, opacity: 80, size: 90, speed: 4, color: "#c0c0c0", twinkle: true },
        thumbnailUrl: null
      },
      {
        name: "Rainbow Sparkle",
        category: "glitter",
        type: "rainbow",
        properties: { intensity: 85, opacity: 90, size: 110, speed: 5, rainbow: true, hueShift: 8 },
        thumbnailUrl: null
      },
      {
        name: "Diamond Dust",
        category: "glitter",
        type: "particle",
        properties: { intensity: 65, opacity: 75, size: 80, speed: 2, color: "#e3f2fd", brilliance: 90 },
        thumbnailUrl: null
      },
      {
        name: "Crystal Shimmer",
        category: "glitter",
        type: "shimmer",
        properties: { intensity: 80, opacity: 70, size: 95, frequency: 12, reflection: 85 },
        thumbnailUrl: null
      },
      {
        name: "Stardust",
        category: "glitter",
        type: "cosmic",
        properties: { intensity: 75, opacity: 80, size: 85, density: 60, trail: true },
        thumbnailUrl: null
      },

      // Artistic Effects
      {
        name: "Oil Painting",
        category: "artistic",
        type: "painterly",
        properties: { intensity: 70, opacity: 85, brushSize: 8, texture: 75, blending: 60 },
        thumbnailUrl: "https://images.unsplash.com/photo-1578662015632-bf5f8b2a8146?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=80"
      },
      {
        name: "Watercolor",
        category: "artistic",
        type: "watercolor",
        properties: { intensity: 65, opacity: 90, flow: 70, bleeding: 80, transparency: 85 },
        thumbnailUrl: "https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=80"
      },
      {
        name: "Sketch",
        category: "artistic",
        type: "sketch",
        properties: { intensity: 80, opacity: 75, lineWeight: 6, crossHatch: 50, detail: 70 },
        thumbnailUrl: "https://images.unsplash.com/photo-1572715376851-7a1b9b44dac2?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=80"
      },

      // Vintage Effects  
      {
        name: "Film Grain",
        category: "vintage",
        type: "grain",
        properties: { intensity: 75, opacity: 80, grainSize: 2, roughness: 60, aged: 70 },
        thumbnailUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=80"
      },
      {
        name: "Sepia Tone",
        category: "vintage",
        type: "sepia",
        properties: { intensity: 85, opacity: 90, warmth: 80, fade: 60, vignette: 40 },
        thumbnailUrl: "https://images.unsplash.com/photo-1533158628620-7e77de1c2dce?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=80"
      },
      {
        name: "Retro Filter",
        category: "vintage",
        type: "retro",
        properties: { intensity: 75, opacity: 85, contrast: 110, saturation: 120, hue: 15 },
        thumbnailUrl: "https://images.unsplash.com/photo-1594736797933-d0e501ba2fe6?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=80"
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
