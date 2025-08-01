import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';

interface TutorialModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function TutorialModal({ isOpen, onClose }: TutorialModalProps) {
  const [currentMessage, setCurrentMessage] = useState(0);
  const [messageVisible, setMessageVisible] = useState(true);

  const messages = [
    "Upload any photo to get started",
    "Choose from 34 professional effects",
    "Download your enhanced image instantly"
  ];

  const effectExamples = [
    { name: "Diamond Sparkle", category: "Glitter", icon: "✨" },
    { name: "Golden Hour", category: "Lighting", icon: "🌅" },
    { name: "Holographic", category: "Premium", icon: "🔮" }
  ];

  useEffect(() => {
    if (!isOpen || currentMessage >= messages.length) return;

    const timer = setTimeout(() => {
      setMessageVisible(false);
      setTimeout(() => {
        setCurrentMessage(prev => prev + 1);
        setMessageVisible(true);
      }, 300);
    }, 2500);

    return () => clearTimeout(timer);
  }, [isOpen, currentMessage, messages.length]);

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
          {/* Auto-disappearing message */}
          <div className="text-center">
            <div className={`transition-opacity duration-300 ${messageVisible ? 'opacity-100' : 'opacity-0'}`}>
              {currentMessage < messages.length ? (
                <p className="text-gray-100 text-lg font-medium">
                  {messages[currentMessage]}
                </p>
              ) : (
                <p className="text-radiant-accent text-lg font-medium">
                  Start creating amazing effects!
                </p>
              )}
            </div>
          </div>

          {/* Effect examples */}
          <div className="space-y-4">
            <h3 className="text-center text-radiant-accent text-sm font-medium tracking-wider">
              FEATURED EFFECTS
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