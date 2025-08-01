import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

interface TutorialModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function TutorialModal({ isOpen, onClose }: TutorialModalProps) {
  const [currentStep, setCurrentStep] = useState(0);

  const tutorialSteps = [
    {
      title: "Welcome to Radiant Effects!",
      content: "Transform your photos with magical effects like snowfall, golden hour lighting, and glitter sparkles.",
      image: "🎨",
      tip: "Perfect for creating stunning social media content!"
    },
    {
      title: "Upload Your Photo",
      content: "Click 'Upload Image' or choose from our sample photos to get started. We support JPG, PNG, and WebP formats.",
      image: "📸",
      tip: "For best results, use high-quality images with good lighting."
    },
    {
      title: "Browse Effects",
      content: "Explore our effect categories: Winter, Lighting, Glitter, Artistic, and Vintage. Each effect is fully customizable.",
      image: "✨",
      tip: "Try winter effects for cozy vibes or lighting effects for dramatic looks."
    },
    {
      title: "Customize Properties",
      content: "Use the properties panel to adjust intensity, opacity, size, and special parameters for each effect.",
      image: "🎛️",
      tip: "Experiment with different settings to create your unique style."
    },
    {
      title: "Export & Share",
      content: "Choose your export format and size. We optimize for Instagram, TikTok, Facebook, and other social platforms.",
      image: "🚀",
      tip: "Use 'Instagram Square' for posts or 'TikTok Portrait' for stories."
    },
    {
      title: "Support Radiant Effects",
      content: "Love the app? Support our creators with a $2 donation to help us add more amazing effects!",
      image: "💖",
      tip: "Your support helps us create more magical effects for everyone."
    }
  ];

  const nextStep = () => {
    if (currentStep < tutorialSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onClose();
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const skipTutorial = () => {
    localStorage.setItem('radiant-effects-tutorial-seen', 'true');
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-dark-bg border-dark-border">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-white">
              {tutorialSteps[currentStep].title}
            </DialogTitle>
            <Button variant="ghost" size="sm" onClick={skipTutorial}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>
        
        <div className="text-center py-6">
          <div className="text-6xl mb-4">
            {tutorialSteps[currentStep].image}
          </div>
          
          <p className="text-gray-300 mb-4 leading-relaxed">
            {tutorialSteps[currentStep].content}
          </p>
          
          <div className="bg-radiant-accent/10 border border-radiant-accent/20 rounded-lg p-3 mb-6">
            <p className="text-radiant-accent text-sm font-medium">
              💡 Pro Tip: {tutorialSteps[currentStep].tip}
            </p>
          </div>
          
          {/* Progress Dots */}
          <div className="flex justify-center space-x-2 mb-6">
            {tutorialSteps.map((_, index) => (
              <div
                key={index}
                className={`w-2 h-2 rounded-full ${
                  index === currentStep 
                    ? 'bg-radiant-accent' 
                    : index < currentStep 
                      ? 'bg-radiant-accent/50' 
                      : 'bg-gray-600'
                }`}
              />
            ))}
          </div>
          
          {/* Navigation */}
          <div className="flex justify-between items-center">
            <Button
              variant="outline"
              onClick={prevStep}
              disabled={currentStep === 0}
              className="border-dark-border hover:bg-gray-800"
            >
              <ChevronLeft className="w-4 h-4 mr-1" />
              Previous
            </Button>
            
            <span className="text-sm text-gray-200">
              {currentStep + 1} of {tutorialSteps.length}
            </span>
            
            <Button
              onClick={nextStep}
              className="bg-radiant-accent hover:bg-radiant-accent/80 text-black"
            >
              {currentStep === tutorialSteps.length - 1 ? 'Get Started' : 'Next'}
              {currentStep !== tutorialSteps.length - 1 && (
                <ChevronRight className="w-4 h-4 ml-1" />
              )}
            </Button>
          </div>
          
          {currentStep === 0 && (
            <div className="mt-4">
              <Button variant="ghost" onClick={skipTutorial} className="text-gray-200 hover:text-white">
                Skip Tutorial
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}