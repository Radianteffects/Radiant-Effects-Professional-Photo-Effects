import fs from 'fs';
import path from 'path';
import https from 'https';
import http from 'http';

export async function downloadImage(url: string, filename: string): Promise<string> {
  const publicDir = path.join(process.cwd(), 'client', 'public', 'samples');
  
  // Ensure samples directory exists
  if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir, { recursive: true });
  }
  
  const filepath = path.join(publicDir, filename);
  
  return new Promise((resolve, reject) => {
    const protocol = url.startsWith('https:') ? https : http;
    
    protocol.get(url, (response) => {
      if (response.statusCode === 200) {
        const fileStream = fs.createWriteStream(filepath);
        response.pipe(fileStream);
        
        fileStream.on('finish', () => {
          fileStream.close();
          resolve(`/samples/${filename}`);
        });
        
        fileStream.on('error', reject);
      } else {
        reject(new Error(`HTTP ${response.statusCode}: ${response.statusMessage}`));
      }
    }).on('error', reject);
  });
}

export function getSamplePhotos() {
  return [
    {
      id: "portrait1",
      name: "Professional Portrait",
      url: "/samples/portrait-professional.jpg",
      category: "portrait"
    },
    {
      id: "landscape1", 
      name: "Scenic Mountain Vista",
      url: "/samples/landscape-mountain.jpg",
      category: "landscape"
    },
    {
      id: "urban1",
      name: "City Nightscape",
      url: "/samples/urban-cityscape.jpg",
      category: "urban"
    },
    {
      id: "nature1",
      name: "Forest Trail", 
      url: "/samples/nature-forest.jpg",
      category: "nature"
    },
    {
      id: "fashion1",
      name: "Fashion Photography",
      url: "/samples/fashion-style.jpg", 
      category: "fashion"
    },
    {
      id: "architecture1",
      name: "Modern Architecture",
      url: "/samples/architecture-modern.jpg",
      category: "architecture"
    },
    {
      id: "abstract1",
      name: "Abstract Art",
      url: "/samples/abstract-colorful.jpg",
      category: "abstract"
    },
    {
      id: "lifestyle1",
      name: "Lifestyle Scene",
      url: "/samples/lifestyle-cozy.jpg",
      category: "lifestyle"
    }
  ];
}