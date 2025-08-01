import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { 
  Scissors, 
  Sparkles, 
  Eraser, 
  Wand2, 
  Upload, 
  Download,
  Loader2
} from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useDonationPrompt } from "@/hooks/use-donation-prompt";
import type { AIProcessingData } from "@shared/schema";

interface AIToolsPanelProps {
  currentImageUrl?: string;
  onImageProcessed: (processedImageUrl: string) => void;
}

export default function AIToolsPanel({ currentImageUrl, onImageProcessed }: AIToolsPanelProps) {
  const [processing, setProcessing] = useState<AIProcessingData | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const donationPrompt = useDonationPrompt();

  const backgroundRemovalMutation = useMutation({
    mutationFn: async () => {
      if (!currentImageUrl) throw new Error("No image selected");
      
      // Show donation prompt when user uses AI feature
      donationPrompt.showPrompt();
      
      const response = await apiRequest("POST", "/api/ai/background-removal", {
        imageUrl: currentImageUrl
      });
      return response.json();
    },
    onSuccess: (data: AIProcessingData) => {
      setProcessing(data);
      pollProcessingStatus(data.id);
      toast({
        title: "Background Removal Started",
        description: "Your image is being processed with AI...",
      });
    },
    onError: (error) => {
      toast({
        title: "Background Removal Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const autoEnhanceMutation = useMutation({
    mutationFn: async () => {
      if (!currentImageUrl) throw new Error("No image selected");
      
      // Show donation prompt when user uses AI feature
      donationPrompt.showPrompt();
      
      const response = await apiRequest("POST", "/api/ai/auto-enhancement", {
        imageUrl: currentImageUrl
      });
      return response.json();
    },
    onSuccess: (data: AIProcessingData) => {
      setProcessing(data);
      pollProcessingStatus(data.id);
      toast({
        title: "Auto-Enhancement Started",
        description: "AI is enhancing your image quality...",
      });
    },
    onError: (error) => {
      toast({
        title: "Auto-Enhancement Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const pollProcessingStatus = async (processingId: string) => {
    const checkStatus = async () => {
      try {
        const response = await apiRequest("GET", `/api/ai/status/${processingId}`);
        const data: AIProcessingData = await response.json();
        
        setProcessing(data);
        
        if (data.status === 'completed' && data.processedImageUrl) {
          onImageProcessed(data.processedImageUrl);
          toast({
            title: "AI Processing Complete",
            description: "Your image has been successfully processed!",
          });
          setProcessing(null);
        } else if (data.status === 'failed') {
          toast({
            title: "AI Processing Failed",
            description: data.error || "Something went wrong during processing.",
            variant: "destructive",
          });
          setProcessing(null);
        } else if (data.status === 'processing') {
          // Continue polling
          setTimeout(checkStatus, 2000);
        }
      } catch (error) {
        toast({
          title: "Status Check Failed",
          description: "Could not check processing status.",
          variant: "destructive",
        });
        setProcessing(null);
      }
    };
    
    checkStatus();
  };

  const isProcessing = processing?.status === 'processing' || processing?.status === 'pending';

  return (
    <div className="p-6 border-b border-dark-border">
      <h3 className="text-lg font-semibold mb-4 flex items-center">
        <Wand2 className="mr-2 text-radiant-secondary" />
        AI Tools
      </h3>

      {/* Processing Status */}
      {processing && (
        <Card className="mb-4 p-4 bg-dark-bg border-dark-border">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-radiant-primary">
              {processing.type === 'background-removal' ? 'Removing Background' : 'Enhancing Image'}
            </span>
            {isProcessing && <Loader2 className="h-4 w-4 animate-spin text-radiant-primary" />}
          </div>
          
          <Progress 
            value={processing.progress || (processing.status === 'processing' ? 60 : 100)} 
            className="mb-2"
          />
          
          <p className="text-xs text-gray-400">
            {processing.status === 'pending' && 'Queued for processing...'}
            {processing.status === 'processing' && 'AI is working on your image...'}
            {processing.status === 'completed' && 'Processing complete!'}
            {processing.status === 'failed' && 'Processing failed'}
          </p>
        </Card>
      )}

      {/* AI Tools Grid */}
      <div className="grid grid-cols-1 gap-3">
        {/* Background Removal */}
        <Card 
          className={`p-4 cursor-pointer transition-all duration-300 border-dark-border hover:border-radiant-primary hover:scale-105 hover:shadow-lg hover:shadow-radiant-primary/20 group ${
            !currentImageUrl ? 'opacity-50 cursor-not-allowed' : 'bg-dark-bg hover:bg-gray-800'
          }`}
          onClick={() => !isProcessing && currentImageUrl && backgroundRemovalMutation.mutate()}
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
                AI-powered background removal
              </p>
            </div>
          </div>
          <p className="text-xs text-gray-300">
            Automatically detect and remove backgrounds with precise edge detection
          </p>
        </Card>

        {/* Auto-Enhancement */}
        <Card 
          className={`p-4 cursor-pointer transition-all duration-300 border-dark-border hover:border-radiant-primary hover:scale-105 hover:shadow-lg hover:shadow-radiant-primary/20 group ${
            !currentImageUrl ? 'opacity-50 cursor-not-allowed' : 'bg-dark-bg hover:bg-gray-800'
          }`}
          onClick={() => !isProcessing && currentImageUrl && autoEnhanceMutation.mutate()}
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
                AI quality enhancement
              </p>
            </div>
          </div>
          <p className="text-xs text-gray-300">
            Automatically improve colors, contrast, brightness, and sharpness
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

      {!currentImageUrl && (
        <div className="mt-4 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
          <p className="text-xs text-yellow-300 flex items-center">
            <Upload className="h-4 w-4 mr-2" />
            Upload an image to use AI tools
          </p>
        </div>
      )}
    </div>
  );
}