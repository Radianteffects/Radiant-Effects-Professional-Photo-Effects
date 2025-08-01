import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';

interface TutorialModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function TutorialModal({ isOpen, onClose }: TutorialModalProps) {
  const effectExamples = [
    { name: "Diamond Sparkle", category: "Glitter", icon: "✨" },
    { name: "Golden Hour", category: "Lighting", icon: "🌅" },
    { name: "Holographic", category: "Premium", icon: "🔮" }
  ];

  const skipTutorial = () => {
    localStorage.setItem('radiant-effects-tutorial-seen', 'true');
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-[85vw] sm:max-w-md bg-dark-bg border-dark-border max-h-[70vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-white text-base sm:text-lg">
              Radiant Effects
            </DialogTitle>
            <Button variant="ghost" size="sm" onClick={skipTutorial}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>
        
        <div className="py-2 sm:py-4 space-y-3 sm:space-y-4">
          {/* Enhanced intro */}
          <div className="text-center space-y-2">
            <h2 className="text-lg sm:text-xl font-bold text-white">
              Professional VFX Studio
            </h2>
            <p className="text-gray-300 text-xs sm:text-sm leading-relaxed max-w-xs mx-auto px-2">
              34 professional effects for content creators and e-commerce.
            </p>
          </div>

          {/* Workflow steps */}
          <div className="space-y-4">
            <h3 className="text-center text-radiant-accent text-sm font-medium tracking-wider">
              PROFESSIONAL WORKFLOW
            </h3>
            <div className="grid grid-cols-1 gap-3 max-w-sm mx-auto">
              <div className="flex items-center space-x-3 bg-dark-surface/50 rounded-lg p-3">
                <div className="w-8 h-8 bg-radiant-primary rounded-full flex items-center justify-center text-white text-sm font-bold">1</div>
                <span className="text-gray-200 text-sm">Use a sample photo, or Upload a High-res Image</span>
              </div>
              <div className="flex items-center space-x-3 bg-dark-surface/50 rounded-lg p-3">
                <div className="w-8 h-8 bg-radiant-primary rounded-full flex items-center justify-center text-white text-sm font-bold">2</div>
                <span className="text-gray-200 text-sm">Apply effects with real-time parameter control</span>
              </div>
              <div className="flex items-center space-x-3 bg-dark-surface/50 rounded-lg p-3">
                <div className="w-8 h-8 bg-radiant-primary rounded-full flex items-center justify-center text-white text-sm font-bold">3</div>
                <span className="text-gray-200 text-sm">Export in multiple formats + 3D mockups</span>
              </div>
            </div>
          </div>

          {/* Featured effects */}
          <div className="space-y-3">
            <h3 className="text-center text-radiant-accent text-xs font-medium tracking-wider">
              FEATURED EFFECTS
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {effectExamples.map((effect, index) => (
                <div key={index} className="text-center">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-radiant-primary to-radiant-secondary rounded-xl flex items-center justify-center text-lg sm:text-xl mx-auto mb-1">
                    {effect.icon}
                  </div>
                  <p className="text-white text-xs font-medium">{effect.name}</p>
                </div>
              ))}
            </div>
            <p className="text-center text-gray-400 text-xs">
              + 31 more effects available
            </p>
          </div>
          
          {/* Features highlight */}
          <div className="bg-gradient-to-r from-radiant-primary/10 to-radiant-secondary/10 border border-radiant-primary/20 rounded-lg p-2 sm:p-3">
            <div className="flex justify-center space-x-4 text-xs text-gray-300">
              <span>Real-time preview</span>
              <span>•</span>
              <span>3D viewer</span>
              <span>•</span>
              <span>Export ready</span>
            </div>
          </div>
          
          {/* CTA */}
          <div className="text-center space-y-2">
            <Button 
              onClick={skipTutorial}
              className="bg-gradient-to-r from-radiant-primary to-radiant-secondary hover:opacity-90 text-white px-6 sm:px-8 py-2 sm:py-3 text-sm sm:text-base font-medium w-full sm:w-auto"
            >
              Launch VFX Studio
            </Button>
            <p className="text-gray-500 text-xs">
              Completely free • Optional $2.00 support donations
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}