import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Video, Instagram, Music, Zap, X } from 'lucide-react';

interface SocialAdTemplatesProps {
  isOpen: boolean;
  onClose: () => void;
  onTemplateSelect: (template: SocialAdTemplate) => void;
}

interface SocialAdTemplate {
  id: string;
  name: string;
  platform: 'tiktok' | 'instagram' | 'youtube';
  duration: number;
  style: string;
  preview: string;
  features: string[];
}

export default function SocialAdTemplates({ 
  isOpen, 
  onClose, 
  onTemplateSelect 
}: SocialAdTemplatesProps) {
  const [selectedPlatform, setSelectedPlatform] = useState<'all' | 'tiktok' | 'instagram' | 'youtube'>('all');

  const templates: SocialAdTemplate[] = [
    {
      id: 'tiktok-trending',
      name: 'Trending Beat Drop',
      platform: 'tiktok',
      duration: 15,
      style: 'Dynamic + Music',
      preview: '🎵',
      features: ['Beat sync', 'Product reveal', 'Call-to-action', 'Trending audio']
    },
    {
      id: 'tiktok-before-after',
      name: 'Before & After Transform',
      platform: 'tiktok',
      duration: 30,
      style: 'Split Screen',
      preview: '✨',
      features: ['Split comparison', 'Smooth transition', 'Text overlay', 'Shop button']
    },
    {
      id: 'instagram-reel-aesthetic',
      name: 'Aesthetic Product Showcase',
      platform: 'instagram',
      duration: 15,
      style: 'Clean + Minimal',
      preview: '📸',
      features: ['Clean typography', 'Product focus', 'Brand colors', 'Link sticker']
    },
    {
      id: 'instagram-story-poll',
      name: 'Interactive Story Poll',
      platform: 'instagram',
      duration: 5,
      style: 'Engagement',
      preview: '📊',
      features: ['Poll sticker', 'Product options', 'Swipe up', 'Brand matching']
    },
    {
      id: 'youtube-short-unbox',
      name: 'Unboxing Experience',
      platform: 'youtube',
      duration: 60,
      style: 'Documentary',
      preview: '📦',
      features: ['Unboxing flow', 'Product details', 'Subscribe CTA', 'Chapters']
    },
    {
      id: 'youtube-short-lifestyle',
      name: 'Lifestyle Integration',
      platform: 'youtube',
      duration: 45,
      style: 'Lifestyle',
      preview: '🌟',
      features: ['Daily routine', 'Product in use', 'End screen', 'Description link']
    }
  ];

  const platformIcons = {
    tiktok: '🎵',
    instagram: '📷',
    youtube: '📺'
  };

  const filteredTemplates = selectedPlatform === 'all' 
    ? templates 
    : templates.filter(t => t.platform === selectedPlatform);

  const handleTemplateSelect = (template: SocialAdTemplate) => {
    onTemplateSelect(template);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-4xl bg-dark-bg border-dark-border">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-white text-xl flex items-center space-x-2">
              <Video className="h-5 w-5" />
              <span>Social Ad Templates</span>
            </DialogTitle>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Platform Filter */}
          <div className="flex items-center space-x-4">
            <span className="text-gray-400 text-sm font-medium">Platform:</span>
            <div className="flex space-x-2">
              {['all', 'tiktok', 'instagram', 'youtube'].map((platform) => (
                <Button
                  key={platform}
                  variant={selectedPlatform === platform ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedPlatform(platform as any)}
                  className={selectedPlatform === platform 
                    ? "bg-radiant-primary text-white" 
                    : "border-dark-border text-gray-400 hover:text-white"
                  }
                >
                  {platform === 'all' ? '🎬 All' : `${platformIcons[platform as keyof typeof platformIcons]} ${platform.charAt(0).toUpperCase() + platform.slice(1)}`}
                </Button>
              ))}
            </div>
          </div>

          {/* Template Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredTemplates.map((template) => (
              <div
                key={template.id}
                className="border border-dark-border rounded-lg p-6 hover:border-radiant-primary/50 cursor-pointer transition-all group"
                onClick={() => handleTemplateSelect(template)}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-radiant-primary to-radiant-secondary rounded-lg flex items-center justify-center text-xl">
                      {template.preview}
                    </div>
                    <div>
                      <h3 className="text-white font-medium group-hover:text-radiant-accent transition-colors">
                        {template.name}
                      </h3>
                      <div className="flex items-center space-x-2 mt-1">
                        <Badge variant="secondary" className="bg-dark-surface text-gray-300">
                          {platformIcons[template.platform]} {template.platform.charAt(0).toUpperCase() + template.platform.slice(1)}
                        </Badge>
                        <span className="text-gray-400 text-sm">{template.duration}s</span>
                      </div>
                    </div>
                  </div>
                  <Zap className="h-5 w-5 text-radiant-accent opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>

                <p className="text-gray-300 text-sm mb-4">{template.style}</p>

                <div className="space-y-2">
                  <h4 className="text-white text-sm font-medium">Features:</h4>
                  <div className="flex flex-wrap gap-2">
                    {template.features.map((feature, index) => (
                      <span
                        key={index}
                        className="bg-dark-surface text-gray-300 text-xs px-2 py-1 rounded"
                      >
                        {feature}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Coming Soon Banner */}
          <div className="bg-gradient-to-r from-radiant-primary/10 to-radiant-secondary/10 border border-radiant-primary/20 rounded-lg p-4">
            <div className="flex items-center space-x-3">
              <Music className="h-5 w-5 text-radiant-accent" />
              <div>
                <h4 className="text-white text-sm font-medium">AI-Generated Templates</h4>
                <p className="text-gray-400 text-xs">
                  Coming soon: Custom templates with trending audio, brand colors, and automated exports
                </p>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}