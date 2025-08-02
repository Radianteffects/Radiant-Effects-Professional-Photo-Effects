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
    <aside className="w-full sm:w-80 bg-dark-surface sm:border-r border-dark-border flex flex-col text-white">
      {/* Upload Section - Mobile optimized */}
      <div className="p-2 sm:p-4 border-b border-dark-border bg-dark-surface/95 backdrop-blur-sm sticky top-0 z-10">
        <label htmlFor="file-upload" className="block">
          <div className="border-2 border-dashed border-radiant-primary/50 rounded-xl p-3 sm:p-4 text-center hover:border-radiant-primary transition-all duration-300 cursor-pointer hover:bg-radiant-primary/10 group bg-radiant-primary/5 active:scale-95 touch-none">
            <CloudUpload className="h-8 w-8 sm:h-10 sm:w-10 text-radiant-primary mx-auto mb-2 group-hover:scale-110 transition-transform" />
            <h3 className="text-sm sm:text-sm font-bold mb-1 group-hover:text-radiant-primary transition-colors text-white">Add Photos</h3>
            <p className="text-gray-300 text-xs mb-2 sm:mb-2">Tap to browse gallery</p>
            <Button size="sm" className="bg-radiant-primary hover:bg-blue-600 text-sm px-4 py-2 rounded-full">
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

      {/* Search - Fixed below upload */}
      <div className="p-2 sm:p-4 border-b border-dark-border bg-dark-surface/95 backdrop-blur-sm sticky top-[80px] sm:top-[140px] z-10">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-3 w-3 sm:h-4 sm:w-4 text-gray-400" />
          <Input
            type="text"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-dark-bg border-dark-border pl-8 sm:pl-10 focus:border-radiant-primary text-xs sm:text-sm h-8 sm:h-10"
          />
        </div>
      </div>

      {/* Scrollable Content Area */}
      <div className="flex-1 overflow-y-auto">
        {/* Sample Photos Section */}
        <div className="p-2 sm:p-4">
          <h3 className="text-xs sm:text-sm font-semibold mb-2 sm:mb-3 flex items-center text-radiant-accent">
            <Images className="mr-1 sm:mr-2 h-3 w-3 sm:h-4 sm:w-4" />
            Sample Photos
          </h3>
          <div className="space-y-1 sm:space-y-2">
            {samplePhotos.map((photo, index) => (
              <Card
                key={photo.id}
                className="relative group cursor-pointer overflow-hidden bg-dark-bg border-dark-border hover:border-radiant-primary transition-all duration-300 hover:scale-[1.02] hover:shadow-lg hover:shadow-radiant-primary/20 active:scale-95 touch-manipulation"
                onClick={() => handleSamplePhotoSelect(photo)}
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <div className="flex items-center p-2 sm:p-2 space-x-3 sm:space-x-3">
                  <div className="flex-shrink-0">
                    <img
                      src={photo.url}
                      alt={photo.name}
                      className="w-12 h-12 sm:w-12 sm:h-12 object-cover rounded-lg group-hover:scale-110 transition-transform duration-300"
                      loading="lazy"
                      onError={(e) => {
                        // If image fails to load, try again with a slight delay
                        const target = e.target as HTMLImageElement;
                        if (!target.dataset.retried) {
                          target.dataset.retried = "true";
                          setTimeout(() => {
                            target.src = photo.url;
                          }, 1000);
                        }
                      }}
                      onLoad={() => {
                        // Image loaded successfully
                        console.log(`Sample photo loaded: ${photo.name}`);
                      }}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm sm:text-sm font-medium text-white group-hover:text-radiant-primary transition-colors truncate">
                      {photo.name}
                    </p>
                    <p className="text-xs text-gray-400">Tap to use</p>
                  </div>
                  <div className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="w-2 h-2 sm:w-2 sm:h-2 bg-radiant-primary rounded-full animate-pulse"></div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Effects Library Section */}
        <div className="p-2 sm:p-4">
          <div className="flex items-center justify-between mb-2 sm:mb-3">
            <h3 className="text-xs sm:text-sm font-semibold flex items-center text-radiant-accent">
              <Sparkles className="mr-1 sm:mr-2 h-3 w-3 sm:h-4 sm:w-4" />
              Effects Library
            </h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowFavorites(!showFavorites)}
              className="text-gray-400 hover:text-white h-4 w-4 sm:h-6 sm:w-6 p-0"
            >
              <Star className="h-2 w-2 sm:h-3 sm:w-3" />
            </Button>
          </div>

          {/* Effect Categories */}
          <div className="space-y-3 sm:space-y-4">
            {Object.entries(groupedEffects).map(([category, templates]) => (
              <div key={category}>
                <h4 className="text-xs font-medium mb-1 sm:mb-2 text-gray-300 uppercase tracking-wide">
                  {getCategoryIcon(category)} <span className="hidden sm:inline">{getCategoryTitle(category)}</span>
                </h4>
                <div className="space-y-1">
                  {templates.map((template, index) => (
                    <Card
                      key={template.id}
                      className="bg-dark-bg rounded-lg cursor-pointer hover:bg-gray-800 transition-all duration-200 border-dark-border hover:border-radiant-primary group"
                      onClick={() => handleEffectSelect(template)}
                      style={{ animationDelay: `${index * 0.03}s` }}
                    >
                      <div className="flex items-center p-1 sm:p-2 space-x-2 sm:space-x-3">
                        <div className="flex-shrink-0">
                          {template.thumbnailUrl ? (
                            <img
                              src={template.thumbnailUrl}
                              alt={template.name}
                              className="w-6 h-6 sm:w-10 sm:h-10 object-cover rounded-lg group-hover:scale-110 transition-transform duration-300"
                              loading="lazy"
                            />
                          ) : (
                            <div className={`w-6 h-6 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center transition-all duration-300 group-hover:scale-110 ${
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
                              <span className="text-white text-sm sm:text-lg">
                                {(template as any).visualIcon || '✨'}
                              </span>
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs sm:text-sm font-medium text-white group-hover:text-radiant-primary transition-colors truncate">
                            {template.name}
                          </p>
                          <p className="text-xs text-gray-400 capitalize hidden sm:block">{category} effect</p>
                        </div>
                        <div className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                          <div className="w-1 h-1 sm:w-2 sm:h-2 bg-radiant-primary rounded-full animate-pulse"></div>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}
