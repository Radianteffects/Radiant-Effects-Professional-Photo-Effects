// Offline Storage Utility for Radiant Effects
import type { EffectData, Project } from "@shared/schema";

const STORAGE_KEYS = {
  PROJECTS: 'radiant_projects',
  EFFECT_TEMPLATES: 'radiant_effect_templates',
  SAMPLE_PHOTOS: 'radiant_sample_photos',
  SHIRT_GRAPHICS: 'radiant_shirt_graphics',
  USER_PREFERENCES: 'radiant_user_preferences',
  OFFLINE_QUEUE: 'radiant_offline_queue'
};

export class OfflineStorage {
  // Save projects to localStorage
  static saveProject(project: Project): void {
    try {
      const projects = this.getProjects();
      const existingIndex = projects.findIndex(p => p.id === project.id);
      
      if (existingIndex >= 0) {
        projects[existingIndex] = project;
      } else {
        projects.push(project);
      }
      
      localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(projects));
    } catch (error) {
      console.error('Failed to save project:', error);
    }
  }

  // Get all projects from localStorage
  static getProjects(): Project[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.PROJECTS);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Failed to get projects:', error);
      return [];
    }
  }

  // Delete a project
  static deleteProject(projectId: number): void {
    try {
      const projects = this.getProjects().filter(p => p.id !== projectId);
      localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(projects));
    } catch (error) {
      console.error('Failed to delete project:', error);
    }
  }

  // Save shirt graphics to localStorage
  static saveShirtGraphic(id: string, dataUrl: string): void {
    try {
      const graphics = this.getShirtGraphics();
      graphics[id] = {
        id,
        dataUrl,
        timestamp: Date.now()
      };
      localStorage.setItem(STORAGE_KEYS.SHIRT_GRAPHICS, JSON.stringify(graphics));
    } catch (error) {
      console.error('Failed to save shirt graphic:', error);
    }
  }

  // Get shirt graphics from localStorage
  static getShirtGraphics(): Record<string, { id: string; dataUrl: string; timestamp: number }> {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.SHIRT_GRAPHICS);
      return stored ? JSON.parse(stored) : {};
    } catch (error) {
      console.error('Failed to get shirt graphics:', error);
      return {};
    }
  }

  // Cache effect templates for offline use
  static cacheEffectTemplates(templates: any[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.EFFECT_TEMPLATES, JSON.stringify(templates));
    } catch (error) {
      console.error('Failed to cache effect templates:', error);
    }
  }

  // Get cached effect templates
  static getCachedEffectTemplates(): any[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.EFFECT_TEMPLATES);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Failed to get cached effect templates:', error);
      return [];
    }
  }

  // Cache sample photos for offline use
  static cacheSamplePhotos(photos: any[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.SAMPLE_PHOTOS, JSON.stringify(photos));
    } catch (error) {
      console.error('Failed to cache sample photos:', error);
    }
  }

  // Get cached sample photos
  static getCachedSamplePhotos(): any[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.SAMPLE_PHOTOS);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Failed to get cached sample photos:', error);
      return [];
    }
  }

  // Queue actions for when back online
  static queueOfflineAction(action: {
    type: 'UPLOAD' | 'SAVE' | 'EXPORT';
    data: any;
    timestamp: number;
  }): void {
    try {
      const queue = this.getOfflineQueue();
      queue.push(action);
      localStorage.setItem(STORAGE_KEYS.OFFLINE_QUEUE, JSON.stringify(queue));
    } catch (error) {
      console.error('Failed to queue offline action:', error);
    }
  }

  // Get offline action queue
  static getOfflineQueue(): any[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.OFFLINE_QUEUE);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Failed to get offline queue:', error);
      return [];
    }
  }

  // Clear offline queue after processing
  static clearOfflineQueue(): void {
    try {
      localStorage.removeItem(STORAGE_KEYS.OFFLINE_QUEUE);
    } catch (error) {
      console.error('Failed to clear offline queue:', error);
    }
  }

  // Save user preferences
  static saveUserPreferences(preferences: {
    tutorial_completed?: boolean;
    preferred_export_format?: string;
    preferred_model?: number;
    theme?: string;
  }): void {
    try {
      const existing = this.getUserPreferences();
      const updated = { ...existing, ...preferences };
      localStorage.setItem(STORAGE_KEYS.USER_PREFERENCES, JSON.stringify(updated));
    } catch (error) {
      console.error('Failed to save user preferences:', error);
    }
  }

  // Get user preferences
  static getUserPreferences(): {
    tutorial_completed?: boolean;
    preferred_export_format?: string;
    preferred_model?: number;
    theme?: string;
  } {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.USER_PREFERENCES);
      return stored ? JSON.parse(stored) : {};
    } catch (error) {
      console.error('Failed to get user preferences:', error);
      return {};
    }
  }

  // Get storage usage information
  static getStorageInfo(): {
    used: number;
    available: number;
    percentage: number;
  } {
    try {
      let used = 0;
      for (let key in localStorage) {
        if (localStorage.hasOwnProperty(key)) {
          used += localStorage[key].length;
        }
      }
      
      // Estimate available storage (5MB typical limit)
      const estimated = 5 * 1024 * 1024; // 5MB in bytes
      const available = estimated - used;
      const percentage = (used / estimated) * 100;
      
      return { used, available, percentage };
    } catch (error) {
      console.error('Failed to get storage info:', error);
      return { used: 0, available: 0, percentage: 0 };
    }
  }

  // Clear all stored data (reset app)
  static clearAllData(): void {
    try {
      Object.values(STORAGE_KEYS).forEach(key => {
        localStorage.removeItem(key);
      });
    } catch (error) {
      console.error('Failed to clear all data:', error);
    }
  }

  // Export all data for backup
  static exportData(): string {
    try {
      const data: Record<string, any> = {};
      Object.values(STORAGE_KEYS).forEach(key => {
        const stored = localStorage.getItem(key);
        if (stored) {
          data[key] = JSON.parse(stored);
        }
      });
      return JSON.stringify(data, null, 2);
    } catch (error) {
      console.error('Failed to export data:', error);
      return '{}';
    }
  }

  // Import data from backup
  static importData(dataString: string): boolean {
    try {
      const data = JSON.parse(dataString);
      Object.entries(data).forEach(([key, value]) => {
        if (Object.values(STORAGE_KEYS).includes(key)) {
          localStorage.setItem(key, JSON.stringify(value));
        }
      });
      return true;
    } catch (error) {
      console.error('Failed to import data:', error);
      return false;
    }
  }
}