export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  opacity: number;
  rotation: number;
  rotationSpeed: number;
  life: number;
  maxLife: number;
  type: string;
}

export class ParticleRenderer {
  private particles: Particle[] = [];
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private animationId: number | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
  }

  createParticle(type: string, x: number, y: number, color: string, size: number): Particle {
    const baseParticle = {
      x,
      y,
      size,
      color,
      opacity: 1,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.2,
      life: 0,
      maxLife: 100 + Math.random() * 100,
      type,
      vx: 0,
      vy: 0
    };

    switch (type) {
      case 'diamond':
        return {
          ...baseParticle,
          vx: (Math.random() - 0.5) * 2,
          vy: (Math.random() - 0.5) * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.3,
          maxLife: 150 + Math.random() * 100
        };
      
      case 'sparkle':
        return {
          ...baseParticle,
          vx: (Math.random() - 0.5) * 3,
          vy: (Math.random() - 0.5) * 3,
          rotationSpeed: (Math.random() - 0.5) * 0.4,
          maxLife: 80 + Math.random() * 60
        };
      
      case 'snowflake':
        return {
          ...baseParticle,
          vx: (Math.random() - 0.5) * 1,
          vy: Math.random() * 2 + 1,
          rotationSpeed: (Math.random() - 0.5) * 0.1,
          maxLife: 200 + Math.random() * 150
        };
      
      case 'raindrop':
        return {
          ...baseParticle,
          vx: (Math.random() - 0.5) * 0.5,
          vy: Math.random() * 5 + 3,
          rotationSpeed: 0,
          maxLife: 100 + Math.random() * 50
        };
      
      case 'petal':
        return {
          ...baseParticle,
          vx: (Math.random() - 0.5) * 2,
          vy: Math.random() * 1 + 0.5,
          rotationSpeed: (Math.random() - 0.5) * 0.2,
          maxLife: 200 + Math.random() * 100
        };
      
      case 'leaf':
        return {
          ...baseParticle,
          vx: (Math.random() - 0.5) * 1.5,
          vy: Math.random() * 1.5 + 0.8,
          rotationSpeed: (Math.random() - 0.5) * 0.15,
          maxLife: 180 + Math.random() * 120
        };
      
      case 'firefly':
        return {
          ...baseParticle,
          vx: (Math.random() - 0.5) * 1,
          vy: (Math.random() - 0.5) * 1,
          rotationSpeed: 0,
          maxLife: 300 + Math.random() * 200
        };
      
      case 'bubble':
        return {
          ...baseParticle,
          vx: (Math.random() - 0.5) * 1,
          vy: -Math.random() * 2 - 1,
          rotationSpeed: 0,
          maxLife: 150 + Math.random() * 100
        };
      
      case 'star':
        return {
          ...baseParticle,
          vx: (Math.random() - 0.5) * 2,
          vy: (Math.random() - 0.5) * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.3,
          maxLife: 120 + Math.random() * 80
        };
      
      default:
        return baseParticle;
    }
  }

  addParticles(type: string, count: number, color: string, size: number, intensity: number) {
    for (let i = 0; i < count * (intensity / 100); i++) {
      const x = Math.random() * this.canvas.width;
      const y = Math.random() * this.canvas.height;
      this.particles.push(this.createParticle(type, x, y, color, size));
    }
  }

  drawDiamond(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string, opacity: number, rotation: number) {
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.translate(x, y);
    ctx.rotate(rotation);
    
    // Diamond shape with facets
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.lineTo(size * 0.6, 0);
    ctx.lineTo(0, size);
    ctx.lineTo(-size * 0.6, 0);
    ctx.closePath();
    
    // Fill with color
    ctx.fillStyle = color;
    ctx.fill();
    
    // Add sparkle effect
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.lineWidth = 1;
    ctx.stroke();
    
    // Inner facets
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.lineTo(0, 0);
    ctx.moveTo(size * 0.6, 0);
    ctx.lineTo(0, 0);
    ctx.moveTo(0, size);
    ctx.lineTo(0, 0);
    ctx.moveTo(-size * 0.6, 0);
    ctx.lineTo(0, 0);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.lineWidth = 0.5;
    ctx.stroke();
    
    ctx.restore();
  }

  drawSparkle(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string, opacity: number, rotation: number) {
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.translate(x, y);
    ctx.rotate(rotation);
    
    // Four-pointed star
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.lineTo(size * 0.2, -size * 0.2);
    ctx.lineTo(size, 0);
    ctx.lineTo(size * 0.2, size * 0.2);
    ctx.lineTo(0, size);
    ctx.lineTo(-size * 0.2, size * 0.2);
    ctx.lineTo(-size, 0);
    ctx.lineTo(-size * 0.2, -size * 0.2);
    ctx.closePath();
    
    ctx.fillStyle = color;
    ctx.fill();
    
    // Add glow
    ctx.shadowColor = color;
    ctx.shadowBlur = size * 0.5;
    ctx.fill();
    
    ctx.restore();
  }

  drawSnowflake(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string, opacity: number, rotation: number) {
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    
    // Six-pointed snowflake
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -size);
      
      // Add branches
      ctx.moveTo(0, -size * 0.7);
      ctx.lineTo(-size * 0.2, -size * 0.5);
      ctx.moveTo(0, -size * 0.7);
      ctx.lineTo(size * 0.2, -size * 0.5);
      
      ctx.stroke();
      ctx.rotate(Math.PI / 3);
    }
    
    ctx.restore();
  }

  drawRaindrop(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string, opacity: number) {
    ctx.save();
    ctx.globalAlpha = opacity;
    
    // Teardrop shape
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x - size * 0.3, y - size, x, y - size * 1.5);
    ctx.quadraticCurveTo(x + size * 0.3, y - size, x, y);
    ctx.closePath();
    
    ctx.fillStyle = color;
    ctx.fill();
    
    // Add highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.beginPath();
    ctx.ellipse(x - size * 0.1, y - size * 0.8, size * 0.1, size * 0.2, 0, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.restore();
  }

  drawPetal(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string, opacity: number, rotation: number) {
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.translate(x, y);
    ctx.rotate(rotation);
    
    // Petal shape
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-size * 0.5, -size * 0.8, 0, -size);
    ctx.quadraticCurveTo(size * 0.5, -size * 0.8, 0, 0);
    ctx.closePath();
    
    ctx.fillStyle = color;
    ctx.fill();
    
    // Add gradient effect
    const gradient = ctx.createRadialGradient(0, -size * 0.3, 0, 0, -size * 0.3, size);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 0.3)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0.1)');
    ctx.fillStyle = gradient;
    ctx.fill();
    
    ctx.restore();
  }

  drawLeaf(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string, opacity: number, rotation: number) {
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.translate(x, y);
    ctx.rotate(rotation);
    
    // Leaf shape
    ctx.beginPath();
    ctx.moveTo(0, size);
    ctx.quadraticCurveTo(-size * 0.6, size * 0.3, -size * 0.3, -size * 0.2);
    ctx.quadraticCurveTo(0, -size, size * 0.3, -size * 0.2);
    ctx.quadraticCurveTo(size * 0.6, size * 0.3, 0, size);
    ctx.closePath();
    
    ctx.fillStyle = color;
    ctx.fill();
    
    // Add vein
    ctx.beginPath();
    ctx.moveTo(0, size);
    ctx.lineTo(0, -size * 0.8);
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.lineWidth = 1;
    ctx.stroke();
    
    ctx.restore();
  }

  drawFirefly(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string, opacity: number) {
    ctx.save();
    ctx.globalAlpha = opacity;
    
    // Glowing orb
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, size);
    gradient.addColorStop(0, color);
    gradient.addColorStop(0.4, color.replace('rgb', 'rgba').replace(')', ', 0.6)'));
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
    
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
    
    // Add bright center
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.beginPath();
    ctx.arc(x, y, size * 0.3, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.restore();
  }

  drawBubble(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string, opacity: number) {
    ctx.save();
    ctx.globalAlpha = opacity * 0.7;
    
    // Bubble with highlight
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fillStyle = color.replace('rgb', 'rgba').replace(')', ', 0.2)');
    ctx.fill();
    
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.stroke();
    
    // Highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.beginPath();
    ctx.arc(x - size * 0.3, y - size * 0.3, size * 0.2, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.restore();
  }

  drawStar(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string, opacity: number, rotation: number) {
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.translate(x, y);
    ctx.rotate(rotation);
    
    // Five-pointed star
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
      const outerRadius = size;
      const innerRadius = size * 0.4;
      
      if (i === 0) {
        ctx.moveTo(Math.cos(angle) * outerRadius, Math.sin(angle) * outerRadius);
      } else {
        ctx.lineTo(Math.cos(angle) * outerRadius, Math.sin(angle) * outerRadius);
      }
      
      const innerAngle = angle + Math.PI / 5;
      ctx.lineTo(Math.cos(innerAngle) * innerRadius, Math.sin(innerAngle) * innerRadius);
    }
    ctx.closePath();
    
    ctx.fillStyle = color;
    ctx.fill();
    
    // Add glow
    ctx.shadowColor = color;
    ctx.shadowBlur = size * 0.3;
    ctx.fill();
    
    ctx.restore();
  }

  renderParticle(particle: Particle) {
    const { ctx } = this;
    
    switch (particle.type) {
      case 'diamond':
        this.drawDiamond(ctx, particle.x, particle.y, particle.size, particle.color, particle.opacity, particle.rotation);
        break;
      case 'sparkle':
        this.drawSparkle(ctx, particle.x, particle.y, particle.size, particle.color, particle.opacity, particle.rotation);
        break;
      case 'snowflake':
        this.drawSnowflake(ctx, particle.x, particle.y, particle.size, particle.color, particle.opacity, particle.rotation);
        break;
      case 'raindrop':
        this.drawRaindrop(ctx, particle.x, particle.y, particle.size, particle.color, particle.opacity);
        break;
      case 'petal':
        this.drawPetal(ctx, particle.x, particle.y, particle.size, particle.color, particle.opacity, particle.rotation);
        break;
      case 'leaf':
        this.drawLeaf(ctx, particle.x, particle.y, particle.size, particle.color, particle.opacity, particle.rotation);
        break;
      case 'firefly':
        this.drawFirefly(ctx, particle.x, particle.y, particle.size, particle.color, particle.opacity);
        break;
      case 'bubble':
        this.drawBubble(ctx, particle.x, particle.y, particle.size, particle.color, particle.opacity);
        break;
      case 'star':
        this.drawStar(ctx, particle.x, particle.y, particle.size, particle.color, particle.opacity, particle.rotation);
        break;
      default:
        // Default circle
        ctx.save();
        ctx.globalAlpha = particle.opacity;
        ctx.fillStyle = particle.color;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
  }

  updateParticles() {
    this.particles = this.particles.filter(particle => {
      // Update position
      particle.x += particle.vx;
      particle.y += particle.vy;
      
      // Update rotation
      particle.rotation += particle.rotationSpeed;
      
      // Update life
      particle.life++;
      particle.opacity = 1 - (particle.life / particle.maxLife);
      
      // Remove particles that are off-screen or dead
      return particle.life < particle.maxLife && 
             particle.x > -50 && particle.x < this.canvas.width + 50 &&
             particle.y > -50 && particle.y < this.canvas.height + 50;
    });
  }

  render() {
    this.updateParticles();
    
    // Render all particles
    this.particles.forEach(particle => {
      this.renderParticle(particle);
    });
  }

  startAnimation() {
    if (this.animationId) return;
    
    const animate = () => {
      this.render();
      this.animationId = requestAnimationFrame(animate);
    };
    
    animate();
  }

  stopAnimation() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  clearParticles() {
    this.particles = [];
  }

  getParticleCount(): number {
    return this.particles.length;
  }
}