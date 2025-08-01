import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { CloudUpload, Images, Sparkles, Search, Star } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { EffectTemplate } from "@shared/schema";

interface EffectsSidebarProps {
  effectTemplates: EffectTemplate[];
  samplePhotos: any[];
  onImageSelect: (imageUrl: string) => void;
  onEffectAdd: (effectData: any) => void;
}

export default function EffectsSidebar({
  effectTemplates,
  samplePhotos,
  onImageSelect,
  onEffectAdd,
}: EffectsSidebarProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [showFavorites, setShowFavorites] = useState(false);
  const { toast } = useToast();

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid File",
        description: "Please select an image file.",
        variant: "destructive",
      });
      return;
    }

    const formData = new FormData();
    formData.append('image', file);

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      const result = await response.json();
      onImageSelect(result.url);
      
      toast({
        title: "Image Uploaded",
        description: "Your image has been uploaded successfully!",
      });
    } catch (error) {
      toast({
        title: "Upload Failed",
        description: "There was an error uploading your image.",
        variant: "destructive",
      });
    }
  };

  const handleSamplePhotoSelect = (photo: any) => {
    onImageSelect(photo.url);
    toast({
      title: "Sample Photo Loaded",
      description: `${photo.name} has been loaded successfully!`,
    });
  };

  const handleEffectSelect = (template: EffectTemplate) => {
    const effectData = {
      id: `${template.id}-${Date.now()}`,
      type: template.type,
      name: template.name,
      properties: { ...template.properties },
    };
    onEffectAdd(effectData);
  };

  const filteredEffects = effectTemplates.filter(template =>
    template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    template.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const groupedEffects = filteredEffects.reduce((acc, template) => {
    if (!acc[template.category]) {
      acc[template.category] = [];
    }
    acc[template.category].push(template);
    return acc;
  }, {} as Record<string, EffectTemplate[]>);

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'premium': return '💎';
      case 'professional': return '🎬';
      case 'cinematic': return '🎭';
      case 'artistic': return '🎨';
      case 'luxury': return '✨';
      case 'fantasy': return '🔮';
      case 'portrait': return '👤';
      case 'enhancement': return '⚡';
      case 'vintage': return '📷';
      case 'lighting': return '💡';
      case 'natural': return '🌿';
      case 'social': return '📱';
      case 'winter': return '❄️';
      case 'glitter': return '⭐';
      case 'abstract': return '🌀';
      default: return '🎨';
    }
  };

  const getCategoryTitle = (category: string) => {
    switch (category) {
      case 'premium': return 'Premium Collection';
      case 'professional': return 'Professional Studio';
      case 'cinematic': return 'Cinematic Effects';
      case 'artistic': return 'Artistic Masters';
      case 'luxury': return 'Luxury Collection';
      case 'fantasy': return 'Fantasy Realm';
      case 'portrait': return 'Portrait Enhancement';
      case 'enhancement': return 'HDR & Enhancement';
      case 'vintage': return 'Film & Vintage';
      case 'lighting': return 'Advanced Lighting';
      case 'natural': return 'Nature & Weather';
      case 'abstract': return 'Abstract Art';
      case 'social': return 'Social Media Ready';
      case 'winter': return 'Winter Collection';
      case 'glitter': return 'Glitter & Stars';
      default: return 'Other Effects';
    }
  };

  return (
    <aside className="w-80 bg-dark-surface border-r border-dark-border flex flex-col text-white">
      {/* Upload Section */}
      <div className="p-6 border-b border-dark-border">
        <label htmlFor="file-upload" className="block">
          <div className="border-2 border-dashed border-radiant-primary/50 rounded-xl p-6 text-center hover:border-radiant-primary transition-all duration-300 cursor-pointer hover:bg-radiant-primary/10 hover:scale-105 group bg-radiant-primary/5">
            <div className="relative">
              <CloudUpload className="h-16 w-16 text-radiant-primary mx-auto mb-3 group-hover:animate-bounce drop-shadow-lg" />
              <div className="absolute -top-1 -right-1 w-6 h-6 bg-radiant-accent rounded-full flex items-center justify-center animate-pulse">
                <span className="text-xs font-bold text-black">+</span>
              </div>
            </div>
            <h3 className="text-lg font-bold mb-2 group-hover:text-radiant-primary transition-colors text-white">Drop photos here</h3>
            <p className="text-gray-200 text-sm mb-3">or click to browse</p>
            <Button className="bg-radiant-primary hover:bg-blue-600 pulse-glow text-sm px-4 py-2">
              Choose Files
            </Button>
          </div>
          <input
            id="file-upload"
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            className="hidden"
          />
        </label>
      </div>

      {/* Sample Photos */}
      <div className="p-6 border-b border-dark-border">
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <Images className="mr-2 text-radiant-accent" />
          Sample Photos
        </h3>
        <div className="grid grid-cols-3 gap-2">
          {samplePhotos.map((photo) => (
            <Card
              key={photo.id}
              className="relative group cursor-pointer overflow-hidden bg-dark-bg border-dark-border hover:border-radiant-primary transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-radiant-primary/20"
              onClick={() => handleSamplePhotoSelect(photo)}
            >
              <img
                src={photo.url}
                alt={photo.name}
                className="w-full h-16 object-cover"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-end justify-center p-3">
                <div className="text-center slide-in-up">
                  <span className="text-white text-sm font-bold drop-shadow-lg">{photo.name} ✨</span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Effects Library */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold flex items-center">
              <Sparkles className="mr-2 text-radiant-secondary" />
              Effects Library
            </h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowFavorites(!showFavorites)}
              className="text-gray-200 hover:text-white"
            >
              <Star className="h-4 w-4" />
            </Button>
          </div>

          {/* Search */}
          <div className="relative mb-6">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-200" />
            <Input
              type="text"
              placeholder="Search effects..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-dark-bg border-dark-border pl-10 focus:border-radiant-primary"
            />
          </div>

          {/* Effect Categories */}
          {Object.entries(groupedEffects).map(([category, templates]) => (
            <div key={category} className="mb-6">
              <h4 className="text-md font-medium mb-3 text-radiant-accent">
                {getCategoryIcon(category)} {getCategoryTitle(category)}
              </h4>
              <div className="grid grid-cols-2 gap-3">
                {templates.map((template, index) => (
                  <Card
                    key={template.id}
                    className="bg-dark-bg rounded-lg p-3 cursor-pointer hover:bg-gray-800 transition-all duration-300 border-dark-border hover:border-radiant-primary hover:scale-105 hover:shadow-lg hover:shadow-radiant-primary/20 group bounce-in"
                    onClick={() => handleEffectSelect(template)}
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    {template.thumbnailUrl ? (
                      <img
                        src={template.thumbnailUrl}
                        alt={template.name}
                        className="w-full h-16 object-cover rounded mb-2 group-hover:scale-110 transition-transform duration-300"
                        loading="lazy"
                      />
                    ) : (
                      <div className={`w-full h-16 rounded mb-2 flex items-center justify-center transition-all duration-300 group-hover:scale-110 ${
                        category === 'glitter' 
                          ? 'bg-gradient-to-br from-yellow-400 to-yellow-600'
                          : category === 'lighting'
                          ? 'bg-gradient-to-br from-orange-400 to-pink-400'
                          : category === 'winter'
                          ? 'bg-gradient-to-br from-cyan-400 to-blue-400'
                          : category === 'premium'
                          ? 'bg-gradient-to-br from-purple-400 to-pink-400'
                          : category === 'natural'
                          ? 'bg-gradient-to-br from-green-400 to-emerald-400'
                          : category === 'abstract'
                          ? 'bg-gradient-to-br from-purple-500 to-indigo-500'
                          : 'bg-gradient-to-br from-purple-400 to-pink-400'
                      }`}>
                        <span className="text-white text-3xl group-hover:animate-pulse">
                          {(template as any).visualIcon || '✨'}
                        </span>
                      </div>
                    )}
                    <p className="text-xs text-center text-gray-300 group-hover:text-radiant-primary transition-colors">{template.name}</p>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
