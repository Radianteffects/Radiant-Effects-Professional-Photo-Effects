import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Heart, Star, Sparkles, Award } from 'lucide-react';
import { useEffect, useState } from 'react';

interface ThankYouModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ThankYouModal({ isOpen, onClose }: ThankYouModalProps) {
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setShowConfetti(true);
      // Auto-close after 10 seconds
      const timer = setTimeout(() => {
        onClose();
      }, 10000);
      
      return () => clearTimeout(timer);
    }
  }, [isOpen, onClose]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg mx-4 bg-gradient-to-br from-green-900/95 via-emerald-900/95 to-teal-900/95 border border-green-500/30 text-white overflow-hidden relative">
        {/* Animated background elements */}
        {showConfetti && (
          <div className="absolute inset-0 pointer-events-none">
            {[...Array(20)].map((_, i) => (
              <div
                key={i}
                className="absolute animate-ping"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  animationDelay: `${Math.random() * 2}s`,
                  animationDuration: '2s',
                }}
              >
                <Star className="w-2 h-2 text-yellow-400 fill-yellow-400" />
              </div>
            ))}
          </div>
        )}
        
        <div className="text-center space-y-6 relative z-10 py-8">
          {/* Huge Thank You Header */}
          <div className="space-y-4">
            <div className="flex justify-center">
              <div className="relative">
                <Award className="w-20 h-20 text-yellow-400 animate-bounce" />
                <div className="absolute -top-2 -right-2">
                  <Sparkles className="w-8 h-8 text-white animate-spin" />
                </div>
              </div>
            </div>
            
            <h1 className="text-4xl font-bold bg-gradient-to-r from-yellow-400 via-pink-400 to-purple-400 bg-clip-text text-transparent animate-pulse">
              HUGE THANK YOU!
            </h1>
            
            <div className="flex justify-center gap-1">
              {[...Array(5)].map((_, i) => (
                <Star 
                  key={i} 
                  className="w-6 h-6 fill-yellow-400 text-yellow-400 animate-bounce" 
                  style={{ animationDelay: `${i * 0.1}s` }}
                />
              ))}
            </div>
          </div>
          
          {/* Main Message */}
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold text-green-300">
              Thank You for Supporting
            </h2>
            <h3 className="text-3xl font-bold text-white">
              Radiant Effects
            </h3>
            
            <div className="bg-black/20 rounded-lg p-6 border border-green-500/20 space-y-3">
              <div className="flex items-center justify-center gap-2">
                <Heart className="w-6 h-6 text-red-400 animate-pulse" />
                <span className="text-lg font-medium">You're Amazing!</span>
                <Heart className="w-6 h-6 text-red-400 animate-pulse" />
              </div>
              
              <p className="text-green-200 leading-relaxed text-sm">
                Your generous $2.00 donation keeps this app completely free for everyone! 
                You've joined our community of supporters who make professional photo effects 
                accessible to creators worldwide.
              </p>
            </div>
          </div>
          
          {/* Benefits */}
          <div className="bg-gradient-to-r from-green-800/30 to-teal-800/30 rounded-lg p-4 border border-green-400/20">
            <h4 className="font-semibold text-green-300 mb-3">What Your Support Enables:</h4>
            <div className="text-sm text-green-200 space-y-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-yellow-400" />
                <span>New effects and features</span>
              </div>
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-yellow-400" />
                <span>Server hosting and maintenance</span>
              </div>
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-yellow-400" />
                <span>Keeping the app 100% free for everyone</span>
              </div>
            </div>
          </div>
          
          {/* Close Button */}
          <Button
            onClick={onClose}
            className="bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700 text-white font-semibold px-8 py-3 rounded-lg border border-green-400/30"
          >
            Continue Creating Amazing Effects! ✨
          </Button>
          
          <p className="text-xs text-green-300 mt-4">
            This modal will auto-close in a few seconds
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}