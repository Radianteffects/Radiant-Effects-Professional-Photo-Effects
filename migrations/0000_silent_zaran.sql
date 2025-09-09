CREATE TABLE "effect_templates" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"category" text NOT NULL,
	"type" text NOT NULL,
	"properties" jsonb NOT NULL,
	"thumbnail_url" text,
	"visual_icon" text
);
--> statement-breakpoint
CREATE TABLE "projects" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"image_url" text,
	"effects" jsonb DEFAULT '[]'::jsonb,
	"export_settings" jsonb,
	"created_at" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sample_photos" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"url" text NOT NULL,
	"category" text DEFAULT 'gradient' NOT NULL,
	"thumbnail_url" text,
	"description" text,
	"created_at" timestamp DEFAULT now()
);
