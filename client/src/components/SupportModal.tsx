import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Heart, X, ExternalLink } from 'lucide-react';
import PayPalButtonWithTracking from './PayPalButtonWithTracking';

interface SupportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SupportModal({ isOpen, onClose }: SupportModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-dark-bg border-dark-border">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-white flex items-center">
              <Heart className="mr-2 text-red-500" />
              Support Radiant Effects
            </DialogTitle>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>
        
        <div className="text-center py-6">
          <div className="text-6xl mb-4">
            ✨
          </div>
          
          <h3 className="text-xl font-semibold text-white mb-4">
            Love Using Radiant Effects?
          </h3>
          
          <p className="text-gray-300 mb-6 leading-relaxed">
            Help us create more amazing effects and keep the app free for everyone! 
            Your $2 donation supports our creators and helps us add new magical features.
          </p>
          
          <div className="bg-gradient-to-r from-purple-600/20 to-pink-600/20 border border-purple-500/30 rounded-lg p-4 mb-6">
            <h4 className="text-white font-medium mb-2">What Your Support Helps With:</h4>
            <ul className="text-sm text-gray-300 space-y-1 text-left">
              <li>• New seasonal effect collections</li>
              <li>• Advanced 3D model features</li>
              <li>• AI-powered effect suggestions</li>
              <li>• Premium export formats</li>
              <li>• Regular app updates</li>
            </ul>
          </div>
          
          {/* PayPal Donation Button */}
          <div className="mb-4">
            <PayPalButtonWithTracking
              amount="2.00"
              currency="USD"
              intent="CAPTURE"
            />
          </div>
          
          <div className="text-xs text-gray-200 mb-4">
            Secure payment powered by PayPal
          </div>
          
          {/* Alternative Support Link */}
          <div className="border-t border-gray-700 pt-4">
            <p className="text-sm text-gray-200 mb-3">
              Prefer to donate directly?
            </p>
            <Button
              variant="outline"
              className="border-dark-border hover:bg-gray-800"
              onClick={() => window.open('https://paypal.me/RadiantEffects2025', '_blank')}
            >
              <ExternalLink className="w-4 h-4 mr-2" />
              Visit paypal.me/RadiantEffects
            </Button>
          </div>
          
          <div className="mt-6 text-center">
            <p className="text-xs text-gray-300">
              Thank you for being part of the Radiant Effects community! 💫
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}