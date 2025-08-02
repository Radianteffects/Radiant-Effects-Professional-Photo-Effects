import { pgTable, text, serial, integer, boolean, jsonb, varchar, timestamp, pgEnum, index, real } from "drizzle-orm/pg-core";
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

export const donationCounter = pgTable("donation_counter", {
  id: serial("id").primaryKey(),
  totalAmount: real("total_amount").default(0).notNull(),
  donationCount: integer("donation_count").default(0).notNull(),
  lastUpdated: timestamp("last_updated").defaultNow(),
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

export const insertDonationCounterSchema = createInsertSchema(donationCounter).omit({
  id: true,
  lastUpdated: true,
});

export type InsertProject = z.infer<typeof insertProjectSchema>;
export type Project = typeof projects.$inferSelect;
export type InsertEffectTemplate = z.infer<typeof insertEffectTemplateSchema>;
export type EffectTemplate = typeof effectTemplates.$inferSelect;
export type InsertDonationCounter = z.infer<typeof insertDonationCounterSchema>;
export type DonationCounter = typeof donationCounter.$inferSelect;
