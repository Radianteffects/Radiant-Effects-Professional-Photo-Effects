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
      <DialogContent className="max-w-[95vw] sm:max-w-xl bg-dark-bg border-dark-border max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-white text-lg sm:text-xl">
              Radiant Effects
            </DialogTitle>
            <Button variant="ghost" size="sm" onClick={skipTutorial}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>
        
        <div className="py-4 sm:py-6 space-y-4 sm:space-y-6">
          {/* Enhanced intro */}
          <div className="text-center space-y-3">
            <h2 className="text-xl sm:text-2xl font-bold text-white">
              Professional VFX Studio
            </h2>
            <p className="text-gray-300 text-sm sm:text-base leading-relaxed max-w-md mx-auto px-2">
              Industry-grade visual effects for content creators, POD designers, and e-commerce. Real-time GPU processing with 34 professional templates.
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
                <span className="text-gray-200 text-sm">Upload high-res images or use sample photos</span>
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
          <div className="space-y-4">
            <h3 className="text-center text-radiant-accent text-sm font-medium tracking-wider">
              FEATURED EFFECT CATEGORIES
            </h3>
            <div className="grid grid-cols-3 gap-2 sm:gap-4">
              {effectExamples.map((effect, index) => (
                <div key={index} className="text-center">
                  <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-br from-radiant-primary to-radiant-secondary rounded-xl flex items-center justify-center text-xl sm:text-2xl mx-auto mb-2">
                    {effect.icon}
                  </div>
                  <p className="text-white text-xs sm:text-sm font-medium">{effect.name}</p>
                  <p className="text-gray-400 text-xs">{effect.category}</p>
                </div>
              ))}
            </div>
            <p className="text-center text-gray-400 text-xs">
              + Glitter, Winter, Lighting, Premium, Natural, Abstract (34 total)
            </p>
          </div>
          
          {/* Features highlight */}
          <div className="bg-gradient-to-r from-radiant-primary/10 to-radiant-secondary/10 border border-radiant-primary/20 rounded-lg p-3 sm:p-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3 text-xs text-gray-300">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-radiant-accent rounded-full"></div>
                <span>Real-time preview</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-radiant-accent rounded-full"></div>
                <span>3D model viewer</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-radiant-accent rounded-full"></div>
                <span>Undo/Redo system</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-radiant-accent rounded-full"></div>
                <span>Multiple exports</span>
              </div>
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