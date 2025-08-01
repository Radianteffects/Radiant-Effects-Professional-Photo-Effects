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
      title: "Professional VFX Workflow",
      content: "Radiant Effects provides industry-standard post-production capabilities for visual effects artists and content creators. Built with real-time GPU processing and professional-grade compositing tools.",
      image: "⚡",
      tip: "Designed for POD creators, e-commerce, and professional content production",
      category: "WORKFLOW"
    },
    {
      title: "Asset Pipeline & Import",
      content: "Import high-resolution source material through drag-and-drop interface or asset browser. Automatic color space detection and format optimization ensure consistent quality across your pipeline.",
      image: "📁",
      tip: "Supports industry standards: sRGB, Adobe RGB, and linear workflows",
      category: "PIPELINE"
    },
    {
      title: "Effect Library & Compositing",
      content: "Access categorized effect templates including particle systems, atmospheric lighting, material shaders, and premium compositing presets. Each effect utilizes GPU acceleration for real-time feedback.",
      image: "🎬",
      tip: "Effects are procedurally generated for infinite variation and customization",
      category: "EFFECTS"
    },
    {
      title: "Parameter Control & Precision",
      content: "Professional-grade parameter adjustment through the properties panel. Control intensity curves, opacity blending modes, particle distribution, temporal animation, and custom shader properties.",
      image: "🎛️",
      tip: "Real-time preview with frame-accurate playback for motion effects",
      category: "CONTROLS"
    },
    {
      title: "3D Preview & Client Tools",
      content: "Integrated 3D model viewer for product mockups and client presentations. Essential for POD creators and e-commerce applications. Supports both WebGL and CSS-based rendering pipelines.",
      image: "🎪",
      tip: "Perfect for showcasing designs on t-shirts, mugs, and other products",
      category: "3D TOOLS"
    },
    {
      title: "Output & Delivery Pipeline",
      content: "Professional export options with codec selection, quality profiles, and resolution targeting. Optimized for web delivery, print production, and client deliverables. Completely free with optional $2.00 support donations.",
      image: "🎯",
      tip: "Maintains color accuracy and dynamic range for professional output",
      category: "DELIVERY"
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
      <DialogContent className="sm:max-w-2xl bg-dark-bg border-dark-border">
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
        
        <div className="py-6">
          <div className="flex items-start space-x-6">
            <div className="flex-shrink-0">
              <div className="w-16 h-16 bg-gradient-to-br from-radiant-primary to-radiant-secondary rounded-xl flex items-center justify-center text-3xl">
                {tutorialSteps[currentStep].image}
              </div>
              <div className="mt-2 text-center">
                <span className="text-xs font-mono text-radiant-accent tracking-wider">
                  {tutorialSteps[currentStep].category}
                </span>
              </div>
            </div>
            
            <div className="flex-1">
              <p className="text-gray-100 mb-4 leading-relaxed text-base">
                {tutorialSteps[currentStep].content}
              </p>
              
              <div className="bg-gradient-to-r from-radiant-primary/10 to-radiant-secondary/10 border-l-4 border-radiant-primary rounded-r-lg p-4">
                <div className="flex items-start space-x-2">
                  <span className="text-radiant-accent text-sm font-bold">●</span>
                  <p className="text-radiant-accent text-sm font-medium leading-relaxed">
                    {tutorialSteps[currentStep].tip}
                  </p>
                </div>
              </div>
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="mb-6">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-mono text-gray-400 tracking-wider">WORKFLOW PROGRESS</span>
              <span className="text-xs font-mono text-radiant-accent">
                {Math.round(((currentStep + 1) / tutorialSteps.length) * 100)}%
              </span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-radiant-primary to-radiant-accent h-2 rounded-full transition-all duration-500"
                style={{ width: `${((currentStep + 1) / tutorialSteps.length) * 100}%` }}
              />
            </div>
            <div className="flex justify-between mt-2">
              {tutorialSteps.map((step, index) => (
                <div key={index} className="flex flex-col items-center">
                  <div className={`w-3 h-3 rounded-full border-2 ${
                    index <= currentStep 
                      ? 'bg-radiant-accent border-radiant-accent' 
                      : 'border-gray-600 bg-gray-700'
                  }`} />
                  <span className="text-xs text-gray-500 mt-1 font-mono">
                    {index + 1}
                  </span>
                </div>
              ))}
            </div>
          </div>
          
          {/* Navigation */}
          <div className="flex justify-between items-center">
            <Button
              variant="outline"
              onClick={prevStep}
              disabled={currentStep === 0}
              className="border-radiant-primary/30 hover:bg-radiant-primary/10 text-radiant-primary font-mono tracking-wide"
            >
              <ChevronLeft className="w-4 h-4 mr-1" />
              PREV
            </Button>
            
            <div className="text-sm font-mono text-gray-300 flex flex-col items-center">
              <span className="text-radiant-accent font-bold">{tutorialSteps[currentStep].category}</span>
              <span className="text-xs text-gray-500">{currentStep + 1} / {tutorialSteps.length}</span>
            </div>
            
            <Button
              onClick={nextStep}
              className="bg-gradient-to-r from-radiant-primary to-radiant-secondary hover:from-radiant-primary/80 hover:to-radiant-secondary/80 text-white font-mono tracking-wide"
            >
              {currentStep === tutorialSteps.length - 1 ? 'START WORKFLOW' : 'NEXT'}
              {currentStep !== tutorialSteps.length - 1 && (
                <ChevronRight className="w-4 h-4 ml-1" />
              )}
            </Button>
          </div>
          
          {currentStep === 0 && (
            <div className="mt-4">
              <Button variant="ghost" onClick={skipTutorial} className="text-gray-400 hover:text-gray-200 font-mono text-xs tracking-wider">
                SKIP WORKFLOW OVERVIEW
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}