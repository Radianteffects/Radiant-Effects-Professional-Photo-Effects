import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useOffline } from "@/hooks/use-offline";
import EffectsSidebar from "@/components/EffectsSidebar";
import MainCanvas from "@/components/MainCanvas";
import PropertiesPanel from "@/components/PropertiesPanel";

import SupportModal from "@/components/SupportModal";
import DonationPrompt from "@/components/DonationPrompt";
import ThankYouModal from "@/components/ThankYouModal";
import { useDonationPrompt, trackEffectApplied, trackImageProcessed } from "@/hooks/use-donation-prompt";
import { useThankYou } from "@/hooks/use-thank-you";
import { WandSparkles, Plus, Download, Heart, WifiOff, Wifi, Cloud, HardDrive, Undo2, Redo2 } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { OfflineStorage } from "@/lib/offline-storage";
import type { EffectData, ExportSettings } from "@shared/schema";

export default function Home() {
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  const [activeEffects, setActiveEffects] = useState<EffectData[]>([]);
  const [hiddenEffects, setHiddenEffects] = useState<EffectData[]>([]);
  const [effectsVisible, setEffectsVisible] = useState(true);
  const [effectHistory, setEffectHistory] = useState<EffectData[][]>([[]]);
  const [historyIndex, setHistoryIndex] = useState(0);

  const [showSupport, setShowSupport] = useState(false);
  const [currentProject, setCurrentProject] = useState<string>("Untitled Project");
  const { toast } = useToast();
  const { isOnline, isOffline, hasBeenOffline } = useOffline();
  const queryClient = useQueryClient();
  const donationPrompt = useDonationPrompt();
  const thankYou = useThankYou();



  // Listen for donation success events
  useEffect(() => {
    const handleDonationSuccess = () => {
      thankYou.triggerThankYou();
    };

    window.addEventListener('donation-success', handleDonationSuccess);
    return () => window.removeEventListener('donation-success', handleDonationSuccess);
  }, [thankYou]);

  // Handle offline/online status changes
  useEffect(() => {
    if (hasBeenOffline && isOnline) {
      toast({
        title: "Back Online!",
        description: "Your work is automatically synced. All features are now available.",
      });
    } else if (isOffline) {
      toast({
        title: "Offline Mode",
        description: "Effects and editing still work! Your projects are saved locally.",
        variant: "default",
      });
    }
  }, [isOnline, hasBeenOffline, toast]);

  // Keyboard shortcuts for undo/redo
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey) {
        if (event.key === 'z' && !event.shiftKey) {
          event.preventDefault();
          handleUndo();
        } else if ((event.key === 'y') || (event.key === 'z' && event.shiftKey)) {
          event.preventDefault();
          handleRedo();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [historyIndex, effectHistory]);

  // Auto-save projects locally when offline
  useEffect(() => {
    if (currentImage || activeEffects.length > 0) {
      const project = {
        id: Date.now(),
        name: currentProject,
        imageUrl: currentImage,
        effects: activeEffects,
        exportSettings: { format: 'jpg' as const, quality: 90 },
        createdAt: new Date().toISOString(),
      };
      OfflineStorage.saveProject(project);
    }
  }, [currentImage, activeEffects, currentProject]);

  // Fetch effect templates with offline fallback
  const { data: effectTemplates = [] } = useQuery({
    queryKey: ['/api/effect-templates'],
    queryFn: async () => {
      if (isOffline) {
        return OfflineStorage.getCachedEffectTemplates();
      }
      const response = await fetch('/api/effect-templates');
      const data = await response.json();
      OfflineStorage.cacheEffectTemplates(data);
      return data;
    },
    staleTime: isOffline ? Infinity : 5 * 60 * 1000, // 5 minutes when online, never stale when offline
  });

  // Sample photos query with offline fallback
  const { data: samplePhotos = [] } = useQuery({
    queryKey: ['/api/sample-photos'],
    queryFn: async () => {
      if (isOffline) {
        return OfflineStorage.getCachedSamplePhotos();
      }
      const response = await fetch('/api/sample-photos');
      const data = await response.json();
      OfflineStorage.cacheSamplePhotos(data);
      return data;
    },
    staleTime: isOffline ? Infinity : 5 * 60 * 1000,
  });

  // Export mutation
  const exportMutation = useMutation({
    mutationFn: async (exportData: { imageData: string, effects: EffectData[], exportSettings: ExportSettings }) => {
      const response = await apiRequest('POST', '/api/export', exportData);
      return response.json();
    },
    onSuccess: (data) => {
      // Create download link
      const link = document.createElement('a');
      link.href = data.imageData;
      link.download = `radiant-effects-export.${data.format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast({
        title: "Export Successful",
        description: "Your image has been exported successfully!",
      });
    },
    onError: () => {
      toast({
        title: "Export Failed",
        description: "There was an error exporting your image. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Create new project
  const createProjectMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', '/api/projects', {
        name: "New Project",
        imageUrl: currentImage,
        effects: activeEffects,
        exportSettings: { format: 'jpg', quality: 90 },
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "New Project Created",
        description: "Started a new project. Your work has been saved.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/projects'] });
    }
  });

  const handleNewProject = () => {
    setCurrentImage(null);
    setActiveEffects([]);
    setCurrentProject("Untitled Project");
    createProjectMutation.mutate();
  };

  const handleExport = () => {
    if (!currentImage) {
      toast({
        title: "No Image Selected",
        description: "Please select or upload an image first.",
        variant: "destructive",
      });
      return;
    }

    const exportSettings: ExportSettings = {
      format: 'jpg',
      quality: 90,
    };

    exportMutation.mutate({
      imageData: currentImage,
      effects: activeEffects,
      exportSettings,
    });
  };

  const handleImageSelect = (imageUrl: string) => {
    setCurrentImage(imageUrl);
    trackImageProcessed(); // Track for donation prompt
    toast({
      title: "Image Loaded",
      description: "Ready to apply effects to your image!",
    });
  };

  const handleEffectAdd = (effectData: EffectData) => {
    const newEffects = [...activeEffects, effectData];
    setActiveEffects(newEffects);
    addToHistory(newEffects);
    trackEffectApplied(); // Track for donation prompt
    donationPrompt.maybeShowRandomPrompt(); // Maybe show random donation prompt
    toast({
      title: "Effect Applied",
      description: `${effectData.name} effect has been added to your image.`,
    });
  };

  const handleEffectUpdate = (effectId: string, updatedProperties: Partial<EffectData['properties']>) => {
    const newEffects = activeEffects.map(effect => 
      effect.id === effectId 
        ? { ...effect, properties: { ...effect.properties, ...updatedProperties } }
        : effect
    );
    setActiveEffects(newEffects);
    addToHistory(newEffects);
  };

  const handleEffectRemove = (effectId: string) => {
    const newEffects = activeEffects.filter(effect => effect.id !== effectId);
    setActiveEffects(newEffects);
    addToHistory(newEffects);
    toast({
      title: "Effect Removed",
      description: "Effect has been removed from your image.",
    });
  };

  // History management functions
  const addToHistory = (effects: EffectData[]) => {
    const newHistory = effectHistory.slice(0, historyIndex + 1);
    newHistory.push([...effects]);
    setEffectHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      const previousIndex = historyIndex - 1;
      const previousEffects = effectHistory[previousIndex];
      setActiveEffects([...previousEffects]);
      setHistoryIndex(previousIndex);
      toast({
        title: "Undone",
        description: "Previous action has been undone.",
      });
    }
  };

  const handleRedo = () => {
    if (historyIndex < effectHistory.length - 1) {
      const nextIndex = historyIndex + 1;
      const nextEffects = effectHistory[nextIndex];
      setActiveEffects([...nextEffects]);
      setHistoryIndex(nextIndex);
      toast({
        title: "Redone",
        description: "Action has been redone.",
      });
    }
  };

  const handleToggleAllEffects = () => {
    if (effectsVisible) {
      // Hide effects: move active effects to hidden and clear active
      setHiddenEffects(activeEffects);
      setActiveEffects([]);
      setEffectsVisible(false);
      toast({
        title: "Effects Hidden",
        description: "All effects are temporarily hidden. Click again to restore.",
      });
    } else {
      // Show effects: restore hidden effects to active
      setActiveEffects(hiddenEffects);
      setHiddenEffects([]);
      setEffectsVisible(true);
      toast({
        title: "Effects Restored",
        description: "All effects have been restored to your image.",
      });
    }
  };

  return (
    <div className="min-h-screen bg-dark-bg text-white overflow-hidden">
      {/* App Header */}
      <header className="bg-dark-surface border-b border-dark-border px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-radiant-primary to-radiant-secondary rounded-lg flex items-center justify-center">
              <WandSparkles className="text-white text-xl" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Radiant Effects</h1>
              <p className="text-xs text-gray-200">Professional Photo Effects</p>
            </div>
          </div>

          {/* Undo/Redo Controls */}
          <div className="flex items-center space-x-1 border-l border-dark-border pl-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleUndo}
              disabled={historyIndex <= 0}
              className="p-2 hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed text-gray-300 hover:text-white"
              title="Undo (Ctrl+Z)"
            >
              <Undo2 className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleRedo}
              disabled={historyIndex >= effectHistory.length - 1}
              className="p-2 hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed text-gray-300 hover:text-white"
              title="Redo (Ctrl+Y)"
            >
              <Redo2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          {/* Offline Status Indicator */}
          <div className={`flex items-center space-x-2 px-3 py-1 rounded-full text-xs ${
            isOnline 
              ? 'bg-green-900/20 text-green-400 border border-green-700/30' 
              : 'bg-orange-900/20 text-orange-400 border border-orange-700/30'
          }`}>
            {isOnline ? (
              <>
                <Wifi className="w-3 h-3" />
                <span>Online</span>
              </>
            ) : (
              <>
                <WifiOff className="w-3 h-3" />
                <span>Offline Mode</span>
                <HardDrive className="w-3 h-3" />
              </>
            )}
          </div>

          <Button 
            onClick={handleNewProject}
            className="bg-radiant-primary hover:bg-blue-600 hover:scale-105 transition-all duration-300 pulse-glow"
            disabled={createProjectMutation.isPending}
          >
            <Plus className="mr-2 h-4 w-4" />
            New Project ✨
          </Button>
          <Button 
            onClick={handleExport}
            variant="outline"
            disabled={exportMutation.isPending || !currentImage}
            title={isOffline ? "Export works offline using local processing" : "Export image"}
            className="hover:scale-105 transition-all duration-300"
          >
            <Download className="mr-2 h-4 w-4" />
            Export 📸
          </Button>
          <Button 
            onClick={() => {
              window.open('https://www.paypal.com/paypalme/RadiantEffects2025/2', '_blank');
              // Trigger donation success event for thank you modal
              window.dispatchEvent(new Event('donation-success'));
            }}
            className="bg-radiant-accent hover:bg-yellow-500 text-black hover:scale-105 transition-all duration-300 shimmer"
            disabled={isOffline}
            title={isOffline ? "Support donations require internet connection" : "Support Radiant Effects via PayPal"}
          >
            <Heart className="mr-2 h-4 w-4" />
            Support ($2) 💖
          </Button>
        </div>
      </header>

      <div className="flex h-[calc(100vh-73px)]">
        <EffectsSidebar 
          effectTemplates={effectTemplates}
          samplePhotos={samplePhotos}
          onImageSelect={handleImageSelect}
          onEffectAdd={handleEffectAdd}
        />
        
        <MainCanvas
          currentImage={currentImage}
          activeEffects={effectsVisible ? activeEffects : []}
        />
        
        <PropertiesPanel
          activeEffects={activeEffects}
          onEffectUpdate={handleEffectUpdate}
          onEffectRemove={handleEffectRemove}
          onEffectAdd={handleEffectAdd}
          onToggleAllEffects={handleToggleAllEffects}
          effectsVisible={effectsVisible}
          currentImage={currentImage}
          onExport={handleExport}
          exportLoading={exportMutation.isPending}
          onImageProcessed={(processedImageUrl) => {
            setCurrentImage(processedImageUrl);
          }}
        />
      </div>


      <SupportModal 
        isOpen={showSupport} 
        onClose={() => setShowSupport(false)} 
      />
      
      <DonationPrompt 
        isOpen={donationPrompt.shouldShow} 
        onClose={donationPrompt.dismissPrompt}
        onSnooze={donationPrompt.snoozePrompt}
      />
      
      <ThankYouModal
        isOpen={thankYou.showThankYou}
        onClose={thankYou.hideThankYou}
      />
    </div>
  );
}
