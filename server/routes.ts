import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { createPaypalOrder, capturePaypalOrder, loadPaypalDefault } from "./paypal";
import { insertProjectSchema, insertEffectTemplateSchema, type AIProcessingData } from "@shared/schema";
import { removeBackground, enhanceImage, analyzeObjectRemoval } from "./anthropic";
import { ObjectStorageService } from "./objectStorage";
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
  
  // Public object storage serving
  app.get("/public-objects/:filePath(*)", async (req, res) => {
    const filePath = req.params.filePath;
    const objectStorageService = new ObjectStorageService();
    try {
      const file = await objectStorageService.searchPublicObject(filePath);
      if (!file) {
        return res.status(404).json({ error: "File not found" });
      }
      objectStorageService.downloadObject(file, res);
    } catch (error) {
      console.error("Error searching for public object:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  });
  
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

  // Generate free sample images using Canvas
  function generateSampleImage(width: number, height: number, config: any): string {
    // Create a simple geometric pattern using Canvas2D API (server-side with node-canvas-like approach)
    // Since we don't have canvas on server, we'll use Sharp to generate simple images
    const canvas = Buffer.alloc(width * height * 4); // RGBA buffer
    
    // Fill with gradient background
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = (y * width + x) * 4;
        const factor = (x + y) / (width + height);
        
        // Apply color theme based on config
        canvas[i] = Math.floor(config.r * (1 - factor) + config.r2 * factor);     // R
        canvas[i + 1] = Math.floor(config.g * (1 - factor) + config.g2 * factor); // G
        canvas[i + 2] = Math.floor(config.b * (1 - factor) + config.b2 * factor); // B
        canvas[i + 3] = 255;                                                       // A
      }
    }
    
    return `data:image/png;base64,${canvas.toString('base64')}`;
  }

  // Sample photos endpoint with mix of generated and stock images
  app.get("/api/sample-photos", async (req, res) => {
    try {
      // Set CORS headers for image access
      res.header('Access-Control-Allow-Origin', '*');
      res.header('Access-Control-Allow-Methods', 'GET');
      res.header('Access-Control-Allow-Headers', 'Content-Type');
      
      // Mix of generated gradients and free stock images
      const samplePhotos = [
        {
          id: "gradient1",
          name: "Sunset Gradient",
          url: await createGradientImage(800, 600, { from: '#FF6B6B', to: '#4ECDC4' }),
          category: "abstract"
        },
        {
          id: "ocean1", 
          name: "Ocean Waves",
          url: "https://images.unsplash.com/photo-1505142468610-359e7d316be0?w=800&h=600&fit=crop&crop=center&auto=format&q=80",
          category: "nature"
        },
        {
          id: "geometric1",
          name: "Geometric Circles",
          url: "https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?w=800&h=600&fit=crop&crop=center&auto=format&q=80",
          category: "abstract"
        },
        {
          id: "forest1",
          name: "Forest Path",
          url: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&h=600&fit=crop&crop=center&auto=format&q=80",
          category: "nature"
        },
        {
          id: "pattern2",
          name: "Modern Squares",
          url: await createPatternImage(800, 600, 'squares'),
          category: "geometric"
        },
        {
          id: "gradient4",
          name: "Purple Dreams",
          url: await createGradientImage(800, 600, { from: '#a8edea', to: '#fed6e3' }),
          category: "abstract"
        },
        {
          id: "pattern3",
          name: "Diamond Pattern",
          url: await createPatternImage(800, 600, 'diamonds'),
          category: "geometric"
        },
        {
          id: "cityscape1",
          name: "Golden Hour Cityscape",
          url: "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=800&h=600&fit=crop&crop=center&auto=format&q=80",
          category: "urban"
        },
        {
          id: "moonstar1",
          name: "Moon and Stars",
          url: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop&crop=center&auto=format&q=80",
          category: "celestial"
        },
        {
          id: "nebula1",
          name: "Cosmic Nebula",
          url: "https://images.unsplash.com/photo-1543722530-d2c3201371e7?w=800&h=600&fit=crop&crop=center&auto=format&q=80",
          category: "space"
        },
        {
          id: "space1",
          name: "Cosmic Galaxy",
          url: "https://images.unsplash.com/photo-1502134249126-9f3755a50d78?w=800&h=600&fit=crop&crop=center&auto=format&q=80",
          category: "space"
        }
      ];

      res.json(samplePhotos);
    } catch (error) {
      console.error('Error generating sample photos:', error);
      res.status(500).json({ error: 'Failed to generate sample photos' });
    }
  });

  // Proxy endpoint for Unsplash images to handle CORS
  app.get("/api/proxy-image", async (req, res) => {
    try {
      const { url } = req.query;
      if (!url || typeof url !== 'string') {
        return res.status(400).json({ error: 'URL parameter is required' });
      }

      // Only allow Unsplash URLs for security
      if (!url.includes('images.unsplash.com')) {
        return res.status(403).json({ error: 'Only Unsplash URLs are allowed' });
      }

      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const buffer = await response.arrayBuffer();
      const contentType = response.headers.get('content-type') || 'image/jpeg';
      
      res.set({
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=86400', // Cache for 24 hours
        'Access-Control-Allow-Origin': '*'
      });
      
      res.send(Buffer.from(buffer));
    } catch (error) {
      console.error('Proxy image error:', error);
      res.status(500).json({ error: 'Failed to proxy image' });
    }
  });

  // Helper function to create gradient images using Sharp
  async function createGradientImage(width: number, height: number, colors: { from: string, to: string }): Promise<string> {
    try {
      // Convert hex colors to RGB
      const fromRgb = hexToRgb(colors.from);
      const toRgb = hexToRgb(colors.to);
      
      // Create SVG gradient
      const svgGradient = `
        <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" style="stop-color:${colors.from};stop-opacity:1" />
              <stop offset="100%" style="stop-color:${colors.to};stop-opacity:1" />
            </linearGradient>
          </defs>
          <rect width="100%" height="100%" fill="url(#grad1)" />
        </svg>
      `;
      
      const buffer = await sharp(Buffer.from(svgGradient))
        .png()
        .toBuffer();
      
      return `data:image/png;base64,${buffer.toString('base64')}`;
    } catch (error) {
      console.error('Error creating gradient image:', error);
      // Fallback to solid color
      const solidColor = await sharp({
        create: {
          width,
          height,
          channels: 4,
          background: colors.from
        }
      }).png().toBuffer();
      
      return `data:image/png;base64,${solidColor.toString('base64')}`;
    }
  }

  // Helper function to create pattern images using Sharp
  async function createPatternImage(width: number, height: number, pattern: string): Promise<string> {
    try {
      let svgPattern = '';
      
      switch (pattern) {
        case 'circles':
          svgPattern = `
            <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="circles" x="0" y="0" width="100" height="100" patternUnits="userSpaceOnUse">
                  <circle cx="50" cy="50" r="40" fill="#667eea" opacity="0.6"/>
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="#f0f2f5"/>
              <rect width="100%" height="100%" fill="url(#circles)"/>
            </svg>
          `;
          break;
        case 'squares':
          svgPattern = `
            <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="squares" x="0" y="0" width="80" height="80" patternUnits="userSpaceOnUse">
                  <rect x="10" y="10" width="60" height="60" fill="#4ECDC4" opacity="0.7"/>
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="#f8f9fa"/>
              <rect width="100%" height="100%" fill="url(#squares)"/>
            </svg>
          `;
          break;
        case 'diamonds':
          svgPattern = `
            <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="diamonds" x="0" y="0" width="60" height="60" patternUnits="userSpaceOnUse">
                  <polygon points="30,10 50,30 30,50 10,30" fill="#FF6B6B" opacity="0.6"/>
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="#fff"/>
              <rect width="100%" height="100%" fill="url(#diamonds)"/>
            </svg>
          `;
          break;
        default:
          svgPattern = `
            <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
              <rect width="100%" height="100%" fill="#e9ecef"/>
            </svg>
          `;
      }
      
      const buffer = await sharp(Buffer.from(svgPattern))
        .png()
        .toBuffer();
      
      return `data:image/png;base64,${buffer.toString('base64')}`;
    } catch (error) {
      console.error('Error creating pattern image:', error);
      // Fallback to solid color
      const solidColor = await sharp({
        create: {
          width,
          height,
          channels: 4,
          background: '#e9ecef'
        }
      }).png().toBuffer();
      
      return `data:image/png;base64,${solidColor.toString('base64')}`;
    }
  }

  // Helper function to convert hex to RGB
  function hexToRgb(hex: string): { r: number, g: number, b: number } {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : { r: 0, g: 0, b: 0 };
  }

  // Donation counter routes
  app.get("/api/donations/counter", async (req, res) => {
    try {
      const counter = await storage.getDonationCounter();
      res.json(counter);
    } catch (error) {
      console.error("Error fetching donation counter:", error);
      res.status(500).json({ error: "Failed to fetch donation counter" });
    }
  });

  app.post("/api/donations/add", async (req, res) => {
    try {
      const { amount } = req.body;
      if (!amount || typeof amount !== 'number' || amount <= 0) {
        return res.status(400).json({ error: "Valid donation amount required" });
      }

      const counter = await storage.addDonation(amount);
      res.json(counter);
    } catch (error) {
      console.error("Error adding donation:", error);
      res.status(500).json({ error: "Failed to add donation" });
    }
  });

  // Audio export endpoints
  app.post("/api/audio/export", async (req, res) => {
    try {
      const { audioUrl, format, trackName } = req.body;
      
      // For now, just return the original file since we don't have audio processing
      // In a production app, you'd use ffmpeg or similar to convert formats
      res.set({
        'Content-Type': format === 'mp3' ? 'audio/mpeg' : 'audio/wav',
        'Content-Disposition': `attachment; filename="${trackName}.${format}"`
      });
      
      // Placeholder response - in production, process the audio file
      res.status(200).json({ 
        message: "Audio export functionality requires server-side audio processing setup",
        downloadUrl: audioUrl 
      });
    } catch (error) {
      console.error("Audio export error:", error);
      res.status(500).json({ error: "Audio export failed" });
    }
  });

  app.post("/api/audio/export-stems", async (req, res) => {
    try {
      const { tracks } = req.body;
      
      // Placeholder for stems export - would create ZIP file with all tracks
      res.set({
        'Content-Type': 'application/zip',
        'Content-Disposition': 'attachment; filename="audio-stems.zip"'
      });
      
      res.status(200).json({ 
        message: "Stems export functionality requires server-side audio processing setup",
        tracks: tracks.length 
      });
    } catch (error) {
      console.error("Stems export error:", error);
      res.status(500).json({ error: "Stems export failed" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
