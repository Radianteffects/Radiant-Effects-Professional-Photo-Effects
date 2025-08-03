import { db } from "./db";
import { samplePhotos, effectTemplates } from "@shared/schema";

async function seedDatabase() {
  console.log("Seeding database...");

  // Sample photos data
  const samplePhotosData = [
    {
      id: "gradient1",
      name: "Sunset Gradient",
      url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 800 600'%3E%3Cdefs%3E%3ClinearGradient id='sunset' x1='0%25' y1='0%25' x2='0%25' y2='100%25'%3E%3Cstop offset='0%25' style='stop-color:%23FF6B6B;stop-opacity:1' /%3E%3Cstop offset='25%25' style='stop-color:%23FF8E53;stop-opacity:1' /%3E%3Cstop offset='50%25' style='stop-color:%23FF6B9D;stop-opacity:1' /%3E%3Cstop offset='75%25' style='stop-color:%23C44569;stop-opacity:1' /%3E%3Cstop offset='100%25' style='stop-color:%234834D4;stop-opacity:1' /%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='800' height='600' fill='url(%23sunset)' /%3E%3C/svg%3E",
      category: "gradient",
      thumbnailUrl: null,
      description: "Beautiful sunset gradient for testing effects"
    },
    {
      id: "gradient2",
      name: "Purple Dreams",
      url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 800 600'%3E%3Cdefs%3E%3CradialGradient id='purple' cx='50%25' cy='50%25' r='50%25'%3E%3Cstop offset='0%25' style='stop-color:%23667eea;stop-opacity:1' /%3E%3Cstop offset='50%25' style='stop-color:%23764ba2;stop-opacity:1' /%3E%3Cstop offset='100%25' style='stop-color:%23f093fb;stop-opacity:1' /%3E%3C/radialGradient%3E%3C/defs%3E%3Crect width='800' height='600' fill='url(%23purple)' /%3E%3C/svg%3E",
      category: "gradient",
      thumbnailUrl: null,
      description: "Purple radial gradient perfect for dreamy effects"
    },
    {
      id: "gradient3",
      name: "Modern Squares",
      url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 800 600'%3E%3Cdefs%3E%3Cpattern id='squares' x='0' y='0' width='100' height='100' patternUnits='userSpaceOnUse'%3E%3Crect x='0' y='0' width='50' height='50' fill='%2306D6A0'/%3E%3Crect x='50' y='50' width='50' height='50' fill='%23118AB2'/%3E%3C/pattern%3E%3C/defs%3E%3Crect width='800' height='600' fill='%23073B4C'/%3E%3Crect width='800' height='600' fill='url(%23squares)' opacity='0.7'/%3E%3C/svg%3E",
      category: "pattern",
      thumbnailUrl: null,
      description: "Modern geometric pattern with squares"
    },
    {
      id: "gradient4",
      name: "Diamond Pattern",
      url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 800 600'%3E%3Cdefs%3E%3Cpattern id='diamonds' x='0' y='0' width='60' height='60' patternUnits='userSpaceOnUse'%3E%3Cpolygon points='30,0 60,30 30,60 0,30' fill='%23FFD93D'/%3E%3C/pattern%3E%3C/defs%3E%3Crect width='800' height='600' fill='%236BCF7F'/%3E%3Crect width='800' height='600' fill='url(%23diamonds)' opacity='0.6'/%3E%3C/svg%3E",
      category: "pattern",
      thumbnailUrl: null,
      description: "Golden diamond pattern on green background"
    },
    {
      id: "stock1",
      name: "Ocean Waves",
      url: "https://images.unsplash.com/photo-1505142468610-359e7d316be0?w=800&h=600&fit=crop&crop=center",
      category: "nature",
      thumbnailUrl: "https://images.unsplash.com/photo-1505142468610-359e7d316be0?w=200&h=150&fit=crop&crop=center",
      description: "Beautiful ocean waves perfect for water effects"
    },
    {
      id: "stock2",
      name: "Geometric Circles",
      url: "https://images.unsplash.com/photo-1557683316-973673baf926?w=800&h=600&fit=crop&crop=center",
      category: "abstract",
      thumbnailUrl: "https://images.unsplash.com/photo-1557683316-973673baf926?w=200&h=150&fit=crop&crop=center",
      description: "Abstract geometric circles and gradients"
    },
    {
      id: "stock3",
      name: "Forest Path",
      url: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&h=600&fit=crop&crop=center",
      category: "nature",
      thumbnailUrl: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=200&h=150&fit=crop&crop=center",
      description: "Mystical forest path through tall trees"
    },
    {
      id: "stock4",
      name: "Golden Hour Cityscape",
      url: "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=800&h=600&fit=crop&crop=center",
      category: "urban",
      thumbnailUrl: "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=200&h=150&fit=crop&crop=center",
      description: "City skyline during golden hour lighting"
    },
    {
      id: "stock5",
      name: "Moon and Stars",
      url: "https://images.unsplash.com/photo-1502134249126-9f3755a50d78?w=800&h=600&fit=crop&crop=center",
      category: "space",
      thumbnailUrl: "https://images.unsplash.com/photo-1502134249126-9f3755a50d78?w=200&h=150&fit=crop&crop=center",
      description: "Night sky with moon and stars"
    },
    {
      id: "stock6",
      name: "Cosmic Nebula",
      url: "https://images.unsplash.com/photo-1446776877081-d282a0f896e2?w=800&h=600&fit=crop&crop=center",
      category: "space",
      thumbnailUrl: "https://images.unsplash.com/photo-1446776877081-d282a0f896e2?w=200&h=150&fit=crop&crop=center",
      description: "Colorful cosmic nebula in deep space"
    },
    {
      id: "stock7",
      name: "Cosmic Galaxy",
      url: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=800&h=600&fit=crop&crop=center",
      category: "space",
      thumbnailUrl: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=200&h=150&fit=crop&crop=center",
      description: "Stunning galaxy with spiral arms and cosmic dust"
    }
  ];

  try {
    // Insert sample photos
    await db.insert(samplePhotos).values(samplePhotosData).onConflictDoNothing();
    console.log("Sample photos seeded successfully!");
    
    // Check if sample photos were inserted
    const photoCount = await db.select().from(samplePhotos);
    console.log(`Total sample photos in database: ${photoCount.length}`);
    
  } catch (error) {
    console.error("Error seeding database:", error);
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedDatabase().then(() => {
    console.log("Seeding complete!");
    process.exit(0);
  }).catch((error) => {
    console.error("Seeding failed:", error);
    process.exit(1);
  });
}

export { seedDatabase };