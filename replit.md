# Radiant Effects - Photo Effects Application

## Overview

Radiant Effects is a full-stack photo editing application built with React and Express.js that allows users to apply professional visual effects to their photos. The application features a modern UI with drag-and-drop functionality, real-time effect previews, and export capabilities for social media platforms.

## Recent Changes (January 2025)

### Completed Features  
- **Mobile-First Design Optimization**: PhotoRoom-style bottom sheet interface with full-screen canvas, floating action buttons, and touch-optimized interactions
- **Fixed Sample Photos System**: Replaced unreliable external URLs with reliable mix of generated gradients and Unsplash stock images
- **Object Storage Integration**: Set up proper object storage infrastructure for reliable image serving
- **Enhanced Sample Photos**: 11 diverse sample images including custom gradients (Sunset, Purple Dreams, Modern Squares, Diamond Pattern) and professional stock images (Ocean Waves, Geometric Circles, Forest Path, Golden Hour Cityscape, Moon and Stars [updated], Cosmic Nebula, Cosmic Galaxy)
- **AI Tools Funding Prompts**: Donation prompts trigger when users click AI background removal and quality enhancement to help fund future development of these features
- **Donation System Optimization**: First prompt after 3 seconds, then 12% random chance on effect selection
- **Global Donation Counter**: Accurate tracking of actual donations with "X Users have donated" display in top right area  
- **Tutorial Removal**: Eliminated initial tutorial modal for streamlined user experience
- **Professional Sample Photos**: Integrated high-quality free stock photos with 100% reliable loading
- **Cleaner Effects UI**: Redesigned effects and sample photos sections with large scroll layout, list-style interface, and sticky navigation
- **API Infrastructure**: Complete AI processing pipeline with progress tracking and error handling
- **PayPal Integration Fix**: Resolved secure link issues by adding proper /paypal/ route prefixes for all endpoints
- **Etsy Store Advertisement**: Added promotional card for RadiantEffects Etsy store in AI Tools panel with professional design and call-to-action
- **Social Media Export System**: 1-click export with platform-optimized formats for Instagram, Facebook, and X (Twitter) with direct sharing capabilities
- **Text and Emoji Personalization**: Complete text overlay system with drag-and-drop positioning, font styling, color customization, and preset templates
- **Audio Import and Export System**: Audio file import (MP3, WAV, M4A, OGG), microphone recording, playback controls, volume mixing, and export functionality with MP3/WAV formats and stems packaging
- **Mobile Interface Optimization**: Simplified mobile header (40% height reduction), hamburger menu for secondary actions, improved tab navigation with better spacing and visual hierarchy, centered upload button with brush icon, reduced floating button sizes with improved accessibility, and swipe gesture support for tab switching

## User Preferences

Preferred communication style: Simple, everyday language.
Project Vision: Transform into next-generation POD platform with AI-powered tools, social media integration, and marketplace features.
Priority Focus: Advanced POD features for content creators and e-commerce.

## Business Model

Target Market: Visual effects creators, content creators, and POD creators
Pricing: Free photo effects application with premium POD features
Positioning: Next-generation POD platform with AI-powered tools and social media integration

## Roadmap: Next-Level POD Features

### Phase 1: AI-Powered Core
1. **AI-Powered Smart Mockup Generator**: Auto-detects product placement, lighting, and realistic positioning
2. **Model Swap Tool**: Upload selfies or select avatars for try-on previews across demographics
3. **Text-to-Design Feature**: AI-generated artwork from text prompts with refinement tools

### Phase 2: Social Media Integration
4. **One-Click Social Ad Templates**: TikTok, Instagram Reels, YouTube Shorts with transitions and CTAs
5. **Viral Filter FX**: Sparkles, glitch, neon effects optimized for social content
6. **Dynamic Watermark & Logo Tool**: Branded protection with fade effects for video content

### Phase 3: Advanced Visualization
7. **360° Product Viewer**: Interactive 3D rotation exports (GIF, MP4, embed)
8. **Live Preview with AR**: Augmented reality try-on using phone camera
9. **Multiple Lifestyle Mockups**: Auto-generate urban, beach, gym contexts

### Phase 4: Platform & Monetization
10. **Printify + Etsy + TikTok Integration**: Direct store sync and product management
11. **Template Marketplace**: User-generated content with 30-50% platform revenue share

### Phase 5: Advanced Features
12. **Advanced Export Pipeline**: Multiple format optimization and social platform specs

## System Architecture

The application follows a monorepo structure with clear separation between client and server code:

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Styling**: TailwindCSS with shadcn/ui component library - Mobile-first responsive design
- **State Management**: TanStack Query for server state, React hooks for local state
- **Routing**: Wouter for lightweight client-side routing
- **Canvas Rendering**: HTML5 Canvas API for image manipulation and effect application
- **3D Graphics**: Three.js with React Three Fiber for 3D model previews
- **Mobile Optimization**: PhotoRoom-style interface with bottom sheets, floating controls, and touch gestures

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Storage**: In-memory storage with interface for future database integration
- **Image Processing**: Sharp for server-side image optimization
- **File Uploads**: Multer for handling multipart form data

