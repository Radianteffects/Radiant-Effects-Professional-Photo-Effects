import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { X, Heart, Coffee, Star, ExternalLink } from 'lucide-react';

interface DonationPromptProps {
  isOpen: boolean;
  onClose: () => void;
  onSnooze: () => void;
  promptCount?: number;
}

export default function DonationPrompt({ isOpen, onClose, onSnooze, promptCount = 0 }: DonationPromptProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md mx-4 bg-gradient-to-br from-purple-900/95 to-blue-900/95 border border-purple-500/30 text-white">
        <DialogHeader className="relative">
          <button
            onClick={onClose}
            className="absolute -top-2 -right-2 text-gray-400 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
          <DialogTitle className="text-center flex items-center justify-center gap-2 text-xl">
            <Heart className="w-5 h-5 text-red-400 animate-pulse" />
            Loving the Effects?
          </DialogTitle>
        </DialogHeader>
        
        <div className="text-center space-y-4">
          <div className="flex justify-center gap-1 mb-3">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
            ))}
          </div>
          
          <p className="text-gray-200 text-sm leading-relaxed">
            You've been creating amazing effects! This app is completely free, but your support helps keep it running and improving.
          </p>
          
          {promptCount > 0 && (
            <div className="bg-blue-900/20 rounded-lg p-2 border border-blue-500/20">
              <p className="text-xs text-blue-300">
                ✨ Prompt #{promptCount} - Your continued support means everything!
              </p>
            </div>
          )}
          
          <div className="bg-black/20 rounded-lg p-4 border border-purple-500/20">
            <div className="flex items-center justify-center gap-2 mb-3">
              <Coffee className="w-4 h-4 text-amber-400" />
              <span className="text-sm font-medium">Buy us a coffee?</span>
            </div>
            
            <Button
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 font-semibold transition-all duration-300 hover:scale-105"
              onClick={() => {
                // Mark user as donated to prevent future prompts
                localStorage.setItem('has-donated', 'true');
                window.open('https://www.paypal.com/paypalme/RadiantEffects2025/2', '_blank');
                // Trigger donation success event for thank you modal
                window.dispatchEvent(new Event('donation-success'));
                onClose();
              }}
            >
              <Heart className="w-4 h-4 mr-2 text-red-400" />
              Donate $2.00
              <ExternalLink className="w-3 h-3 ml-2" />
            </Button>
            
            <p className="text-xs text-gray-300 mt-2">
              Secure PayPal.me donation - opens in new window
            </p>
          </div>
          
          <div className="flex gap-2 pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={onSnooze}
              className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-800"
            >
              Remind me later
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="flex-1 text-gray-400 hover:bg-gray-800"
            >
              No thanks
            </Button>
          </div>
          
          <p className="text-xs text-gray-400 mt-4">
            Your support means the world to us! ✨
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}