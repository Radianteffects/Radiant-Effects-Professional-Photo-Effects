import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Instagram, Facebook, Twitter, Share, Download, Copy, Check, Smartphone, Monitor, Camera, Video } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface SocialPlatform {
  id: string;
  name: string;
  icon: any;
  formats: {
    square: { width: number; height: number; name: string };
    story: { width: number; height: number; name: string };
    post?: { width: number; height: number; name: string };
    cover?: { width: number; height: number; name: string };
  };
  color: string;
  bgColor: string;
}

const socialPlatforms: SocialPlatform[] = [
  {
    id: 'instagram',
    name: 'Instagram',
    icon: Instagram,
    formats: {
      square: { width: 1080, height: 1080, name: 'Post (1:1)' },
      story: { width: 1080, height: 1920, name: 'Story (9:16)' },
      post: { width: 1080, height: 1350, name: 'Portrait (4:5)' }
    },
    color: 'text-pink-500',
    bgColor: 'bg-gradient-to-br from-purple-600 via-pink-600 to-yellow-500'
  },
  {
    id: 'facebook',
    name: 'Facebook',
    icon: Facebook,
    formats: {
      square: { width: 1200, height: 1200, name: 'Post (1:1)' },
      story: { width: 1080, height: 1920, name: 'Story (9:16)' },
      cover: { width: 1200, height: 630, name: 'Cover Photo' }
    },
    color: 'text-blue-500',
    bgColor: 'bg-blue-600'
  },
  {
    id: 'twitter',
    name: 'X (Twitter)',
    icon: Twitter,
    formats: {
      square: { width: 1200, height: 1200, name: 'Post (1:1)' },
      story: { width: 1080, height: 1920, name: 'Fleets (9:16)' },
      post: { width: 1200, height: 675, name: 'Post (16:9)' },
      cover: { width: 1500, height: 500, name: 'Header Photo' }
    },
    color: 'text-sky-500',
    bgColor: 'bg-black'
  }
];

interface SocialExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentImage: string | null;
  onExport: (format: { width: number; height: number; platform: string; formatName: string }) => Promise<void>;
}