### Build System
- **Frontend**: Vite for development and building
- **Backend**: esbuild for production bundling
- **TypeScript**: Shared types between client and server via `shared/` directory

## Key Components

### Core Features
1. **Image Upload & Management**: File upload with validation, sample photo gallery
2. **Effect System**: Comprehensive effect library with 34+ professional templates across categories:
   - **Glitter Effects**: Diamond Sparkle, Golden Rain, Silver Dust, Rose Gold Shimmer, Rainbow Sparkles, Crystal Prism
   - **Winter Effects**: Winter Frost, Snowfall, Ice Crystals, Blizzard, Frozen Breath
   - **Lighting Effects**: Golden Hour, Cinematic Glow, Neon Lights, Sunset Glow, Studio Lights, Moonlight
   - **Premium Effects**: Holographic, Oil Painting, Watercolor, Cyberpunk, Film Noir, Vintage Film, 3D Pop, Liquid Metal
   - **Natural Effects**: Rain Drops, Flower Petals, Autumn Leaves, Fireflies, Ocean Waves
   - **Abstract Effects**: Geometric Patterns, Fractal Dreams, Kaleidoscope, Color Splash
3. **Real-time Canvas Editing**: Live preview with undo/redo functionality
4. **Download System**: 
   - Quick Download: Direct canvas-to-file download with current effects applied
   - Export System: Server-processed export with multiple format support (JPG, PNG, WebP)
   - Social Media Export: 1-click export with platform-optimized formats and direct sharing to Instagram, Facebook, X
5. **3D Preview**: T-shirt mockup visualization using Three.js for POD creators
6. **Content Creator Tools**: Showcase edited images on 3D models for customer engagement
7. **Smart Donation System**: Strategic prompts during usage with celebratory thank you modal

### UI Components
- **Effects Sidebar**: Browse and search effect templates by category, plus AI Tools panel
- **Main Canvas**: Primary editing workspace with zoom and tool controls (tutorial button removed)
- **Properties Panel**: Real-time effect parameter adjustment (intensity, opacity, size, speed)
- **AI Tools Panel**: Background removal and auto-enhancement with progress tracking
- **Support Modal**: User engagement with PayPal integration ($2.00 donation model)
- **Donation Prompts**: Strategic timing - initial after 3 seconds, then 12% chance on effect selection
- **Download Interface**: Quick download button in properties panel for instant file saving
- **Social Export Modal**: Platform-specific format optimization with 1-click sharing capabilities

### Data Models
- **Projects**: Image projects with applied effects and export settings
- **Effect Templates**: Pre-defined effect configurations organized by category
- **Effect Data**: Applied effects with customizable properties

## Data Flow

1. **Image Loading**: Users upload images or select from sample gallery
2. **Effect Application**: Effects are applied to canvas in real-time using WebGL/Canvas API
3. **Property Adjustment**: Effect parameters are modified through UI controls and immediately reflected
4. **Export Process**: Final image is processed server-side with Sharp for optimization
5. **Project Persistence**: Project state is stored with Drizzle ORM (currently using in-memory storage)

## External Dependencies

### Payment Integration
- **PayPal SDK**: Integrated for donation/support functionality with strict implementation requirements
- **Critical Constraint**: PayPal code must remain unmodified to prevent integration failure

### UI Framework
- **Radix UI**: Headless components for accessibility and customization
- **Lucide Icons**: Consistent iconography throughout the application
- **Tailwind CSS**: Utility-first styling with custom color scheme

### Image Processing
- **Sharp**: Server-side image optimization and format conversion
- **Canvas API**: Client-side real-time effect rendering
- **Three.js**: 3D model rendering for product mockups

## Deployment Strategy

### Development Environment
- **Vite Dev Server**: Hot module replacement for frontend development
- **Express Server**: Backend API with middleware for logging and error handling
- **Database**: PostgreSQL via Neon serverless (configured but using in-memory storage)

### Production Build
- **Frontend**: Static assets built with Vite and served by Express
- **Backend**: Bundled with esbuild for Node.js runtime
- **Environment Variables**: Database connection and PayPal credentials required

### Database Configuration
- **Drizzle ORM**: Configured for PostgreSQL with migrations support
- **Schema**: Defined in `shared/schema.ts` for type safety across client/server
- **Current State**: Using in-memory storage implementation, ready for PostgreSQL integration

### API Structure
- RESTful endpoints for projects, effect templates, and image operations
- File upload handling with size limits and type validation
- PayPal integration endpoints for payment processing
- Error handling middleware for consistent API responses

The application is designed for scalability with a clear separation of concerns, type safety throughout the stack, and a modular architecture that supports feature expansion.