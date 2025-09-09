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
      // Premium artistic sample images - 100% reliable and visually stunning
      {
        id: "art1",
        name: "Golden Hour Portrait",
        url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 800 600'%3E%3Cdefs%3E%3CradialGradient id='goldenHour' cx='30%25' cy='20%25' r='80%25'%3E%3Cstop offset='0%25' style='stop-color:%23FFE4B5;stop-opacity:1' /%3E%3Cstop offset='20%25' style='stop-color:%23FFA500;stop-opacity:0.9' /%3E%3Cstop offset='50%25' style='stop-color:%23FF6B35;stop-opacity:0.7' /%3E%3Cstop offset='80%25' style='stop-color:%23D2691E;stop-opacity:0.5' /%3E%3Cstop offset='100%25' style='stop-color:%23654321;stop-opacity:0.3' /%3E%3C/radialGradient%3E%3ClinearGradient id='silhouette' x1='0%25' y1='100%25' x2='0%25' y2='50%25'%3E%3Cstop offset='0%25' style='stop-color:%23000000;stop-opacity:0.8' /%3E%3Cstop offset='100%25' style='stop-color:%23000000;stop-opacity:0.2' /%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='800' height='600' fill='url(%23goldenHour)' /%3E%3Cellipse cx='400' cy='400' rx='300' ry='120' fill='url(%23silhouette)' opacity='0.6'/%3E%3Ccircle cx='200' cy='150' r='80' fill='%23FFD700' opacity='0.9'/%3E%3Cpath d='M350,350 Q380,280 420,350 Q450,400 420,450 Q380,420 350,350' fill='%23000000' opacity='0.7'/%3E%3C/svg%3E",
        category: "portrait",
        thumbnailUrl: null,
        description: "Warm golden hour lighting perfect for portrait effects",
        createdAt: new Date()
      },
      {
        id: "art2", 
        name: "Abstract Fluid Art",
        url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 800 600'%3E%3Cdefs%3E%3CradialGradient id='fluid1' cx='20%25' cy='30%25' r='60%25'%3E%3Cstop offset='0%25' style='stop-color:%23FF6B9D;stop-opacity:1' /%3E%3Cstop offset='40%25' style='stop-color:%23C44569;stop-opacity:0.8' /%3E%3Cstop offset='100%25' style='stop-color:%234834D4;stop-opacity:0.6' /%3E%3C/radialGradient%3E%3CradialGradient id='fluid2' cx='80%25' cy='70%25' r='50%25'%3E%3Cstop offset='0%25' style='stop-color:%2300D4FF;stop-opacity:1' /%3E%3Cstop offset='50%25' style='stop-color:%23667eea;stop-opacity:0.8' /%3E%3Cstop offset='100%25' style='stop-color:%23764ba2;stop-opacity:0.4' /%3E%3C/radialGradient%3E%3C/defs%3E%3Crect width='800' height='600' fill='%23000011'/%3E%3Cpath d='M0,200 Q200,100 400,200 T800,150 L800,600 L0,600 Z' fill='url(%23fluid1)' opacity='0.9'/%3E%3Cpath d='M0,400 Q300,300 600,400 T800,350 L800,600 L0,600 Z' fill='url(%23fluid2)' opacity='0.8'/%3E%3Cpath d='M100,100 Q400,50 700,200 Q600,350 300,300 Q150,250 100,100' fill='%23FFFFFF' opacity='0.1'/%3E%3C/svg%3E",
        category: "abstract",
        thumbnailUrl: null,
        description: "Flowing abstract art with vibrant gradients",
        createdAt: new Date()
      },
      {
        id: "art3",
        name: "Mystic Forest",
        url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 800 600'%3E%3Cdefs%3E%3ClinearGradient id='forestBg' x1='0%25' y1='0%25' x2='0%25' y2='100%25'%3E%3Cstop offset='0%25' style='stop-color:%234A90E2;stop-opacity:1' /%3E%3Cstop offset='30%25' style='stop-color:%235D4E75;stop-opacity:1' /%3E%3Cstop offset='70%25' style='stop-color:%23228B22;stop-opacity:1' /%3E%3Cstop offset='100%25' style='stop-color:%23006400;stop-opacity:1' /%3E%3C/linearGradient%3E%3CradialGradient id='mysticalGlow' cx='60%25' cy='40%25' r='30%25'%3E%3Cstop offset='0%25' style='stop-color:%23FFFFFF;stop-opacity:0.8' /%3E%3Cstop offset='50%25' style='stop-color:%2300D4FF;stop-opacity:0.4' /%3E%3Cstop offset='100%25' style='stop-color:%2300D4FF;stop-opacity:0' /%3E%3C/radialGradient%3E%3C/defs%3E%3Crect width='800' height='600' fill='url(%23forestBg)' /%3E%3Cpath d='M100,600 L120,100 L140,100 L160,600 Z' fill='%23654321'/%3E%3Cpath d='M250,600 L270,150 L290,150 L310,600 Z' fill='%23654321'/%3E%3Cpath d='M400,600 L420,80 L440,80 L460,600 Z' fill='%23654321'/%3E%3Cpath d='M550,600 L570,120 L590,120 L610,600 Z' fill='%23654321'/%3E%3Cpath d='M680,600 L700,180 L720,180 L740,600 Z' fill='%23654321'/%3E%3Cellipse cx='130' cy='100' rx='50' ry='100' fill='%23006400'/%3E%3Cellipse cx='280' cy='150' rx='60' ry='80' fill='%23006400'/%3E%3Cellipse cx='430' cy='80' rx='80' ry='120' fill='%23006400'/%3E%3Cellipse cx='580' cy='120' rx='45' ry='90' fill='%23006400'/%3E%3Cellipse cx='710' cy='180' rx='40' ry='70' fill='%23006400'/%3E%3Ccircle cx='480' cy='240' r='120' fill='url(%23mysticalGlow)'/%3E%3Cpath d='M50,550 Q400,500 750,550 L750,600 L50,600 Z' fill='%232F4F2F' opacity='0.8'/%3E%3C/svg%3E",
        category: "nature",
        thumbnailUrl: null,
        description: "Enchanted forest with mystical glowing elements",
        createdAt: new Date()
      },
      {
        id: "art4",
        name: "Neon Cityscape",
        url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 800 600'%3E%3Cdefs%3E%3ClinearGradient id='neonSky' x1='0%25' y1='0%25' x2='0%25' y2='100%25'%3E%3Cstop offset='0%25' style='stop-color:%23000011;stop-opacity:1' /%3E%3Cstop offset='30%25' style='stop-color:%234A0E4E;stop-opacity:1' /%3E%3Cstop offset='70%25' style='stop-color:%23C44569;stop-opacity:1' /%3E%3Cstop offset='100%25' style='stop-color:%23FF6B35;stop-opacity:1' /%3E%3C/linearGradient%3E%3CradialGradient id='neonGlow1' cx='50%25' cy='50%25' r='10%25'%3E%3Cstop offset='0%25' style='stop-color:%23FF1493;stop-opacity:1' /%3E%3Cstop offset='100%25' style='stop-color:%23FF1493;stop-opacity:0' /%3E%3C/radialGradient%3E%3CradialGradient id='neonGlow2' cx='50%25' cy='50%25' r='10%25'%3E%3Cstop offset='0%25' style='stop-color:%2300FFFF;stop-opacity:1' /%3E%3Cstop offset='100%25' style='stop-color:%2300FFFF;stop-opacity:0' /%3E%3C/radialGradient%3E%3C/defs%3E%3Crect width='800' height='600' fill='url(%23neonSky)' /%3E%3Crect x='50' y='200' width='60' height='400' fill='%231a1a1a'/%3E%3Crect x='140' y='150' width='80' height='450' fill='%232a2a2a'/%3E%3Crect x='250' y='100' width='100' height='500' fill='%231a1a1a'/%3E%3Crect x='380' y='180' width='70' height='420' fill='%232a2a2a'/%3E%3Crect x='480' y='120' width='90' height='480' fill='%231a1a1a'/%3E%3Crect x='600' y='250' width='75' height='350' fill='%232a2a2a'/%3E%3Crect x='700' y='180' width='60' height='420' fill='%231a1a1a'/%3E%3Crect x='60' y='220' width='40' height='4' fill='url(%23neonGlow1)'/%3E%3Crect x='160' y='200' width='40' height='4' fill='url(%23neonGlow2)'/%3E%3Crect x='270' y='160' width='60' height='4' fill='url(%23neonGlow1)'/%3E%3Crect x='390' y='220' width='30' height='4' fill='url(%23neonGlow2)'/%3E%3Crect x='500' y='180' width='50' height='4' fill='url(%23neonGlow1)'/%3E%3Crect x='620' y='290' width='35' height='4' fill='url(%23neonGlow2)'/%3E%3C/svg%3E",
        category: "urban",
        thumbnailUrl: null,
        description: "Cyberpunk neon-lit cityscape at night",
        createdAt: new Date()
      },
      {
        id: "art5",
        name: "Crystal Prism",
        url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 800 600'%3E%3Cdefs%3E%3ClinearGradient id='prism1' x1='0%25' y1='0%25' x2='100%25' y2='100%25'%3E%3Cstop offset='0%25' style='stop-color:%23FFFFFF;stop-opacity:0.9' /%3E%3Cstop offset='20%25' style='stop-color:%23FF1493;stop-opacity:0.7' /%3E%3Cstop offset='40%25' style='stop-color:%2300BFFF;stop-opacity:0.8' /%3E%3Cstop offset='60%25' style='stop-color:%2300FF7F;stop-opacity:0.7' /%3E%3Cstop offset='80%25' style='stop-color:%23FFD700;stop-opacity:0.8' /%3E%3Cstop offset='100%25' style='stop-color:%23FF4500;stop-opacity:0.6' /%3E%3C/linearGradient%3E%3CradialGradient id='background' cx='50%25' cy='50%25' r='70%25'%3E%3Cstop offset='0%25' style='stop-color:%23F8F8FF;stop-opacity:1' /%3E%3Cstop offset='100%25' style='stop-color:%234169E1;stop-opacity:1' /%3E%3C/radialGradient%3E%3C/defs%3E%3Crect width='800' height='600' fill='url(%23background)' /%3E%3Cpath d='M400,100 L600,300 L400,500 L200,300 Z' fill='url(%23prism1)' opacity='0.8'/%3E%3Cpath d='M400,100 L600,300 L400,200 Z' fill='%23FFFFFF' opacity='0.6'/%3E%3Cpath d='M600,300 L400,500 L500,400 Z' fill='%23000000' opacity='0.2'/%3E%3Cpath d='M400,500 L200,300 L300,400 Z' fill='%23000000' opacity='0.3'/%3E%3Cpath d='M200,300 L400,100 L300,200 Z' fill='%23FFFFFF' opacity='0.4'/%3E%3Ccircle cx='150' cy='150' r='20' fill='%23FFFFFF' opacity='0.5'/%3E%3Ccircle cx='650' cy='450' r='25' fill='%23FFFFFF' opacity='0.4'/%3E%3Ccircle cx='700' cy='200' r='15' fill='%23FFFFFF' opacity='0.6'/%3E%3C/svg%3E",
        category: "abstract",
        thumbnailUrl: null,
        description: "Rainbow crystal prism with light refraction",
        createdAt: new Date()
      },
      {
        id: "art6",
        name: "Underwater Scene",
        url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 800 600'%3E%3Cdefs%3E%3ClinearGradient id='underwater' x1='0%25' y1='0%25' x2='0%25' y2='100%25'%3E%3Cstop offset='0%25' style='stop-color:%2300CED1;stop-opacity:1' /%3E%3Cstop offset='30%25' style='stop-color:%234682B4;stop-opacity:1' /%3E%3Cstop offset='70%25' style='stop-color:%23191970;stop-opacity:1' /%3E%3Cstop offset='100%25' style='stop-color:%23000080;stop-opacity:1' /%3E%3C/linearGradient%3E%3CradialGradient id='lightRay' cx='30%25' cy='10%25' r='60%25'%3E%3Cstop offset='0%25' style='stop-color:%23FFFFFF;stop-opacity:0.6' /%3E%3Cstop offset='50%25' style='stop-color:%2300FFFF;stop-opacity:0.3' /%3E%3Cstop offset='100%25' style='stop-color:%2300FFFF;stop-opacity:0' /%3E%3C/radialGradient%3E%3CradialGradient id='coral1' cx='50%25' cy='50%25' r='50%25'%3E%3Cstop offset='0%25' style='stop-color:%23FF6347;stop-opacity:1' /%3E%3Cstop offset='100%25' style='stop-color:%23FF4500;stop-opacity:0.8' /%3E%3C/radialGradient%3E%3C/defs%3E%3Crect width='800' height='600' fill='url(%23underwater)' /%3E%3Cpath d='M0,0 L400,300 L0,600 Z' fill='url(%23lightRay)' opacity='0.4'/%3E%3Cellipse cx='150' cy='500' rx='80' ry='60' fill='url(%23coral1)' /%3E%3Cellipse cx='650' cy='480' rx='60' ry='80' fill='%23FF69B4' opacity='0.8'/%3E%3Cpath d='M200,400 Q250,350 300,400 Q350,450 300,500 Q250,450 200,400' fill='%23FFD700' opacity='0.7'/%3E%3Ccircle cx='500' cy='200' r='15' fill='%23FFFFFF' opacity='0.8'/%3E%3Ccircle cx='600' cy='250' r='12' fill='%23FFFFFF' opacity='0.6'/%3E%3Ccircle cx='480' cy='180' r='8' fill='%23FFFFFF' opacity='0.9'/%3E%3Ccircle cx='450' cy='300' r='20' fill='%2300FFFF' opacity='0.5'/%3E%3Ccircle cx='550' cy='350' r='25' fill='%2300FFFF' opacity='0.3'/%3E%3C/svg%3E",
        category: "nature",
        thumbnailUrl: null,
        description: "Deep ocean scene with coral and light rays",
        createdAt: new Date()
      },
      {
        id: "art7",
        name: "Cosmic Aurora",
        url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 800 600'%3E%3Cdefs%3E%3ClinearGradient id='aurora' x1='0%25' y1='0%25' x2='100%25' y2='50%25'%3E%3Cstop offset='0%25' style='stop-color:%2300FF7F;stop-opacity:0.8' /%3E%3Cstop offset='25%25' style='stop-color:%2300BFFF;stop-opacity:0.7' /%3E%3Cstop offset='50%25' style='stop-color:%23FF1493;stop-opacity:0.8' /%3E%3Cstop offset='75%25' style='stop-color:%23FFD700;stop-opacity:0.6' /%3E%3Cstop offset='100%25' style='stop-color:%23FF6347;stop-opacity:0.7' /%3E%3C/linearGradient%3E%3CradialGradient id='space' cx='50%25' cy='50%25' r='70%25'%3E%3Cstop offset='0%25' style='stop-color:%23191970;stop-opacity:1' /%3E%3Cstop offset='70%25' style='stop-color:%23000000;stop-opacity:1' /%3E%3Cstop offset='100%25' style='stop-color:%23000000;stop-opacity:1' /%3E%3C/radialGradient%3E%3C/defs%3E%3Crect width='800' height='600' fill='url(%23space)' /%3E%3Cpath d='M0,100 Q200,200 400,150 T800,200 Q700,300 500,250 T100,300 Q200,200 0,100 Z' fill='url(%23aurora)' opacity='0.9'/%3E%3Cpath d='M0,200 Q300,250 600,200 T800,250 Q600,350 300,300 T0,350 Q200,300 0,200 Z' fill='url(%23aurora)' opacity='0.7' transform='rotate(10 400 300)'/%3E%3Ccircle cx='100' cy='50' r='2' fill='%23FFFFFF'/%3E%3Ccircle cx='200' cy='80' r='1.5' fill='%23FFFFFF'/%3E%3Ccircle cx='350' cy='40' r='2.5' fill='%23FFFFFF'/%3E%3Ccircle cx='500' cy='60' r='1' fill='%23FFFFFF'/%3E%3Ccircle cx='650' cy='90' r='2' fill='%23FFFFFF'/%3E%3Ccircle cx='750' cy='50' r='1.5' fill='%23FFFFFF'/%3E%3Ccircle cx='150' cy='500' r='1' fill='%23FFFFFF'/%3E%3Ccircle cx='400' cy='550' r='2' fill='%23FFFFFF'/%3E%3Ccircle cx='600' cy='520' r='1.5' fill='%23FFFFFF'/%3E%3C/svg%3E",
        category: "space",
        thumbnailUrl: null,
        description: "Spectacular aurora borealis in space",
        createdAt: new Date()
      },
      {
        id: "art8",
        name: "Rose Gold Elegance",
        url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 800 600'%3E%3Cdefs%3E%3CradialGradient id='roseGold' cx='50%25' cy='40%25' r='70%25'%3E%3Cstop offset='0%25' style='stop-color:%23FFFFFF;stop-opacity:1' /%3E%3Cstop offset='30%25' style='stop-color:%23FFE4E1;stop-opacity:1' /%3E%3Cstop offset='60%25' style='stop-color:%23E8B4B8;stop-opacity:1' /%3E%3Cstop offset='100%25' style='stop-color:%23C0392B;stop-opacity:1' /%3E%3C/radialGradient%3E%3ClinearGradient id='roseAccent' x1='0%25' y1='0%25' x2='100%25' y2='100%25'%3E%3Cstop offset='0%25' style='stop-color:%23FFD700;stop-opacity:0.8' /%3E%3Cstop offset='50%25' style='stop-color:%23E8B4B8;stop-opacity:0.9' /%3E%3Cstop offset='100%25' style='stop-color:%23CD5C5C;stop-opacity:0.7' /%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='800' height='600' fill='url(%23roseGold)' /%3E%3Ccircle cx='300' cy='250' r='120' fill='%23FFFFFF' opacity='0.3'/%3E%3Ccircle cx='500' cy='350' r='80' fill='%23FFE4E1' opacity='0.5'/%3E%3Cpath d='M200,400 Q300,300 400,400 Q500,500 400,600 Q300,500 200,400' fill='url(%23roseAccent)' opacity='0.6'/%3E%3Cpath d='M600,200 Q650,150 700,200 Q750,250 700,300 Q650,250 600,200' fill='%23FFD700' opacity='0.4'/%3E%3Ccircle cx='150' cy='150' r='40' fill='%23FFFFFF' opacity='0.2'/%3E%3Ccircle cx='650' cy='450' r='60' fill='%23E8B4B8' opacity='0.3'/%3E%3Cpath d='M100,500 Q150,480 200,500 Q150,520 100,500' fill='%23FFD700' opacity='0.5'/%3E%3C/svg%3E",
        category: "elegant",
        thumbnailUrl: null,
        description: "Luxurious rose gold and white composition",
        createdAt: new Date()
      },
      {
        id: "art9",
        name: "Electric Storm",
        url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 800 600'%3E%3Cdefs%3E%3ClinearGradient id='storm' x1='0%25' y1='0%25' x2='0%25' y2='100%25'%3E%3Cstop offset='0%25' style='stop-color:%23483D8B;stop-opacity:1' /%3E%3Cstop offset='40%25' style='stop-color:%232F4F4F;stop-opacity:1' /%3E%3Cstop offset='80%25' style='stop-color:%23000000;stop-opacity:1' /%3E%3Cstop offset='100%25' style='stop-color:%23191970;stop-opacity:1' /%3E%3C/linearGradient%3E%3CradialGradient id='lightning' cx='50%25' cy='30%25' r='20%25'%3E%3Cstop offset='0%25' style='stop-color:%23FFFFFF;stop-opacity:1' /%3E%3Cstop offset='30%25' style='stop-color:%2300FFFF;stop-opacity:0.8' /%3E%3Cstop offset='100%25' style='stop-color:%2300FFFF;stop-opacity:0' /%3E%3C/radialGradient%3E%3C/defs%3E%3Crect width='800' height='600' fill='url(%23storm)' /%3E%3Cpath d='M300,50 L320,150 L310,150 L330,250 L300,250 L340,350 L280,350 L300,50' fill='%23FFFFFF' opacity='0.9'/%3E%3Cpath d='M500,80 L520,180 L510,180 L530,280 L500,280 L540,380 L480,380 L500,80' fill='%2300FFFF' opacity='0.8'/%3E%3Cpath d='M150,100 L170,200 L160,200 L180,300 L150,300 L190,400 L130,400 L150,100' fill='%23FFFF00' opacity='0.7'/%3E%3Ccircle cx='400' cy='180' r='100' fill='url(%23lightning)' opacity='0.6'/%3E%3Ccircle cx='200' cy='300' r='60' fill='%23FFFFFF' opacity='0.2'/%3E%3Ccircle cx='600' cy='400' r='80' fill='%2300FFFF' opacity='0.3'/%3E%3Cpath d='M0,450 Q200,400 400,450 T800,450 L800,600 L0,600 Z' fill='%232F4F4F' opacity='0.8'/%3E%3C/svg%3E",
        category: "dramatic",
        thumbnailUrl: null,
        description: "Powerful electric storm with lightning bolts",
        createdAt: new Date()
      },
      {
        id: "art10",
        name: "Zen Garden",
        url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 800 600'%3E%3Cdefs%3E%3CradialGradient id='zen' cx='50%25' cy='50%25' r='80%25'%3E%3Cstop offset='0%25' style='stop-color:%23F5F5DC;stop-opacity:1' /%3E%3Cstop offset='60%25' style='stop-color:%23DEB887;stop-opacity:1' /%3E%3Cstop offset='100%25' style='stop-color:%23D2691E;stop-opacity:1' /%3E%3C/radialGradient%3E%3ClinearGradient id='bamboo' x1='0%25' y1='0%25' x2='0%25' y2='100%25'%3E%3Cstop offset='0%25' style='stop-color:%23228B22;stop-opacity:1' /%3E%3Cstop offset='100%25' style='stop-color:%23006400;stop-opacity:1' /%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='800' height='600' fill='url(%23zen)' /%3E%3Ccircle cx='400' cy='300' r='150' fill='%23FFFFFF' opacity='0.8'/%3E%3Ccircle cx='400' cy='300' r='120' fill='%23000000' opacity='0.8'/%3E%3Ccircle cx='400' cy='300' r='90' fill='%23FFFFFF' opacity='0.8'/%3E%3Cpath d='M400,300 Q500,200 600,300 Q500,400 400,300' fill='%23000000' opacity='0.8'/%3E%3Cpath d='M400,300 Q300,400 200,300 Q300,200 400,300' fill='%23FFFFFF' opacity='0.8'/%3E%3Crect x='100' y='100' width='20' height='400' fill='url(%23bamboo)' /%3E%3Crect x='680' y='150' width='20' height='350' fill='url(%23bamboo)' /%3E%3Crect x='120' y='180' width='15' height='200' fill='url(%23bamboo)' /%3E%3Crect x='700' y='200' width='15' height='180' fill='url(%23bamboo)' /%3E%3Ccircle cx='200' cy='150' r='25' fill='%23708090'/%3E%3Ccircle cx='600' cy='450' r='30' fill='%23708090'/%3E%3Ccircle cx='150' cy='400' r='20' fill='%23708090'/%3E%3Cpath d='M50,500 Q200,480 350,500 Q500,520 650,500 Q750,490 800,500 L800,600 L0,600 Z' fill='%23C0C0C0' opacity='0.3'/%3E%3C/svg%3E",
        category: "zen",
        thumbnailUrl: null,
        description: "Peaceful zen garden with yin-yang symbol",
        createdAt: new Date()
      },
      {
        id: "art11",
        name: "Holographic Dreams",
        url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 800 600'%3E%3Cdefs%3E%3ClinearGradient id='holo1' x1='0%25' y1='0%25' x2='100%25' y2='100%25'%3E%3Cstop offset='0%25' style='stop-color:%23FF00FF;stop-opacity:0.8' /%3E%3Cstop offset='16%25' style='stop-color:%23FF0080;stop-opacity:0.8' /%3E%3Cstop offset='33%25' style='stop-color:%23FF0000;stop-opacity:0.8' /%3E%3Cstop offset='50%25' style='stop-color:%23FF8000;stop-opacity:0.8' /%3E%3Cstop offset='66%25' style='stop-color:%23FFFF00;stop-opacity:0.8' /%3E%3Cstop offset='83%25' style='stop-color:%2300FF00;stop-opacity:0.8' /%3E%3Cstop offset='100%25' style='stop-color:%2300FFFF;stop-opacity:0.8' /%3E%3C/linearGradient%3E%3CradialGradient id='holo2' cx='70%25' cy='30%25' r='50%25'%3E%3Cstop offset='0%25' style='stop-color:%23FFFFFF;stop-opacity:1' /%3E%3Cstop offset='30%25' style='stop-color:%2300FFFF;stop-opacity:0.7' /%3E%3Cstop offset='60%25' style='stop-color:%23FF00FF;stop-opacity:0.5' /%3E%3Cstop offset='100%25' style='stop-color:%23FF00FF;stop-opacity:0' /%3E%3C/radialGradient%3E%3C/defs%3E%3Crect width='800' height='600' fill='%23000020'/%3E%3Cpath d='M0,200 Q200,100 400,200 T800,200 Q600,300 400,200 T0,200 Z' fill='url(%23holo1)' opacity='0.9'/%3E%3Cpath d='M0,400 Q300,300 600,400 T800,400 Q500,500 200,400 T0,400 Z' fill='url(%23holo1)' opacity='0.7' transform='rotate(45 400 300)'/%3E%3Ccircle cx='560' cy='180' r='120' fill='url(%23holo2)' opacity='0.8'/%3E%3Ccircle cx='200' cy='400' r='80' fill='%23FFFFFF' opacity='0.6'/%3E%3Cpath d='M100,100 Q200,50 300,100 T500,100 Q600,150 500,200 Q400,150 300,200 T100,100 Z' fill='%2300FFFF' opacity='0.4'/%3E%3Cpath d='M300,450 Q400,400 500,450 T700,450 Q600,500 500,450 T300,450 Z' fill='%23FF00FF' opacity='0.5'/%3E%3Ccircle cx='650' cy='500' r='40' fill='%23FFFF00' opacity='0.6'/%3E%3C/svg%3E",
        category: "futuristic",
        thumbnailUrl: null,
        description: "Futuristic holographic waves and effects",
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
      effects: project.effects || [],
      createdAt: new Date().toISOString()
    };
    this.projects.set(newProject.id, newProject);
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
    const newTemplate: EffectTemplate = {
      id: this.currentTemplateId++,
      ...template,
      thumbnailUrl: template.thumbnailUrl || null,
      visualIcon: template.visualIcon || null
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
      description: photo.description || null,
      thumbnailUrl: photo.thumbnailUrl || null,
      category: photo.category || 'gradient',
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
        name: project.name,
        imageUrl: project.imageUrl || null,
        effects: project.effects || [],
        exportSettings: project.exportSettings || null,
        createdAt: new Date().toISOString()
      })
      .returning();
    return newProject;
  }

  async updateProject(id: number, updates: Partial<InsertProject>): Promise<Project | undefined> {
    const updateData: any = {};
    if (updates.name !== undefined) updateData.name = updates.name;
    if (updates.imageUrl !== undefined) updateData.imageUrl = updates.imageUrl;
    if (updates.effects !== undefined) updateData.effects = updates.effects;
    if (updates.exportSettings !== undefined) updateData.exportSettings = updates.exportSettings;
    
    const [updated] = await db
      .update(projects)
      .set(updateData)
      .where(eq(projects.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteProject(id: number): Promise<boolean> {
    const result = await db.delete(projects).where(eq(projects.id, id));
    return (result.rowCount || 0) > 0;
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