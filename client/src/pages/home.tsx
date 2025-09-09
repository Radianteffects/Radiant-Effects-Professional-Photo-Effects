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
import SocialExportModal from "@/components/SocialExportModal";
import TextOverlayPanel from "@/components/TextOverlayPanel";
import AudioManager from "@/components/AudioManager";
import { DonationCounter } from "@/components/DonationCounter";
import { useDonationPrompt, trackEffectApplied, trackImageProcessed } from "@/hooks/use-donation-prompt";
import { useThankYou } from "@/hooks/use-thank-you";
import { useSwipeable } from "@/hooks/use-swipe";
import { WandSparkles, Plus, Download, Heart, WifiOff, Wifi, Cloud, HardDrive, Undo2, Redo2, Images, Sparkles, Share, Type, Music, Menu, Paintbrush2 } from "lucide-react";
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
  const [showSocialExport, setShowSocialExport] = useState(false);
  const [textOverlays, setTextOverlays] = useState<any[]>([]);
  const [activeTextTab, setActiveTextTab] = useState<'photos' | 'effects' | 'text' | 'audio'>('photos');
  const [currentProject, setCurrentProject] = useState<string>("Untitled Project");
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [bottomSheetExpanded, setBottomSheetExpanded] = useState(false);
  const [bottomSheetHeight, setBottomSheetHeight] = useState(200); // collapsed height
  const [dragStartY, setDragStartY] = useState<number | null>(null);
  const [dragCurrentY, setDragCurrentY] = useState<number | null>(null);
  const { toast } = useToast();
  const { isOnline, isOffline, hasBeenOffline } = useOffline();
  const queryClient = useQueryClient();
  const donationPrompt = useDonationPrompt();
  const thankYou = useThankYou();

  // Tab switching functionality
  const tabs: Array<'photos' | 'effects' | 'text' | 'audio'> = ['photos', 'effects', 'text', 'audio'];
  const currentTabIndex = tabs.indexOf(activeTextTab);
  
  const switchToNextTab = () => {
    const nextIndex = (currentTabIndex + 1) % tabs.length;
    setActiveTextTab(tabs[nextIndex]);
  };
  
  const switchToPrevTab = () => {
    const prevIndex = currentTabIndex === 0 ? tabs.length - 1 : currentTabIndex - 1;
    setActiveTextTab(tabs[prevIndex]);
  };

  // Swipe gesture for tab navigation
  const swipeRef = useSwipeable({
    onSwipeLeft: switchToNextTab,
    onSwipeRight: switchToPrevTab,
  });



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
    console.log('Loading image:', imageUrl);
    setCurrentImage(imageUrl);
    
    // Clear active effects when loading new image
    setActiveEffects([]);
    setHiddenEffects([]);
    setEffectHistory([[]]);
    setHistoryIndex(0);
    setEffectsVisible(true);
    
    trackImageProcessed(); // Track for donation prompt
    toast({
      title: "Image Loaded",
      description: "Ready to apply effects to your image!",
    });
  };

  // Separate handler for file input
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    const imageUrl = URL.createObjectURL(file);
    handleImageSelect(imageUrl);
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

  // Touch gesture handlers for bottom sheet
  const handleTouchStart = (e: React.TouchEvent) => {
    setDragStartY(e.touches[0].clientY);
    setDragCurrentY(e.touches[0].clientY);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (dragStartY === null) return;
    
    const currentY = e.touches[0].clientY;
    setDragCurrentY(currentY);
    
    // Optional: Prevent default scrolling while dragging
    if (Math.abs(currentY - dragStartY) > 10) {
      e.preventDefault();
    }
  };

  const handleTouchEnd = () => {
    if (dragStartY === null || dragCurrentY === null) return;
    
    const dragDistance = dragStartY - dragCurrentY;
    const threshold = 50; // Minimum drag distance to trigger state change
    
    if (dragDistance > threshold && !bottomSheetExpanded) {
      // Dragged up significantly while collapsed - expand
      setBottomSheetExpanded(true);
    } else if (dragDistance < -threshold && bottomSheetExpanded) {
      // Dragged down significantly while expanded - collapse
      setBottomSheetExpanded(false);
    }
    
    // Reset drag state
    setDragStartY(null);
    setDragCurrentY(null);
  };

  return (
    <div className="min-h-screen bg-dark-bg text-white overflow-hidden">
      {/* App Header - Reduced mobile height */}
      <header className="bg-dark-surface border-b border-dark-border px-2 sm:px-6 py-1 sm:py-4 flex items-center justify-between h-12 sm:h-auto">
        <div className="flex items-center space-x-2 sm:space-x-4">
          <div className="flex items-center space-x-2 sm:space-x-3">
            <div className="w-6 h-6 sm:w-10 sm:h-10 bg-gradient-to-br from-radiant-primary to-radiant-secondary rounded-lg flex items-center justify-center">
              <WandSparkles className="text-white text-sm sm:text-xl" />
            </div>
            <div className="hidden sm:block">
              <h1 className="text-xl font-bold text-white">Radiant Effects</h1>
              <p className="text-xs text-gray-200">Professional Photo Effects</p>
            </div>
            <div className="sm:hidden">
              <h1 className="text-sm font-bold text-white">Radiant</h1>
            </div>
          </div>

          {/* Desktop Undo/Redo Controls */}
          <div className="hidden sm:flex items-center space-x-1 border-l border-dark-border pl-2 sm:pl-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleUndo}
              disabled={historyIndex <= 0}
              className="p-1 sm:p-2 hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed text-gray-300 hover:text-white"
              title="Undo (Ctrl+Z)"
            >
              <Undo2 className="h-3 w-3 sm:h-4 sm:w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleRedo}
              disabled={historyIndex >= effectHistory.length - 1}
              className="p-1 sm:p-2 hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed text-gray-300 hover:text-white"
              title="Redo (Ctrl+Y)"
            >
              <Redo2 className="h-3 w-3 sm:h-4 sm:w-4" />
            </Button>
          </div>
        </div>
        
        {/* Mobile: Hamburger Menu */}
        <div className="sm:hidden">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowMobileMenu(!showMobileMenu)}
            className="p-1"
          >
            <Menu className="h-5 w-5" />
          </Button>
        </div>

        {/* Desktop: Full Controls */}
        <div className="hidden sm:flex flex-col items-end space-y-1">
          <div className="flex items-center space-x-1 sm:space-x-4">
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
                  <span>Offline</span>
                  <HardDrive className="w-3 h-3" />
                </>
              )}
            </div>

            <Button 
              onClick={handleNewProject}
              size="sm"
              className="bg-radiant-primary hover:bg-blue-600 transition-all duration-300 pulse-glow text-xs sm:text-sm"
              disabled={createProjectMutation.isPending}
            >
              <Plus className="mr-1 h-3 w-3 sm:mr-2 sm:h-4 sm:w-4" />
              <span className="hidden sm:inline">New Project ✨</span>
              <span className="sm:hidden">New</span>
            </Button>
            <Button 
              onClick={() => setShowSocialExport(true)}
              variant="outline"
              size="sm"
              disabled={!currentImage}
              title="Export for social media platforms"
              className="transition-all duration-300 text-xs sm:text-sm"
            >
              <Share className="mr-1 h-3 w-3 sm:mr-2 sm:h-4 sm:w-4" />
              <span className="hidden sm:inline">Share 📱</span>
              <span className="sm:hidden">Share</span>
            </Button>
            <Button 
              onClick={() => {
                window.open('https://www.paypal.com/paypalme/RadiantEffects2025/2', '_blank');
                window.dispatchEvent(new Event('donation-success'));
              }}
              size="sm"
              className="bg-radiant-accent hover:bg-yellow-500 text-black transition-all duration-300 shimmer text-xs sm:text-sm"
              disabled={isOffline}
              title={isOffline ? "Support donations require internet connection" : "Support Radiant Effects via PayPal"}
            >
              <Heart className="mr-1 h-3 w-3 sm:mr-2 sm:h-4 sm:w-4" />
              <span className="hidden sm:inline">Support ($2) 💖</span>
              <span className="sm:hidden">$2</span>
            </Button>
          </div>
          
          {/* Global Donation Counter */}
          <DonationCounter />
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {showMobileMenu && (
        <div className="sm:hidden fixed inset-0 bg-black/50 z-40" onClick={() => setShowMobileMenu(false)}>
          <div className="absolute top-12 right-2 bg-dark-surface border border-dark-border rounded-lg shadow-xl p-2 min-w-48">
            <div className="space-y-2">
              <Button 
                onClick={() => { handleUndo(); setShowMobileMenu(false); }}
                variant="ghost"
                size="sm"
                disabled={historyIndex <= 0}
                className="w-full justify-start text-xs"
              >
                <Undo2 className="mr-2 h-3 w-3" />
                Undo
              </Button>
              <Button 
                onClick={() => { handleRedo(); setShowMobileMenu(false); }}
                variant="ghost"
                size="sm"
                disabled={historyIndex >= effectHistory.length - 1}
                className="w-full justify-start text-xs"
              >
                <Redo2 className="mr-2 h-3 w-3" />
                Redo
              </Button>
              <Button 
                onClick={() => { handleNewProject(); setShowMobileMenu(false); }}
                variant="ghost"
                size="sm"
                className="w-full justify-start text-xs"
                disabled={createProjectMutation.isPending}
              >
                <Plus className="mr-2 h-3 w-3" />
                New Project
              </Button>
              <Button 
                onClick={() => { 
                  window.open('https://www.paypal.com/paypalme/RadiantEffects2025/2', '_blank');
                  window.dispatchEvent(new Event('donation-success'));
                  setShowMobileMenu(false);
                }}
                variant="ghost"
                size="sm"
                disabled={isOffline}
                className="w-full justify-start text-xs"
              >
                <Heart className="mr-2 h-3 w-3" />
                Support ($2)
              </Button>
              <div className="pt-2 border-t border-dark-border">
                <DonationCounter />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Layout: Full-screen canvas with bottom sheet */}
      <div className="block sm:hidden h-[calc(100vh-48px)] relative overflow-hidden">
        {/* Full-Screen Canvas */}
        <div className="w-full h-full bg-black relative">
          <MainCanvas
            currentImage={currentImage}
            activeEffects={effectsVisible ? activeEffects : []}
            textOverlays={textOverlays}
            onUpdateTextOverlay={(id, updates) => 
              setTextOverlays(prev => prev.map(o => o.id === id ? { ...o, ...updates } : o))
            }
          />
          
          {/* Floating Action Buttons */}
          {/* Mobile Upload/Add Photos Button - Top Center */}
          <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-30">
            <label htmlFor="mobile-file-upload">
              <div className="w-12 h-12 rounded-full bg-radiant-primary hover:bg-blue-600 shadow-lg shadow-radiant-primary/30 border-2 border-white/20 backdrop-blur flex items-center justify-center cursor-pointer transition-all duration-300 hover:scale-105 active:scale-95">
                <Paintbrush2 className="h-5 w-5 text-white" />
              </div>
              <input
                id="mobile-file-upload"
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>

          {/* Mobile Share Button - Top Right */}
          <div className="absolute top-4 right-4 z-30">
            <Button
              onClick={() => setShowSocialExport(true)}
              disabled={!currentImage}
              className="w-12 h-12 rounded-full bg-radiant-primary hover:bg-blue-600 shadow-lg shadow-radiant-primary/30 border-2 border-white/20 backdrop-blur disabled:opacity-50 disabled:bg-gray-600"
            >
              <Share className="h-5 w-5" />
            </Button>
          </div>
          
          {/* Mobile Toggle Effects Button - Top Left */}
          <div className="absolute top-4 left-4 z-30">
            <Button
              onClick={handleToggleAllEffects}
              className="w-12 h-12 rounded-full bg-black/60 hover:bg-black/80 border-2 border-white/20 backdrop-blur"
            >
              <WandSparkles className={`h-5 w-5 ${effectsVisible ? 'text-radiant-primary' : 'text-gray-400'}`} />
            </Button>
          </div>

          {/* Bottom Sheet Toggle Button */}
          <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 z-30">
            <Button
              onClick={() => setBottomSheetExpanded(!bottomSheetExpanded)}
              className="px-6 py-2 rounded-full bg-dark-surface/90 hover:bg-dark-surface border border-white/20 backdrop-blur shadow-lg"
            >
              <span className="text-sm font-medium text-white mr-2">
                {bottomSheetExpanded ? 'Hide' : 'Show'} Tools
              </span>
              <div className={`w-6 h-0.5 bg-white/60 rounded-full transition-transform duration-300 ${bottomSheetExpanded ? 'rotate-180' : ''}`}></div>
            </Button>
          </div>
        </div>
        
        {/* Bottom Sheet */}
        <div 
          className={`absolute bottom-0 left-0 right-0 bg-dark-surface border-t border-dark-border rounded-t-2xl shadow-2xl transition-all duration-500 ease-out z-20 ${
            bottomSheetExpanded 
              ? 'h-[75vh] translate-y-0' 
              : 'h-48 translate-y-0'
          }`}
          style={{
            background: 'linear-gradient(to bottom, rgba(31, 41, 55, 0.98), rgba(17, 24, 39, 0.98))',
            backdropFilter: 'blur(20px)',
          }}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {/* Drag Handle */}
          <div 
            className="w-12 h-1 bg-gray-400 rounded-full mx-auto mt-2 cursor-pointer hover:bg-gray-300 transition-colors"
            onClick={() => setBottomSheetExpanded(!bottomSheetExpanded)}
          ></div>
          
          {/* Horizontal Tab Navigation */}
          <div className="grid grid-cols-4 border-b border-dark-border/50 mx-4 mt-4 mb-2">
            <button 
              className={`py-4 px-2 text-xs font-semibold transition-all duration-200 rounded-lg ${
                activeTextTab === 'photos' 
                  ? 'text-radiant-primary bg-radiant-primary/10 border-b-2 border-radiant-primary' 
                  : 'text-gray-400 hover:text-white hover:bg-gray-800/30'
              }`}
              onClick={() => setActiveTextTab('photos')}
            >
              <Images className="h-5 w-5 mx-auto mb-2" />
              <span className="block">Photos</span>
            </button>
            <button 
              className={`py-4 px-2 text-xs font-semibold transition-all duration-200 rounded-lg ${
                activeTextTab === 'effects' 
                  ? 'text-radiant-primary bg-radiant-primary/10 border-b-2 border-radiant-primary' 
                  : 'text-gray-400 hover:text-white hover:bg-gray-800/30'
              }`}
              onClick={() => setActiveTextTab('effects')}
            >
              <Sparkles className="h-5 w-5 mx-auto mb-2" />
              <span className="block">Effects</span>
            </button>
            <button 
              className={`py-4 px-2 text-xs font-semibold transition-all duration-200 rounded-lg ${
                activeTextTab === 'text' 
                  ? 'text-radiant-primary bg-radiant-primary/10 border-b-2 border-radiant-primary' 
                  : 'text-gray-400 hover:text-white hover:bg-gray-800/30'
              }`}
              onClick={() => setActiveTextTab('text')}
            >
              <Type className="h-5 w-5 mx-auto mb-2" />
              <span className="block">Text</span>
            </button>
            <button 
              className={`py-4 px-2 text-xs font-semibold transition-all duration-200 rounded-lg ${
                activeTextTab === 'audio' 
                  ? 'text-radiant-primary bg-radiant-primary/10 border-b-2 border-radiant-primary' 
                  : 'text-gray-400 hover:text-white hover:bg-gray-800/30'
              }`}
              onClick={() => setActiveTextTab('audio')}
            >
              <Music className="h-5 w-5 mx-auto mb-2" />
              <span className="block">Audio</span>
            </button>
          </div>
          
          {/* Bottom Sheet Content */}
          <div 
            ref={swipeRef} 
            className={`h-full overflow-y-auto px-1 pb-6 ${
              bottomSheetExpanded ? 'opacity-100' : 'opacity-80'
            }`}
            style={{ height: bottomSheetExpanded ? 'calc(75vh - 140px)' : 'calc(192px - 140px)' }}
          >
            {activeTextTab === 'photos' && (
              <EffectsSidebar 
                effectTemplates={effectTemplates}
                samplePhotos={samplePhotos}
                onImageSelect={handleImageSelect}
                onEffectAdd={handleEffectAdd}
              />
            )}
            {activeTextTab === 'effects' && (
              <div className="flex flex-col h-full">
                {/* Effects Browser - Compact */}
                <div className={`flex-shrink-0 overflow-y-auto border-b border-dark-border/50 ${
                  bottomSheetExpanded ? 'max-h-64' : 'max-h-20'
                }`}>
                  <EffectsSidebar 
                    effectTemplates={effectTemplates}
                    samplePhotos={[]} // Hide photos in effects tab
                    onImageSelect={handleImageSelect}
                    onEffectAdd={handleEffectAdd}
                  />
                </div>
                {/* Properties Panel - Main area */}
                {bottomSheetExpanded && (
                  <div className="flex-1 overflow-y-auto">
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
                )}
              </div>
            )}
            {activeTextTab === 'text' && bottomSheetExpanded && (
              <div className="p-2">
                <TextOverlayPanel
                  onAddTextOverlay={(overlay) => setTextOverlays(prev => [...prev, overlay])}
                  onUpdateTextOverlay={(id, updates) => 
                    setTextOverlays(prev => prev.map(o => o.id === id ? { ...o, ...updates } : o))
                  }
                  onRemoveTextOverlay={(id) => setTextOverlays(prev => prev.filter(o => o.id !== id))}
                  activeOverlays={textOverlays}
                />
              </div>
            )}
            {activeTextTab === 'audio' && bottomSheetExpanded && (
              <div className="p-2">
                <AudioManager />
              </div>
            )}
            
            {/* Quick Actions for Collapsed State */}
            {!bottomSheetExpanded && (
              <div className="px-4 py-2">
                <div className="text-center text-gray-400 text-sm mb-2">Tap to expand tools</div>
                <div className="flex justify-center space-x-2">
                  <Button 
                    size="sm" 
                    variant="outline" 
                    onClick={() => {setActiveTextTab('photos'); setBottomSheetExpanded(true);}}
                    className="text-xs"
                  >
                    <Images className="h-3 w-3 mr-1" />
                    Photos
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline" 
                    onClick={() => {setActiveTextTab('effects'); setBottomSheetExpanded(true);}}
                    className="text-xs"
                  >
                    <Sparkles className="h-3 w-3 mr-1" />
                    Effects
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Desktop Layout: Side by side */}
      <div className="hidden sm:flex h-[calc(100vh-73px)]">
        {/* Left Sidebar - Effects & Tools with Tabs */}
        <div className="w-80 bg-dark-surface border-r border-dark-border flex flex-col">
          {/* Desktop Tab Navigation */}
          <div className="grid grid-cols-4 border-b border-dark-border bg-dark-surface">
            <button 
              className={`py-3 px-2 text-xs font-medium ${
                activeTextTab === 'photos' 
                  ? 'text-radiant-primary border-b-2 border-radiant-primary bg-dark-bg/50' 
                  : 'text-gray-400 hover:text-white'
              }`}
              onClick={() => setActiveTextTab('photos')}
            >
              <Images className="h-4 w-4 mx-auto mb-1" />
              Photos
            </button>
            <button 
              className={`py-3 px-2 text-xs font-medium ${
                activeTextTab === 'effects' 
                  ? 'text-radiant-primary border-b-2 border-radiant-primary bg-dark-bg/50' 
                  : 'text-gray-400 hover:text-white'
              }`}
              onClick={() => setActiveTextTab('effects')}
            >
              <Sparkles className="h-4 w-4 mx-auto mb-1" />
              Effects
            </button>
            <button 
              className={`py-3 px-2 text-xs font-medium ${
                activeTextTab === 'text' 
                  ? 'text-radiant-primary border-b-2 border-radiant-primary bg-dark-bg/50' 
                  : 'text-gray-400 hover:text-white'
              }`}
              onClick={() => setActiveTextTab('text')}
            >
              <Type className="h-4 w-4 mx-auto mb-1" />
              Text
            </button>
            <button 
              className={`py-3 px-2 text-xs font-medium ${
                activeTextTab === 'audio' 
                  ? 'text-radiant-primary border-b-2 border-radiant-primary bg-dark-bg/50' 
                  : 'text-gray-400 hover:text-white'
              }`}
              onClick={() => setActiveTextTab('audio')}
            >
              <Music className="h-4 w-4 mx-auto mb-1" />
              Audio
            </button>
          </div>
          
          {/* Desktop Content Area */}
          <div className="flex-1 overflow-y-auto">
            {(activeTextTab === 'photos' || activeTextTab === 'effects') && (
              <EffectsSidebar 
                effectTemplates={effectTemplates}
                samplePhotos={activeTextTab === 'photos' ? samplePhotos : []}
                onImageSelect={handleImageSelect}
                onEffectAdd={handleEffectAdd}
              />
            )}
            {activeTextTab === 'text' && (
              <div className="p-4">
                <TextOverlayPanel
                  onAddTextOverlay={(overlay) => setTextOverlays(prev => [...prev, overlay])}
                  onUpdateTextOverlay={(id, updates) => 
                    setTextOverlays(prev => prev.map(o => o.id === id ? { ...o, ...updates } : o))
                  }
                  onRemoveTextOverlay={(id) => setTextOverlays(prev => prev.filter(o => o.id !== id))}
                  activeOverlays={textOverlays}
                />
              </div>
            )}
            {activeTextTab === 'audio' && (
              <div className="p-4">
                <AudioManager />
              </div>
            )}
          </div>
        </div>
        
        <MainCanvas
          currentImage={currentImage}
          activeEffects={effectsVisible ? activeEffects : []}
          textOverlays={textOverlays}
          onUpdateTextOverlay={(id, updates) => 
            setTextOverlays(prev => prev.map(o => o.id === id ? { ...o, ...updates } : o))
          }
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
      
      <SocialExportModal
        isOpen={showSocialExport}
        onClose={() => setShowSocialExport(false)}
        currentImage={currentImage}
        onExport={async (format) => {
          const settings: ExportSettings = {
            format: 'jpg',
            quality: 95,
            width: format.width,
            height: format.height,
          };
          
          try {
            const canvas = document.querySelector('canvas') as HTMLCanvasElement;
            if (!canvas) throw new Error('Canvas not found');
            
            const imageData = canvas.toDataURL('image/jpeg', settings.quality / 100);
            await exportMutation.mutateAsync({
              imageData,
              effects: activeEffects,
              exportSettings: settings
            });
          } catch (error) {
            throw error;
          }
        }}
      />
    </div>
  );
}
