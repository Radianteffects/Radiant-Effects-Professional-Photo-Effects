import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Upload, User, Users, X } from 'lucide-react';

interface ModelSwapToolProps {
  isOpen: boolean;
  onClose: () => void;
  onModelSelect: (modelId: number) => void;
  currentModelId: number;
}

export default function ModelSwapTool({ 
  isOpen, 
  onClose, 
  onModelSelect, 
  currentModelId 
}: ModelSwapToolProps) {
  const [selectedCategory, setSelectedCategory] = useState('premium');

  const avatarCategories = {
    premium: {
      name: 'Premium Models',
      icon: '✨',
      models: [
        { id: 1, name: 'Elite Hip-Hop Performer', preview: '🎤', demographics: 'Male, 25-30, Athletic' },
        { id: 2, name: 'Prima Ballerina', preview: '🩰', demographics: 'Female, 20-25, Elegant' },
        { id: 3, name: 'Champion Breakdancer', preview: '💃', demographics: 'Male, 20-25, Dynamic' },
      ]
    },
    diverse: {
      name: 'Diverse Models',
      icon: '🌍',
      models: [
        { id: 4, name: 'Business Professional', preview: '👔', demographics: 'Male, 30-35, Corporate' },
        { id: 5, name: 'Creative Artist', preview: '🎨', demographics: 'Female, 25-30, Artistic' },
        { id: 6, name: 'Fitness Trainer', preview: '💪', demographics: 'Female, 25-30, Athletic' },
      ]
    },
    lifestyle: {
      name: 'Lifestyle Models',
      icon: '📸',
      models: [
        { id: 7, name: 'Beach Lifestyle', preview: '🏖️', demographics: 'Male, 20-25, Casual' },
        { id: 8, name: 'Urban Explorer', preview: '🏙️', demographics: 'Female, 22-28, Trendy' },
        { id: 9, name: 'Outdoor Adventurer', preview: '🏔️', demographics: 'Male, 25-30, Rugged' },
      ]
    }
  };

  const handleModelSelect = (modelId: number) => {
    onModelSelect(modelId);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl bg-dark-bg border-dark-border">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-white text-xl flex items-center space-x-2">
              <Users className="h-5 w-5" />
              <span>Model Swap Tool</span>
            </DialogTitle>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Upload Custom Model Option */}
          <div className="border border-dashed border-radiant-primary/30 rounded-lg p-6 text-center">
            <Upload className="h-8 w-8 text-radiant-primary mx-auto mb-2" />
            <h3 className="text-white font-medium mb-1">Upload Your Own Model</h3>
            <p className="text-gray-400 text-sm mb-3">
              Upload a selfie or photo to create a custom avatar
            </p>
            <Button 
              variant="outline" 
              size="sm"
              className="border-radiant-primary text-radiant-primary hover:bg-radiant-primary/10"
              disabled
            >
              Coming Soon
            </Button>
          </div>

          {/* Category Tabs */}
          <div className="flex space-x-1 bg-dark-surface rounded-lg p-1">
            {Object.entries(avatarCategories).map(([key, category]) => (
              <button
                key={key}
                onClick={() => setSelectedCategory(key)}
                className={`flex-1 flex items-center justify-center space-x-2 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
                  selectedCategory === key
                    ? 'bg-radiant-primary text-white'
                    : 'text-gray-400 hover:text-white hover:bg-dark-border'
                }`}
              >
                <span>{category.icon}</span>
                <span>{category.name}</span>
              </button>
            ))}
          </div>

          {/* Model Grid */}
          <div className="grid grid-cols-3 gap-4">
            {avatarCategories[selectedCategory as keyof typeof avatarCategories].models.map((model) => (
              <div
                key={model.id}
                className={`border rounded-lg p-4 cursor-pointer transition-all hover:border-radiant-primary/50 ${
                  currentModelId === model.id
                    ? 'border-radiant-primary bg-radiant-primary/5'
                    : 'border-dark-border'
                }`}
                onClick={() => handleModelSelect(model.id)}
              >
                <div className="text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-radiant-primary to-radiant-secondary rounded-full flex items-center justify-center text-2xl mx-auto mb-3">
                    {model.preview}
                  </div>
                  <h4 className="text-white text-sm font-medium mb-1">{model.name}</h4>
                  <p className="text-gray-400 text-xs">{model.demographics}</p>
                  {currentModelId === model.id && (
                    <div className="mt-2">
                      <span className="text-radiant-accent text-xs font-medium">SELECTED</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Footer Info */}
          <div className="bg-dark-surface/50 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <User className="h-5 w-5 text-radiant-accent mt-0.5" />
              <div>
                <h4 className="text-white text-sm font-medium mb-1">Professional Models</h4>
                <p className="text-gray-400 text-xs leading-relaxed">
                  All models are professionally designed for POD mockups. Upload feature coming soon for custom avatars.
                </p>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}