export default function SocialExportModal({ isOpen, onClose, currentImage, onExport }: SocialExportModalProps) {
  const [selectedPlatform, setSelectedPlatform] = useState<string>('instagram');
  const [selectedFormat, setSelectedFormat] = useState<string>('square');
  const [isExporting, setIsExporting] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const { toast } = useToast();

  const currentPlatform = socialPlatforms.find(p => p.id === selectedPlatform);
  const currentFormatData = currentPlatform?.formats[selectedFormat as keyof typeof currentPlatform.formats];

  const handleQuickExport = async (platformId: string, formatKey: string) => {
    const platform = socialPlatforms.find(p => p.id === platformId);
    if (!platform || !currentImage) return;

    const formatData = platform.formats[formatKey as keyof typeof platform.formats];
    if (!formatData) return;

    setIsExporting(true);
    try {
      await onExport({
        width: formatData.width,
        height: formatData.height,
        platform: platform.name,
        formatName: formatData.name
      });
      
      toast({
        title: "Export Successful! 🎉",
        description: `Optimized for ${platform.name} ${formatData.name}`,
      });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Please try again or contact support",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleShareToSocial = (platformId: string) => {
    const platform = socialPlatforms.find(p => p.id === platformId);
    if (!platform || !currentImage) return;

    // Generate optimized sharing URLs for each platform
    const shareUrls = {
      instagram: 'https://www.instagram.com/', // Instagram requires mobile app
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`,
      twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent('Check out my edited photo! #RadiantEffects')}&url=${encodeURIComponent(window.location.href)}`
    };

    if (platformId === 'instagram') {
      // For Instagram, copy image to clipboard for mobile sharing
      copyImageToClipboard();
      toast({
        title: "Ready for Instagram! 📱",
        description: "Image copied to clipboard. Open Instagram and paste in a new post.",
      });
    } else {
      window.open(shareUrls[platformId as keyof typeof shareUrls], '_blank', 'width=600,height=400');
    }
  };

  const copyImageToClipboard = async () => {
    if (!currentImage) return;
    
    try {
      // Get canvas and copy to clipboard
      const canvas = document.querySelector('canvas') as HTMLCanvasElement;
      if (canvas) {
        canvas.toBlob((blob) => {
          if (blob) {
            navigator.clipboard.write([
              new ClipboardItem({ 'image/png': blob })
            ]);
            setCopiedLink(true);
            setTimeout(() => setCopiedLink(false), 2000);
          }
        });
      }
    } catch (error) {
      console.error('Failed to copy image:', error);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl bg-dark-surface border-dark-border text-white">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-radiant-primary flex items-center">
            <Share className="mr-2 h-5 w-5" />
            Social Media Export
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Platform Selection */}
          <div className="lg:col-span-1">
            <h3 className="text-sm font-semibold mb-3 text-radiant-accent">Choose Platform</h3>
            <div className="space-y-2">
              {socialPlatforms.map((platform) => {
                const Icon = platform.icon;
                return (
                  <Card
                    key={platform.id}
                    className={`p-3 cursor-pointer transition-all duration-300 border-dark-border hover:border-radiant-primary ${
                      selectedPlatform === platform.id ? 'border-radiant-primary bg-radiant-primary/10' : 'bg-dark-bg'
                    }`}
                    onClick={() => setSelectedPlatform(platform.id)}
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`w-10 h-10 rounded-lg ${platform.bgColor} flex items-center justify-center`}>
                        <Icon className="h-5 w-5 text-white" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-white">{platform.name}</p>
                        <p className="text-xs text-gray-400">
                          {Object.keys(platform.formats).length} formats
                        </p>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>

          {/* Format Selection */}
          <div className="lg:col-span-2">
            <h3 className="text-sm font-semibold mb-3 text-radiant-accent">Quick Export Formats</h3>
            {currentPlatform && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {Object.entries(currentPlatform.formats).map(([key, format]) => (
                  <Card key={key} className="p-4 bg-dark-bg border-dark-border hover:border-radiant-primary transition-all">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h4 className="font-medium text-white">{format.name}</h4>
                        <p className="text-xs text-gray-400">{format.width} × {format.height}px</p>
                      </div>
                      <Badge variant="outline" className="text-radiant-primary border-radiant-primary">
                        {(format.width / format.height).toFixed(1)}
                      </Badge>
                    </div>
                    
                    {/* Preview aspect ratio */}
                    <div 
                      className="bg-gradient-to-br from-radiant-primary/20 to-purple-600/20 border border-radiant-primary/30 rounded mb-3"
                      style={{ 
                        aspectRatio: `${format.width}/${format.height}`,
                        maxHeight: '60px'
                      }}
                    />
                    
                    <div className="space-y-2">
                      <Button
                        onClick={() => handleQuickExport(currentPlatform.id, key)}
                        disabled={isExporting || !currentImage}
                        size="sm"
                        className="w-full bg-radiant-primary hover:bg-blue-600"
                      >
                        <Download className="mr-2 h-4 w-4" />
                        Export {format.name}
                      </Button>
                      
                      <Button
                        onClick={() => handleShareToSocial(currentPlatform.id)}
                        disabled={!currentImage}
                        variant="outline"
                        size="sm"
                        className="w-full border-radiant-primary/50 hover:bg-radiant-primary/10"
                      >
                        {currentPlatform.id === 'instagram' ? (
                          <>
                            <Copy className="mr-2 h-4 w-4" />
                            {copiedLink ? 'Copied!' : 'Copy for Instagram'}
                          </>
                        ) : (
                          <>
                            <Share className="mr-2 h-4 w-4" />
                            Share to {currentPlatform.name}
                          </>
                        )}
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            )}

            {/* Tips */}
            <Card className="mt-4 p-4 bg-dark-bg/50 border-dark-border">
              <h4 className="font-medium text-radiant-accent mb-2 flex items-center">
                <Camera className="mr-2 h-4 w-4" />
                Pro Tips
              </h4>
              <ul className="text-xs text-gray-300 space-y-1">
                <li>• Use square (1:1) for general posts across all platforms</li>
                <li>• Stories work best with vertical (9:16) format</li>
                <li>• Instagram posts can be portrait (4:5) for better mobile viewing</li>
                <li>• Higher resolutions ensure quality when platforms compress images</li>
              </ul>
            </Card>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}