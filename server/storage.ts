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
      // Reliable SVG-based sample images - 100% guaranteed to work
      {
        id: "nature1",
        name: "Ocean Waves",
        url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 800 600'%3E%3Cdefs%3E%3ClinearGradient id='ocean' x1='0%25' y1='0%25' x2='0%25' y2='100%25'%3E%3Cstop offset='0%25' style='stop-color:%2387CEEB;stop-opacity:1' /%3E%3Cstop offset='50%25' style='stop-color:%234682B4;stop-opacity:1' /%3E%3Cstop offset='100%25' style='stop-color:%23191970;stop-opacity:1' /%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='800' height='600' fill='url(%23ocean)' /%3E%3Cpath d='M0,300 Q200,250 400,300 T800,300 L800,600 L0,600 Z' fill='%23ffffff' opacity='0.3'/%3E%3Cpath d='M0,350 Q150,300 300,350 T600,350 T800,350 L800,600 L0,600 Z' fill='%23ffffff' opacity='0.2'/%3E%3C/svg%3E",
        category: "nature",
        thumbnailUrl: null,
        description: "Beautiful ocean waves perfect for water effects",
        createdAt: new Date()
      },
      {
        id: "abstract1",
        name: "Geometric Circles",
        url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 800 600'%3E%3Cdefs%3E%3CradialGradient id='circle1' cx='30%25' cy='30%25' r='40%25'%3E%3Cstop offset='0%25' style='stop-color:%23FF6B9D;stop-opacity:0.8' /%3E%3Cstop offset='100%25' style='stop-color:%23FF6B9D;stop-opacity:0' /%3E%3C/radialGradient%3E%3CradialGradient id='circle2' cx='70%25' cy='70%25' r='35%25'%3E%3Cstop offset='0%25' style='stop-color:%2300D4FF;stop-opacity:0.7' /%3E%3Cstop offset='100%25' style='stop-color:%2300D4FF;stop-opacity:0' /%3E%3C/radialGradient%3E%3C/defs%3E%3Crect width='800' height='600' fill='%231a1a2e'/%3E%3Ccircle cx='240' cy='180' r='200' fill='url(%23circle1)'/%3E%3Ccircle cx='560' cy='420' r='150' fill='url(%23circle2)'/%3E%3C/svg%3E",
        category: "abstract",
        thumbnailUrl: null,
        description: "Abstract geometric circles and gradients",
        createdAt: new Date()
      },
      {
        id: "nature2",
        name: "Forest Path",
        url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 800 600'%3E%3Cdefs%3E%3ClinearGradient id='forest' x1='0%25' y1='0%25' x2='0%25' y2='100%25'%3E%3Cstop offset='0%25' style='stop-color:%2387CEEB;stop-opacity:1' /%3E%3Cstop offset='30%25' style='stop-color:%23228B22;stop-opacity:1' /%3E%3Cstop offset='100%25' style='stop-color:%23006400;stop-opacity:1' /%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='800' height='600' fill='url(%23forest)' /%3E%3Cpath d='M300,600 L350,200 L370,200 L420,600 Z' fill='%23654321'/%3E%3Cpath d='M200,600 L230,300 L250,300 L280,600 Z' fill='%23654321'/%3E%3Cpath d='M500,600 L520,250 L540,250 L560,600 Z' fill='%23654321'/%3E%3Cellipse cx='360' cy='200' rx='40' ry='80' fill='%23228B22'/%3E%3Cellipse cx='240' cy='300' rx='35' ry='70' fill='%23228B22'/%3E%3Cellipse cx='530' cy='250' rx='30' ry='60' fill='%23228B22'/%3E%3Cpath d='M0,500 Q400,450 800,500 L800,600 L0,600 Z' fill='%238B4513' opacity='0.8'/%3E%3C/svg%3E",
        category: "nature",
        thumbnailUrl: null,
        description: "Mystical forest path through tall trees",
        createdAt: new Date()
      },
      {
        id: "urban1",
        name: "City Skyline",
        url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 800 600'%3E%3Cdefs%3E%3ClinearGradient id='sunset-sky' x1='0%25' y1='0%25' x2='0%25' y2='100%25'%3E%3Cstop offset='0%25' style='stop-color:%23FFB347;stop-opacity:1' /%3E%3Cstop offset='50%25' style='stop-color:%23FF6B35;stop-opacity:1' /%3E%3Cstop offset='100%25' style='stop-color:%23C44569;stop-opacity:1' /%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='800' height='600' fill='url(%23sunset-sky)' /%3E%3Crect x='50' y='300' width='80' height='300' fill='%23333333'/%3E%3Crect x='150' y='200' width='100' height='400' fill='%23444444'/%3E%3Crect x='270' y='150' width='120' height='450' fill='%23555555'/%3E%3Crect x='410' y='250' width='90' height='350' fill='%23333333'/%3E%3Crect x='520' y='180' width='110' height='420' fill='%23444444'/%3E%3Crect x='650' y='280' width='100' height='320' fill='%23555555'/%3E%3Crect x='65' y='320' width='10' height='15' fill='%23FFFF88'/%3E%3Crect x='85' y='300' width='10' height='15' fill='%23FFFF88'/%3E%3Crect x='170' y='220' width='12' height='15' fill='%23FFFF88'/%3E%3Crect x='200' y='240' width='12' height='15' fill='%23FFFF88'/%3E%3C/svg%3E",
        category: "urban",
        thumbnailUrl: null,
        description: "City skyline during golden hour lighting",
        createdAt: new Date()
      },
      {
        id: "space1",
        name: "Starry Night",
        url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 800 600'%3E%3Cdefs%3E%3CradialGradient id='night' cx='50%25' cy='30%25' r='70%25'%3E%3Cstop offset='0%25' style='stop-color:%23191970;stop-opacity:1' /%3E%3Cstop offset='100%25' style='stop-color:%23000000;stop-opacity:1' /%3E%3C/radialGradient%3E%3C/defs%3E%3Crect width='800' height='600' fill='url(%23night)' /%3E%3Ccircle cx='650' cy='100' r='40' fill='%23F5F5DC' opacity='0.9'/%3E%3Ccircle cx='645' cy='95' r='35' fill='%23FFFFFF' opacity='0.7'/%3E%3Ccircle cx='100' cy='80' r='2' fill='%23FFFFFF'/%3E%3Ccircle cx='200' cy='120' r='1.5' fill='%23FFFFFF'/%3E%3Ccircle cx='350' cy='60' r='2.5' fill='%23FFFFFF'/%3E%3Ccircle cx='450' cy='180' r='1' fill='%23FFFFFF'/%3E%3Ccircle cx='550' cy='90' r='2' fill='%23FFFFFF'/%3E%3Ccircle cx='150' cy='200' r='1.5' fill='%23FFFFFF'/%3E%3Ccircle cx='300' cy='150' r='2' fill='%23FFFFFF'/%3E%3Ccircle cx='500' cy='220' r='1' fill='%23FFFFFF'/%3E%3Ccircle cx='700' cy='200' r='1.5' fill='%23FFFFFF'/%3E%3C/svg%3E",
        category: "space",
        thumbnailUrl: null,
        description: "Night sky with moon and stars",
        createdAt: new Date()
      },
      {
        id: "space2",
        name: "Cosmic Nebula",
        url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 800 600'%3E%3Cdefs%3E%3CradialGradient id='nebula1' cx='30%25' cy='40%25' r='50%25'%3E%3Cstop offset='0%25' style='stop-color:%23FF1493;stop-opacity:0.8' /%3E%3Cstop offset='50%25' style='stop-color:%23FF69B4;stop-opacity:0.4' /%3E%3Cstop offset='100%25' style='stop-color:%23FF1493;stop-opacity:0' /%3E%3C/radialGradient%3E%3CradialGradient id='nebula2' cx='70%25' cy='60%25' r='40%25'%3E%3Cstop offset='0%25' style='stop-color:%2300BFFF;stop-opacity:0.7' /%3E%3Cstop offset='50%25' style='stop-color:%234169E1;stop-opacity:0.3' /%3E%3Cstop offset='100%25' style='stop-color:%2300BFFF;stop-opacity:0' /%3E%3C/radialGradient%3E%3C/defs%3E%3Crect width='800' height='600' fill='%23000011'/%3E%3Cellipse cx='240' cy='240' rx='200' ry='150' fill='url(%23nebula1)'/%3E%3Cellipse cx='560' cy='360' rx='160' ry='120' fill='url(%23nebula2)'/%3E%3Ccircle cx='120' cy='100' r='1' fill='%23FFFFFF'/%3E%3Ccircle cx='680' cy='150' r='1.5' fill='%23FFFFFF'/%3E%3Ccircle cx='400' cy='80' r='2' fill='%23FFFFFF'/%3E%3Ccircle cx='600' cy='120' r='1' fill='%23FFFFFF'/%3E%3C/svg%3E",
        category: "space",
        thumbnailUrl: null,
        description: "Colorful cosmic nebula in deep space",
        createdAt: new Date()
      },
      {
        id: "space3",
        name: "Galaxy Spiral",
        url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 800 600'%3E%3Cdefs%3E%3CradialGradient id='galaxy' cx='50%25' cy='50%25' r='50%25'%3E%3Cstop offset='0%25' style='stop-color:%23FFFFFF;stop-opacity:1' /%3E%3Cstop offset='10%25' style='stop-color:%23FFD700;stop-opacity:0.8' /%3E%3Cstop offset='30%25' style='stop-color:%23FF6347;stop-opacity:0.6' /%3E%3Cstop offset='60%25' style='stop-color:%234169E1;stop-opacity:0.4' /%3E%3Cstop offset='100%25' style='stop-color:%23191970;stop-opacity:0.1' /%3E%3C/radialGradient%3E%3C/defs%3E%3Crect width='800' height='600' fill='%23000011'/%3E%3Cellipse cx='400' cy='300' rx='300' ry='200' fill='url(%23galaxy)' opacity='0.8'/%3E%3Cpath d='M400,300 Q600,200 700,300 Q600,400 400,300' fill='%23FFD700' opacity='0.3'/%3E%3Cpath d='M400,300 Q200,400 100,300 Q200,200 400,300' fill='%23FFD700' opacity='0.3'/%3E%3Ccircle cx='150' cy='120' r='1' fill='%23FFFFFF'/%3E%3Ccircle cx='650' cy='480' r='1.5' fill='%23FFFFFF'/%3E%3Ccircle cx='750' cy='200' r='1' fill='%23FFFFFF'/%3E%3Ccircle cx='50' cy='450' r='2' fill='%23FFFFFF'/%3E%3C/svg%3E",
        category: "space",
        thumbnailUrl: null,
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