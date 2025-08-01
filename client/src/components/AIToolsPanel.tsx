import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { 
  Scissors, 
  Sparkles, 
  Eraser, 
  Wand2, 
  Upload
} from "lucide-react";
import { useDonationPrompt } from "@/hooks/use-donation-prompt";
import EtsyStoreAd from "./EtsyStoreAd";

interface AIToolsPanelProps {
  currentImageUrl?: string;
  onImageProcessed: (processedImageUrl: string) => void;
}

export default function AIToolsPanel({ currentImageUrl, onImageProcessed }: AIToolsPanelProps) {
  const { toast } = useToast();
  const donationPrompt = useDonationPrompt();

  const handleBackgroundRemoval = () => {
    if (!currentImageUrl) {
      toast({
        title: "No Image Selected",
        description: "Please upload or select an image first.",
        variant: "destructive",
      });
      return;
    }
    
    // Show donation prompt for AI background removal feature
    donationPrompt.showPrompt();
    toast({
      title: "AI Background Removal",
      description: "Help us fund development of AI background removal features!",
    });
  };

  const handleAutoEnhancement = () => {
    if (!currentImageUrl) {
      toast({
        title: "No Image Selected",
        description: "Please upload or select an image first.",
        variant: "destructive",
      });
      return;
    }
    
    // Show donation prompt for AI enhancement feature
    donationPrompt.showPrompt();
    toast({
      title: "AI Auto-Enhancement", 
      description: "Help us fund development of AI quality enhancement features!",
    });
  };



  return (
    <div className="p-6 border-b border-dark-border">
      <h3 className="text-lg font-semibold mb-4 flex items-center">
        <Wand2 className="mr-2 text-radiant-secondary" />
        AI Tools
      </h3>



      {/* AI Tools Grid */}
      <div className="grid grid-cols-1 gap-3">
        {/* Background Removal */}
        <Card 
          className="p-4 cursor-pointer transition-all duration-300 border-dark-border hover:border-radiant-primary hover:scale-105 hover:shadow-lg hover:shadow-radiant-primary/20 group bg-dark-bg hover:bg-gray-800"
          onClick={handleBackgroundRemoval}
        >
          <div className="flex items-center mb-2">
            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center mr-3 group-hover:scale-110 transition-transform">
              <Scissors className="h-6 w-6 text-white" />
            </div>
            <div>
              <h4 className="font-medium text-white group-hover:text-radiant-primary transition-colors">
                Remove Background
              </h4>
              <p className="text-xs text-gray-400">
                Help fund this feature development
              </p>
            </div>
          </div>
          <p className="text-xs text-gray-300">
            Support development: Help us fund AI-powered background removal with precise edge detection
          </p>
        </Card>

        {/* Auto-Enhancement */}
        <Card 
          className="p-4 cursor-pointer transition-all duration-300 border-dark-border hover:border-radiant-primary hover:scale-105 hover:shadow-lg hover:shadow-radiant-primary/20 group bg-dark-bg hover:bg-gray-800"
          onClick={handleAutoEnhancement}
        >
          <div className="flex items-center mb-2">
            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center mr-3 group-hover:scale-110 transition-transform">
              <Sparkles className="h-6 w-6 text-white" />
            </div>
            <div>
              <h4 className="font-medium text-white group-hover:text-radiant-primary transition-colors">
                Auto-Enhance
              </h4>
              <p className="text-xs text-gray-400">
                Help fund this feature development
              </p>
            </div>
          </div>
          <p className="text-xs text-gray-300">
            Support development: Help us fund AI-powered color, contrast, brightness, and sharpness enhancement
          </p>
        </Card>

        {/* Object Removal - Coming Soon */}
        <Card className="p-4 opacity-50 bg-dark-bg border-dark-border">
          <div className="flex items-center mb-2">
            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-red-500 to-pink-600 flex items-center justify-center mr-3">
              <Eraser className="h-6 w-6 text-white" />
            </div>
            <div>
              <h4 className="font-medium text-white">
                Object Removal
              </h4>
              <p className="text-xs text-gray-400">
                Coming soon
              </p>
            </div>
          </div>
          <p className="text-xs text-gray-300">
            Remove unwanted objects from your photos with AI healing
          </p>
        </Card>
      </div>

      <div className="mt-4 p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
        <p className="text-xs text-blue-300 flex items-center">
          <Sparkles className="h-4 w-4 mr-2" />
          Your donations help us fund development of these AI features - coming soon!
        </p>
      </div>

      {/* Etsy Store Advertisement */}
      <div className="mt-4">
        <EtsyStoreAd storeUrl="https://www.etsy.com/shop/RadiantEffects" />
      </div>
    </div>
  );
}