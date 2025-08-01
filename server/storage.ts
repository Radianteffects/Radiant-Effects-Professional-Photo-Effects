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
      {
        name: "Diamond Sparkle",
        category: "glitter",
        type: "particle",
        properties: {
          intensity: 0.8,
          opacity: 0.7,
          size: 12,
          speed: 0.5,
          particleCount: 100,
          sparkleColor: "#FFD700"
        },
        thumbnailUrl: null
      },
      {
        name: "Golden Rain",
        category: "glitter",
        type: "particle",
        properties: {
          intensity: 0.6,
          opacity: 0.5,
          size: 8,
          speed: 0.8,
          particleCount: 150,
          sparkleColor: "#FFA500"
        },
        thumbnailUrl: null
      },
      {
        name: "Winter Frost",
        category: "winter",
        type: "particle",
        properties: {
          intensity: 0.7,
          opacity: 0.6,
          size: 10,
          speed: 0.3,
          particleCount: 80,
          sparkleColor: "#FFFFFF"
        },
        thumbnailUrl: null
      },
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
        thumbnailUrl: null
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
        thumbnailUrl: null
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
}

export const storage = new MemStorage();