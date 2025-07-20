import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { createPaypalOrder, capturePaypalOrder, loadPaypalDefault } from "./paypal";
import { insertProjectSchema, insertEffectTemplateSchema } from "@shared/schema";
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

export async function registerRoutes(app: Express): Promise<Server> {
  
  // PayPal routes
  app.get("/setup", async (req, res) => {
    await loadPaypalDefault(req, res);
  });

  app.post("/order", async (req, res) => {
    await createPaypalOrder(req, res);
  });

  app.post("/order/:orderID/capture", async (req, res) => {
    await capturePaypalOrder(req, res);
  });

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

  // Sample photos endpoint
  app.get("/api/sample-photos", async (req, res) => {
    const samplePhotos = [
      {
        id: "portrait1",
        name: "Portrait Sample",
        url: "https://images.unsplash.com/photo-1494790108755-2616b612b77c?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=400",
        category: "portrait"
      },
      {
        id: "landscape1", 
        name: "Landscape Sample",
        url: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
        category: "landscape"
      },
      {
        id: "urban1",
        name: "Urban Sample",
        url: "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
        category: "urban"
      },
      {
        id: "nature1",
        name: "Nature Sample", 
        url: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
        category: "nature"
      },
      {
        id: "fashion1",
        name: "Fashion Sample",
        url: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300", 
        category: "fashion"
      },
      {
        id: "architecture1",
        name: "Architecture Sample",
        url: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
        category: "architecture"
      }
    ];

    res.json(samplePhotos);
  });

  const httpServer = createServer(app);
  return httpServer;
}
