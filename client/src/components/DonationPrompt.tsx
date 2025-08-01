import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { X, Heart, Coffee, Star } from 'lucide-react';
import PayPalButtonWithTracking from './PayPalButtonWithTracking';

interface DonationPromptProps {
  isOpen: boolean;
  onClose: () => void;
  onSnooze: () => void;
}

export default function DonationPrompt({ isOpen, onClose, onSnooze }: DonationPromptProps) {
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
          
          <div className="bg-black/20 rounded-lg p-4 border border-purple-500/20">
            <div className="flex items-center justify-center gap-2 mb-3">
              <Coffee className="w-4 h-4 text-amber-400" />
              <span className="text-sm font-medium">Buy us a coffee?</span>
            </div>
            
            <PayPalButtonWithTracking
              amount="2.00"
              currency="USD"
              intent="CAPTURE"
            />
            
            <p className="text-xs text-gray-300 mt-2">
              Just $2.00 to support development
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