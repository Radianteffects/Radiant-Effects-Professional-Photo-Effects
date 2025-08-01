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
      <DialogContent className="max-w-[80vw] sm:max-w-sm bg-dark-bg border-dark-border max-h-[60vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-white text-sm sm:text-base">
              Radiant Effects
            </DialogTitle>
            <Button variant="ghost" size="sm" onClick={skipTutorial}>
              <X className="h-3 w-3 sm:h-4 sm:w-4" />
            </Button>
          </div>
        </DialogHeader>
        
        <div className="py-1 sm:py-2 space-y-2 sm:space-y-3">
          {/* Enhanced intro */}
          <div className="text-center space-y-1">
            <h2 className="text-base sm:text-lg font-bold text-white">
              Professional VFX Studio
            </h2>
            <p className="text-gray-300 text-xs leading-relaxed max-w-xs mx-auto px-1">
              34 professional effects ready to use.
            </p>
          </div>

          {/* Workflow steps */}
          <div className="space-y-2">
            <h3 className="text-center text-radiant-accent text-xs font-medium tracking-wider">
              QUICK START
            </h3>
            <div className="grid grid-cols-1 gap-1 max-w-xs mx-auto">
              <div className="flex items-center space-x-2 bg-dark-surface/50 rounded-lg p-2">
                <div className="w-5 h-5 bg-radiant-primary rounded-full flex items-center justify-center text-white text-xs font-bold">1</div>
                <span className="text-gray-200 text-xs">Use a sample photo, or Upload a High-res Image</span>
              </div>
              <div className="flex items-center space-x-2 bg-dark-surface/50 rounded-lg p-2">
                <div className="w-5 h-5 bg-radiant-primary rounded-full flex items-center justify-center text-white text-xs font-bold">2</div>
                <span className="text-gray-200 text-xs">Apply effects instantly</span>
              </div>
              <div className="flex items-center space-x-2 bg-dark-surface/50 rounded-lg p-2">
                <div className="w-5 h-5 bg-radiant-primary rounded-full flex items-center justify-center text-white text-xs font-bold">3</div>
                <span className="text-gray-200 text-xs">Export & download</span>
              </div>
            </div>
          </div>

          {/* Featured effects */}
          <div className="space-y-2">
            <div className="grid grid-cols-3 gap-1">
              {effectExamples.map((effect, index) => (
                <div key={index} className="text-center">
                  <div className="w-8 h-8 bg-gradient-to-br from-radiant-primary to-radiant-secondary rounded-lg flex items-center justify-center text-sm mx-auto mb-1">
                    {effect.icon}
                  </div>
                  <p className="text-white text-xs font-medium">{effect.name}</p>
                </div>
              ))}
            </div>
            <p className="text-center text-gray-400 text-xs">
              + 31 more effects
            </p>
          </div>
          
          {/* CTA */}
          <div className="text-center space-y-1">
            <Button 
              onClick={skipTutorial}
              className="bg-gradient-to-r from-radiant-primary to-radiant-secondary hover:opacity-90 text-white px-4 py-2 text-xs font-medium w-full"
            >
              Launch VFX Studio
            </Button>
            <p className="text-gray-500 text-xs">
              Free • Optional $2 support
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}