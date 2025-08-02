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

  // Auto-close after 10 seconds if user doesn't interact
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        skipTutorial();
      }, 10000);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  return (
    <Dialog open={isOpen} onOpenChange={skipTutorial} modal={true}>
      <DialogContent 
        className="max-w-[60vw] sm:max-w-xs bg-dark-bg border-dark-border max-h-[40vh] overflow-y-auto dialog-content"
        style={{ zIndex: 10000, pointerEvents: 'auto' }}
        onPointerDownOutside={skipTutorial}
        onEscapeKeyDown={skipTutorial}
        onInteractOutside={skipTutorial}
      >
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle 
              className="text-white text-xs sm:text-sm cursor-pointer" 
              onClick={skipTutorial}
            >
              Radiant Effects
            </DialogTitle>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={skipTutorial}
              className="hover:bg-gray-700 hover:text-white pointer-events-auto cursor-pointer"
              style={{ zIndex: 10001 }}
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        </DialogHeader>
        
        <div 
          className="py-1 space-y-1 sm:space-y-2 pointer-events-auto cursor-pointer"
          onClick={skipTutorial}
        >
          {/* Minimal intro */}
          <div className="text-center">
            <h2 className="text-sm font-bold text-white mb-1">
              VFX Studio
            </h2>
            <p className="text-gray-300 text-xs">
              34 effects ready - Tap anywhere to start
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
              onClick={(e) => {
                e.stopPropagation();
                skipTutorial();
              }}
              className="bg-gradient-to-r from-radiant-primary to-radiant-secondary hover:opacity-90 text-white px-3 py-1 text-xs font-medium w-full pointer-events-auto cursor-pointer"
              style={{ zIndex: 10001 }}
            >
              Launch Studio
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}