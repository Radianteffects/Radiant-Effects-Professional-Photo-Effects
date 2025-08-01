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
      <DialogContent className="sm:max-w-lg bg-dark-bg border-dark-border">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-white text-xl">
              Radiant Effects
            </DialogTitle>
            <Button variant="ghost" size="sm" onClick={skipTutorial}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>
        
        <div className="py-6 space-y-6">
          {/* Simple intro text */}
          <div className="text-center space-y-2">
            <p className="text-gray-100 text-lg font-medium">
              Create amazing effects with professional tools
            </p>
            <p className="text-gray-400 text-sm">
              Upload • Apply Effects • Download
            </p>
          </div>

          {/* Effect examples */}
          <div className="space-y-4">
            <h3 className="text-center text-radiant-accent text-sm font-medium tracking-wider">
              34 PROFESSIONAL EFFECTS
            </h3>
            <div className="grid grid-cols-3 gap-4">
              {effectExamples.map((effect, index) => (
                <div key={index} className="text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-radiant-primary to-radiant-secondary rounded-xl flex items-center justify-center text-2xl mx-auto mb-2">
                    {effect.icon}
                  </div>
                  <p className="text-white text-sm font-medium">{effect.name}</p>
                  <p className="text-gray-400 text-xs">{effect.category}</p>
                </div>
              ))}
            </div>
          </div>
          
          {/* Get started button */}
          <div className="text-center pt-4">
            <Button 
              onClick={skipTutorial}
              className="bg-gradient-to-r from-radiant-primary to-radiant-secondary hover:opacity-90 text-white px-8 py-2"
            >
              Start Creating
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}