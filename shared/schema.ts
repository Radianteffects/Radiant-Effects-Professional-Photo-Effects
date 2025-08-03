import { pgTable, text, serial, integer, boolean, jsonb, varchar, timestamp, pgEnum, index } from "drizzle-orm/pg-core";
import { sql, relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const projects = pgTable("projects", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  imageUrl: text("image_url"),
  effects: jsonb("effects").$type<EffectData[]>().default([]),
  exportSettings: jsonb("export_settings").$type<ExportSettings>(),
  createdAt: text("created_at").notNull(),
});

export const effectTemplates = pgTable("effect_templates", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  type: text("type").notNull(),
  properties: jsonb("properties").$type<Record<string, any>>().notNull(),
  thumbnailUrl: text("thumbnail_url"),
  visualIcon: text("visual_icon"),
});

export const samplePhotos = pgTable("sample_photos", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  url: text("url").notNull(),
  category: text("category").notNull().default("gradient"),
  thumbnailUrl: text("thumbnail_url"),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

export type EffectData = {
  id: string;
  type: string;
  name: string;
  properties: {
    intensity: number;
    opacity: number;
    size: number;
    speed?: number;
    color: string;
    particleCount?: number;
    particleType?: 'diamond' | 'sparkle' | 'snowflake' | 'raindrop' | 'petal' | 'leaf' | 'firefly' | 'bubble' | 'star';
    animationSpeed?: number;
    blendMode?: string;
    [key: string]: any;
  };
};

export type AIProcessingData = {
  id: string;
  type: 'background-removal' | 'auto-enhancement' | 'object-removal';
  status: 'pending' | 'processing' | 'completed' | 'failed';
  originalImageUrl: string;
  processedImageUrl?: string;
  progress?: number;
  error?: string;
};

export type ExportSettings = {
  format: 'jpg' | 'png' | 'webp';
  quality: number;
  width?: number;
  height?: number;
  socialPlatform?: string;
};

export const insertProjectSchema = createInsertSchema(projects).omit({
  id: true,
  createdAt: true,
});

export const insertEffectTemplateSchema = createInsertSchema(effectTemplates).omit({
  id: true,
});

export const insertSamplePhotoSchema = createInsertSchema(samplePhotos).omit({
  createdAt: true,
});

export type InsertProject = z.infer<typeof insertProjectSchema>;
export type Project = typeof projects.$inferSelect;
export type InsertEffectTemplate = z.infer<typeof insertEffectTemplateSchema>;
export type EffectTemplate = typeof effectTemplates.$inferSelect;
export type InsertSamplePhoto = z.infer<typeof insertSamplePhotoSchema>;
export type SamplePhoto = typeof samplePhotos.$inferSelect;
