import { projects, effectTemplates, samplePhotos, type Project, type InsertProject, type EffectTemplate, type InsertEffectTemplate, type SamplePhoto, type InsertSamplePhoto } from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";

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

  // Sample Photos
  getSamplePhoto(id: string): Promise<SamplePhoto | undefined>;
  createSamplePhoto(photo: InsertSamplePhoto): Promise<SamplePhoto>;
  getSamplePhotosByCategory(category: string): Promise<SamplePhoto[]>;
  getAllSamplePhotos(): Promise<SamplePhoto[]>;
}

export class MemStorage implements IStorage {
  private projects: Map<number, Project>;
  private effectTemplates: Map<number, EffectTemplate>;
  private samplePhotos: Map<string, SamplePhoto>;
  private currentProjectId: number;
  private currentTemplateId: number;

  constructor() {
    this.projects = new Map();
    this.effectTemplates = new Map();
    this.samplePhotos = new Map();
    this.currentProjectId = 1;
    this.currentTemplateId = 1;
    
    // Initialize with sample data
    this.initializeEffectTemplates();
    this.initializeSamplePhotos();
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

  private initializeSamplePhotos() {
    const samplePhotos: SamplePhoto[] = [
      // Custom gradient samples - 100% reliable
      {
        id: "gradient1",
        name: "Sunset Gradient",
        url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 800 600'%3E%3Cdefs%3E%3ClinearGradient id='sunset' x1='0%25' y1='0%25' x2='0%25' y2='100%25'%3E%3Cstop offset='0%25' style='stop-color:%23FF6B6B;stop-opacity:1' /%3E%3Cstop offset='25%25' style='stop-color:%23FF8E53;stop-opacity:1' /%3E%3Cstop offset='50%25' style='stop-color:%23FF6B9D;stop-opacity:1' /%3E%3Cstop offset='75%25' style='stop-color:%23C44569;stop-opacity:1' /%3E%3Cstop offset='100%25' style='stop-color:%234834D4;stop-opacity:1' /%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='800' height='600' fill='url(%23sunset)' /%3E%3C/svg%3E",
        category: "gradient",
        thumbnailUrl: null,
        description: "Beautiful sunset gradient for testing effects",
        createdAt: new Date()
      },
      {
        id: "gradient2",
        name: "Purple Dreams",
        url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 800 600'%3E%3Cdefs%3E%3CradialGradient id='purple' cx='50%25' cy='50%25' r='50%25'%3E%3Cstop offset='0%25' style='stop-color:%23667eea;stop-opacity:1' /%3E%3Cstop offset='50%25' style='stop-color:%23764ba2;stop-opacity:1' /%3E%3Cstop offset='100%25' style='stop-color:%23f093fb;stop-opacity:1' /%3E%3C/radialGradient%3E%3C/defs%3E%3Crect width='800' height='600' fill='url(%23purple)' /%3E%3C/svg%3E",
        category: "gradient",
        thumbnailUrl: null,
        description: "Purple radial gradient perfect for dreamy effects",
        createdAt: new Date()
      },
      {
        id: "gradient3",
        name: "Modern Squares",
        url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 800 600'%3E%3Cdefs%3E%3Cpattern id='squares' x='0' y='0' width='100' height='100' patternUnits='userSpaceOnUse'%3E%3Crect x='0' y='0' width='50' height='50' fill='%2306D6A0'/%3E%3Crect x='50' y='50' width='50' height='50' fill='%23118AB2'/%3E%3C/pattern%3E%3C/defs%3E%3Crect width='800' height='600' fill='%23073B4C'/%3E%3Crect width='800' height='600' fill='url(%23squares)' opacity='0.7'/%3E%3C/svg%3E",
        category: "pattern",
        thumbnailUrl: null,
        description: "Modern geometric pattern with squares",
        createdAt: new Date()
      },
      {
        id: "gradient4",
        name: "Diamond Pattern",
        url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 800 600'%3E%3Cdefs%3E%3Cpattern id='diamonds' x='0' y='0' width='60' height='60' patternUnits='userSpaceOnUse'%3E%3Cpolygon points='30,0 60,30 30,60 0,30' fill='%23FFD93D'/%3E%3C/pattern%3E%3C/defs%3E%3Crect width='800' height='600' fill='%236BCF7F'/%3E%3Crect width='800' height='600' fill='url(%23diamonds)' opacity='0.6'/%3E%3C/svg%3E",
        category: "pattern",
        thumbnailUrl: null,
        description: "Golden diamond pattern on green background",
        createdAt: new Date()
      },
      // Professional stock photos - free from Unsplash
      {
        id: "stock1",
        name: "Ocean Waves",
        url: "https://images.unsplash.com/photo-1505142468610-359e7d316be0?w=800&h=600&fit=crop&crop=center",
        category: "nature",
        thumbnailUrl: "https://images.unsplash.com/photo-1505142468610-359e7d316be0?w=200&h=150&fit=crop&crop=center",
        description: "Beautiful ocean waves perfect for water effects",
        createdAt: new Date()
      },
      {
        id: "stock2",
        name: "Geometric Circles",
        url: "https://images.unsplash.com/photo-1557683316-973673baf926?w=800&h=600&fit=crop&crop=center",
        category: "abstract",
        thumbnailUrl: "https://images.unsplash.com/photo-1557683316-973673baf926?w=200&h=150&fit=crop&crop=center",
        description: "Abstract geometric circles and gradients",
        createdAt: new Date()
      },
      {
        id: "stock3",
        name: "Forest Path",
        url: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&h=600&fit=crop&crop=center",
        category: "nature",
        thumbnailUrl: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=200&h=150&fit=crop&crop=center",
        description: "Mystical forest path through tall trees",
        createdAt: new Date()
      },
      {
        id: "stock4",
        name: "Golden Hour Cityscape",
        url: "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=800&h=600&fit=crop&crop=center",
        category: "urban",
        thumbnailUrl: "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=200&h=150&fit=crop&crop=center",
        description: "City skyline during golden hour lighting",
        createdAt: new Date()
      },
      {
        id: "stock5",
        name: "Moon and Stars",
        url: "https://images.unsplash.com/photo-1502134249126-9f3755a50d78?w=800&h=600&fit=crop&crop=center",
        category: "space",
        thumbnailUrl: "https://images.unsplash.com/photo-1502134249126-9f3755a50d78?w=200&h=150&fit=crop&crop=center",
        description: "Night sky with moon and stars",
        createdAt: new Date()
      },
      {
        id: "stock6",
        name: "Cosmic Nebula",
        url: "https://images.unsplash.com/photo-1446776877081-d282a0f896e2?w=800&h=600&fit=crop&crop=center",
        category: "space",
        thumbnailUrl: "https://images.unsplash.com/photo-1446776877081-d282a0f896e2?w=200&h=150&fit=crop&crop=center",
        description: "Colorful cosmic nebula in deep space",
        createdAt: new Date()
      },
      {
        id: "stock7",
        name: "Cosmic Galaxy",
        url: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=800&h=600&fit=crop&crop=center",
        category: "space",
        thumbnailUrl: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=200&h=150&fit=crop&crop=center",
        description: "Stunning galaxy with spiral arms and cosmic dust",
        createdAt: new Date()
      }
    ];

    samplePhotos.forEach(photo => {
      this.samplePhotos.set(photo.id, photo);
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

  // Sample Photos
  async getSamplePhoto(id: string): Promise<SamplePhoto | undefined> {
    return this.samplePhotos.get(id);
  }

  async createSamplePhoto(photo: InsertSamplePhoto): Promise<SamplePhoto> {
    const newPhoto: SamplePhoto = {
      ...photo,
      createdAt: new Date()
    };
    this.samplePhotos.set(newPhoto.id, newPhoto);
    return newPhoto;
  }

  async getSamplePhotosByCategory(category: string): Promise<SamplePhoto[]> {
    return Array.from(this.samplePhotos.values())
      .filter(photo => photo.category === category);
  }

  async getAllSamplePhotos(): Promise<SamplePhoto[]> {
    return Array.from(this.samplePhotos.values());
  }
}

// Database Storage Implementation
export class DatabaseStorage implements IStorage {
  // Projects
  async getProject(id: number): Promise<Project | undefined> {
    const [project] = await db.select().from(projects).where(eq(projects.id, id));
    return project || undefined;
  }

  async createProject(project: InsertProject): Promise<Project> {
    const [newProject] = await db
      .insert(projects)
      .values({
        ...project,
        createdAt: new Date().toISOString()
      })
      .returning();
    return newProject;
  }

  async updateProject(id: number, updates: Partial<InsertProject>): Promise<Project | undefined> {
    const [updated] = await db
      .update(projects)
      .set(updates)
      .where(eq(projects.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteProject(id: number): Promise<boolean> {
    const result = await db.delete(projects).where(eq(projects.id, id));
    return result.rowCount > 0;
  }

  async getAllProjects(): Promise<Project[]> {
    return await db.select().from(projects);
  }

  // Effect Templates
  async getEffectTemplate(id: number): Promise<EffectTemplate | undefined> {
    const [template] = await db.select().from(effectTemplates).where(eq(effectTemplates.id, id));
    return template || undefined;
  }

  async createEffectTemplate(template: InsertEffectTemplate): Promise<EffectTemplate> {
    const [newTemplate] = await db
      .insert(effectTemplates)
      .values(template)
      .returning();
    return newTemplate;
  }

  async getEffectTemplatesByCategory(category: string): Promise<EffectTemplate[]> {
    return await db.select().from(effectTemplates).where(eq(effectTemplates.category, category));
  }

  async getAllEffectTemplates(): Promise<EffectTemplate[]> {
    return await db.select().from(effectTemplates);
  }

  // Sample Photos
  async getSamplePhoto(id: string): Promise<SamplePhoto | undefined> {
    const [photo] = await db.select().from(samplePhotos).where(eq(samplePhotos.id, id));
    return photo || undefined;
  }

  async createSamplePhoto(photo: InsertSamplePhoto): Promise<SamplePhoto> {
    const [newPhoto] = await db
      .insert(samplePhotos)
      .values(photo)
      .returning();
    return newPhoto;
  }

  async getSamplePhotosByCategory(category: string): Promise<SamplePhoto[]> {
    return await db.select().from(samplePhotos).where(eq(samplePhotos.category, category));
  }

  async getAllSamplePhotos(): Promise<SamplePhoto[]> {
    return await db.select().from(samplePhotos);
  }
}

export const storage = new MemStorage();