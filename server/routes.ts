import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { createPaypalOrder, capturePaypalOrder, loadPaypalDefault } from "./paypal";
import { insertProjectSchema, insertEffectTemplateSchema, type AIProcessingData } from "@shared/schema";
import { removeBackground, enhanceImage, analyzeObjectRemoval } from "./anthropic";
import multer from "multer";
import sharp from "sharp";
import path from "path";
import { promises as fs } from "fs";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req: any, file: any, cb: any) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  },
});

// In-memory storage for AI processing jobs
const processingJobs = new Map<string, AIProcessingData>();

export async function registerRoutes(app: Express): Promise<Server> {
  
  // PayPal routes
  app.get("/paypal/setup", async (req, res) => {
    await loadPaypalDefault(req, res);
  });

  app.post("/paypal/order", async (req, res) => {
    await createPaypalOrder(req, res);
  });

  app.post("/paypal/order/:orderID/capture", async (req, res) => {
    await capturePaypalOrder(req, res);
  });

  // AI Processing routes
  app.post("/api/ai/background-removal", async (req, res) => {
    try {
      const { imageUrl } = req.body;
      if (!imageUrl) {
        return res.status(400).json({ error: "Image URL is required" });
      }

      const processingId = `bg-removal-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      
      const processingData: AIProcessingData = {
        id: processingId,
        type: 'background-removal',
        status: 'pending',
        originalImageUrl: imageUrl,
        progress: 0
      };

      processingJobs.set(processingId, processingData);
      
      // Start background processing
      processBackgroundRemoval(processingId, imageUrl);
      
      res.json(processingData);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/ai/auto-enhancement", async (req, res) => {
    try {
      const { imageUrl } = req.body;
      if (!imageUrl) {
        return res.status(400).json({ error: "Image URL is required" });
      }

      const processingId = `enhancement-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      
      const processingData: AIProcessingData = {
        id: processingId,
        type: 'auto-enhancement',
        status: 'pending',
        originalImageUrl: imageUrl,
        progress: 0
      };

      processingJobs.set(processingId, processingData);
      
      // Start enhancement processing
      processAutoEnhancement(processingId, imageUrl);
      
      res.json(processingData);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/ai/status/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const processingData = processingJobs.get(id);
      
      if (!processingData) {
        return res.status(404).json({ error: "Processing job not found" });
      }
      
      res.json(processingData);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Background processing functions
  async function processBackgroundRemoval(processingId: string, imageUrl: string) {
    try {
      const jobData = processingJobs.get(processingId);
      if (!jobData) return;

      // Update status to processing
      jobData.status = 'processing';
      jobData.progress = 20;
      processingJobs.set(processingId, jobData);

      // Convert image URL to base64 for AI analysis
      const imageResponse = await fetch(imageUrl);
      const imageBuffer = await imageResponse.arrayBuffer();
      const imageBase64 = Buffer.from(imageBuffer).toString('base64');

      // Analyze image with AI
      jobData.progress = 50;
      processingJobs.set(processingId, jobData);
      
      const analysisResult = await removeBackground(imageBase64);
      
      // For now, we'll simulate background removal by applying a transparent background effect
      // In a real implementation, you'd use the AI analysis to guide actual background removal
      const processedImageBuffer = await sharp(Buffer.from(imageBuffer))
        .png() // Convert to PNG for transparency support
        .toBuffer();

      // Save processed image
      const processedImagePath = `uploads/processed-${processingId}.png`;
      await fs.writeFile(processedImagePath, processedImageBuffer);
      
      // Update job with completed status
      jobData.status = 'completed';
      jobData.progress = 100;
      jobData.processedImageUrl = `/${processedImagePath}`;
      processingJobs.set(processingId, jobData);

    } catch (error: any) {
      const jobData = processingJobs.get(processingId);
      if (jobData) {
        jobData.status = 'failed';
        jobData.error = error.message;
        processingJobs.set(processingId, jobData);
      }
    }
  }

  async function processAutoEnhancement(processingId: string, imageUrl: string) {
    try {
      const jobData = processingJobs.get(processingId);
      if (!jobData) return;

      // Update status to processing
      jobData.status = 'processing';
      jobData.progress = 20;
      processingJobs.set(processingId, jobData);

      // Convert image URL to base64 for AI analysis
      const imageResponse = await fetch(imageUrl);
      const imageBuffer = await imageResponse.arrayBuffer();
      const imageBase64 = Buffer.from(imageBuffer).toString('base64');

      // Analyze image with AI
      jobData.progress = 50;
      processingJobs.set(processingId, jobData);
      
      const enhancementSettings = await enhanceImage(imageBase64);
      
      // Apply AI-suggested enhancements using Sharp
      const processedImageBuffer = await sharp(Buffer.from(imageBuffer))
        .modulate({
          brightness: 1 + (enhancementSettings.brightness || 0) / 100,
          saturation: 1 + (enhancementSettings.saturation || 0) / 100,
        })
        .gamma(1 + (enhancementSettings.contrast || 0) / 200)
        .sharpen(enhancementSettings.sharpness ? {
          sigma: enhancementSettings.sharpness / 50
        } : undefined)
        .jpeg({ quality: 95 })
        .toBuffer();

      // Save processed image
      const processedImagePath = `uploads/enhanced-${processingId}.jpg`;
      await fs.writeFile(processedImagePath, processedImageBuffer);
      
      // Update job with completed status
      jobData.status = 'completed';
      jobData.progress = 100;
      jobData.processedImageUrl = `/${processedImagePath}`;
      processingJobs.set(processingId, jobData);

    } catch (error: any) {
      const jobData = processingJobs.get(processingId);
      if (jobData) {
        jobData.status = 'failed';
        jobData.error = error.message;
        processingJobs.set(processingId, jobData);
      }
    }
  }

  // Projects routes
  app.get("/api/projects", async (req, res) => {
    try {
      const projects = await storage.getAllProjects();
      res.json(projects);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch projects" });
    }
  });

  app.get("/api/projects/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const project = await storage.getProject(id);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      res.json(project);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch project" });
    }
  });

  app.post("/api/projects", async (req, res) => {
    try {
      const validatedData = insertProjectSchema.parse(req.body);
      const project = await storage.createProject(validatedData);
      res.status(201).json(project);
    } catch (error) {
      res.status(400).json({ message: "Invalid project data" });
    }
  });

  app.put("/api/projects/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const validatedData = insertProjectSchema.partial().parse(req.body);
      const project = await storage.updateProject(id, validatedData);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      res.json(project);
    } catch (error) {
      res.status(400).json({ message: "Invalid project data" });
    }
  });

  app.delete("/api/projects/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const deleted = await storage.deleteProject(id);
      if (!deleted) {
        return res.status(404).json({ message: "Project not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete project" });
    }
  });

  // Effect templates routes
  app.get("/api/effect-templates", async (req, res) => {
    try {
      const category = req.query.category as string;
      if (category) {
        const templates = await storage.getEffectTemplatesByCategory(category);
        res.json(templates);
      } else {
        const templates = await storage.getAllEffectTemplates();
        res.json(templates);
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch effect templates" });
    }
  });

  app.get("/api/effect-templates/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const template = await storage.getEffectTemplate(id);
      if (!template) {
        return res.status(404).json({ message: "Effect template not found" });
      }
      res.json(template);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch effect template" });
    }
  });

  app.post("/api/effect-templates", async (req, res) => {
    try {
      const validatedData = insertEffectTemplateSchema.parse(req.body);
      const template = await storage.createEffectTemplate(validatedData);
      res.status(201).json(template);
    } catch (error) {
      res.status(400).json({ message: "Invalid effect template data" });
    }
  });

  // Image upload and processing
  app.post("/api/upload", upload.single('image'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No image file provided" });
      }

      const imageId = Date.now().toString();
      const filename = `${imageId}.jpg`;
      
      // Process image with Sharp
      const processedImage = await sharp(req.file.buffer)
        .jpeg({ quality: 90 })
        .resize(1920, 1080, { fit: 'inside', withoutEnlargement: true })
        .toBuffer();

      // In a real app, you'd save to a file system or cloud storage
      // For demo purposes, we'll convert to base64
      const base64Image = `data:image/jpeg;base64,${processedImage.toString('base64')}`;

      res.json({
        id: imageId,
        url: base64Image,
        filename,
        size: processedImage.length
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to process image" });
    }
  });

  // Image export with effects
  app.post("/api/export", async (req, res) => {
    try {
      const { imageData, effects, exportSettings } = req.body;

      if (!imageData) {
        return res.status(400).json({ message: "No image data provided" });
      }

      // Remove data URL prefix if present
      const base64Data = imageData.replace(/^data:image\/[a-z]+;base64,/, '');
      const imageBuffer = Buffer.from(base64Data, 'base64');

      // Process with Sharp based on export settings
      let processor = sharp(imageBuffer);

      if (exportSettings.width && exportSettings.height) {
        processor = processor.resize(exportSettings.width, exportSettings.height, { fit: 'cover' });
      }

      let outputBuffer: Buffer;
      const format = exportSettings.format || 'jpg';
      const quality = exportSettings.quality || 90;

      switch (format) {
        case 'png':
          outputBuffer = await processor.png().toBuffer();
          break;
        case 'webp':
          outputBuffer = await processor.webp({ quality }).toBuffer();
          break;
        default:
          outputBuffer = await processor.jpeg({ quality }).toBuffer();
      }

      const base64Output = `data:image/${format};base64,${outputBuffer.toString('base64')}`;

      res.json({
        imageData: base64Output,
        format,
        size: outputBuffer.length
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to export image" });
    }
  });

  // Sample photos endpoint with reliable working URLs
  app.get("/api/sample-photos", async (req, res) => {
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    const samplePhotos = [
      // Original 6 photos
      {
        id: "portrait1",
        name: "Portrait Model",
        url: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop&crop=face",
        category: "portrait"
      },
      {
        id: "landscape1", 
        name: "Mountain Vista",
        url: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop",
        category: "landscape"
      },
      {
        id: "urban1",
        name: "City Lights",
        url: "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=400&h=300&fit=crop",
        category: "urban"
      },
      {
        id: "nature1",
        name: "Forest Path", 
        url: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&h=300&fit=crop",
        category: "nature"
      },
      {
        id: "fashion1",
        name: "Fashion Style",
        url: "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=400&h=300&fit=crop", 
        category: "fashion"
      },
      {
        id: "architecture1",
        name: "Modern Building",
        url: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=400&h=300&fit=crop",
        category: "architecture"
      },
      
      // Holiday Photos (7 photos)
      {
        id: "christmas1",
        name: "Christmas Tree",
        url: "https://images.unsplash.com/photo-1512389142860-9c449e58a543?w=400&h=300&fit=crop",
        category: "holiday"
      },
      {
        id: "halloween1",
        name: "Halloween Pumpkins",
        url: "https://images.unsplash.com/photo-1509557965043-3d0531c27367?w=400&h=300&fit=crop",
        category: "holiday"
      },
      {
        id: "easter1",
        name: "Easter Eggs",
        url: "https://images.unsplash.com/photo-1522057306405-267195bd5a51?w=400&h=300&fit=crop",
        category: "holiday"
      },
      {
        id: "valentine1",
        name: "Valentine Hearts",
        url: "https://images.unsplash.com/photo-1518199266791-5375a83190b7?w=400&h=300&fit=crop",
        category: "holiday"
      },
      {
        id: "thanksgiving1",
        name: "Autumn Harvest",
        url: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=300&fit=crop",
        category: "holiday"
      },
      {
        id: "newyear1",
        name: "Fireworks Display",
        url: "https://images.unsplash.com/photo-1467810563316-b5476525c0f9?w=400&h=300&fit=crop",
        category: "holiday"
      },
      {
        id: "winter1",
        name: "Winter Wonderland",
        url: "https://images.unsplash.com/photo-1548687774-7e3b94120d25?w=400&h=300&fit=crop",
        category: "holiday"
      },
      
      // Anime & Fantasy (6 photos)
      {
        id: "anime1",
        name: "Kawaii Cosplay",
        url: "https://images.unsplash.com/photo-1613376023733-0a73315d9b06?w=400&h=300&fit=crop",
        category: "anime"
      },
      {
        id: "anime2",
        name: "Manga Art Studio",
        url: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop",
        category: "anime"
      },
      {
        id: "fantasy1",
        name: "Mystical Creature",
        url: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop",
        category: "fantasy"
      },
      {
        id: "unicorn1",
        name: "White Unicorn",
        url: "https://images.unsplash.com/photo-1552728089-57bdde30beb3?w=400&h=300&fit=crop",
        category: "fantasy"
      },
      {
        id: "anime3",
        name: "Tokyo Neon Vibes",
        url: "https://images.unsplash.com/photo-1542051841857-5f90071e7989?w=400&h=300&fit=crop",
        category: "anime"
      },
      {
        id: "fantasy2",
        name: "Magical Castle",
        url: "https://images.unsplash.com/photo-1520637836862-4d197d17c93a?w=400&h=300&fit=crop",
        category: "fantasy"
      },
      
      // Nature Scenes (8 photos)
      {
        id: "nature2",
        name: "Ocean Waves",
        url: "https://images.unsplash.com/photo-1439066615861-d1af74d74000?w=400&h=300&fit=crop",
        category: "nature"
      },
      {
        id: "nature3",
        name: "Cherry Blossoms",
        url: "https://images.unsplash.com/photo-1522383225653-ed111181a951?w=400&h=300&fit=crop",
        category: "nature"
      },
      {
        id: "nature4",
        name: "Sunset Beach",
        url: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop",
        category: "nature"
      },
      {
        id: "nature5",
        name: "Tropical Paradise",
        url: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop",
        category: "nature"
      },
      {
        id: "nature6",
        name: "Northern Lights",
        url: "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=400&h=300&fit=crop",
        category: "nature"
      },
      {
        id: "nature7",
        name: "Waterfall Cascade",
        url: "https://images.unsplash.com/photo-1439066615861-d1af74d74000?w=400&h=300&fit=crop",
        category: "nature"
      },
      {
        id: "nature8",
        name: "Desert Dunes",
        url: "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?w=400&h=300&fit=crop",
        category: "nature"
      },
      {
        id: "nature9",
        name: "Mountain Lake",
        url: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop",
        category: "nature"
      },
      
      // Additional Portraits & Lifestyle (4 photos)
      {
        id: "portrait2",
        name: "Elegant Woman",
        url: "https://images.unsplash.com/photo-1494790108755-2616c056ca66?w=400&h=400&fit=crop&crop=face",
        category: "portrait"
      },
      {
        id: "lifestyle1",
        name: "Coffee & Books",
        url: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400&h=300&fit=crop",
        category: "lifestyle"
      },
      {
        id: "lifestyle2",
        name: "Cozy Reading",
        url: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400&h=300&fit=crop",
        category: "lifestyle"
      },
      {
        id: "portrait3",
        name: "Young Artist",
        url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=face",
        category: "portrait"
      }
    ];

    res.json(samplePhotos);
  });

  const httpServer = createServer(app);
  return httpServer;
}
