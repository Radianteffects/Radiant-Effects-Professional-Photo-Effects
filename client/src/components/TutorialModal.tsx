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
      <DialogContent className="max-w-[60vw] sm:max-w-xs bg-dark-bg border-dark-border max-h-[40vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-white text-xs sm:text-sm">
              Radiant Effects
            </DialogTitle>
            <Button variant="ghost" size="sm" onClick={skipTutorial}>
              <X className="h-3 w-3" />
            </Button>
          </div>
        </DialogHeader>
        
        <div className="py-1 space-y-1 sm:space-y-2">
          {/* Minimal intro */}
          <div className="text-center">
            <h2 className="text-sm font-bold text-white mb-1">
              VFX Studio
            </h2>
            <p className="text-gray-300 text-xs">
              34 effects ready
            </p>
          </div>

          {/* Quick effects preview */}
          <div className="flex justify-center space-x-2">
            {effectExamples.map((effect, index) => (
              <div key={index} className="text-center">
                <div className="w-6 h-6 bg-gradient-to-br from-radiant-primary to-radiant-secondary rounded flex items-center justify-center text-xs">
                  {effect.icon}
                </div>
              </div>
            ))}
          </div>
          
          {/* CTA */}
          <div className="text-center">
            <Button 
              onClick={skipTutorial}
              className="bg-gradient-to-r from-radiant-primary to-radiant-secondary hover:opacity-90 text-white px-3 py-1 text-xs font-medium w-full"
            >
              Launch Studio
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}