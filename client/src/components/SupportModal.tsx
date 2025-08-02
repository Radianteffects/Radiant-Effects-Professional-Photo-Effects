import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Heart, X, ExternalLink } from 'lucide-react';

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
          
          {/* PayPal Direct Donation Button */}
          <div className="mb-6">
            <Button
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 text-lg font-semibold transition-all duration-300 hover:scale-105"
              onClick={async () => {
                window.open('https://www.paypal.com/paypalme/RadiantEffects2025/2', '_blank');
                
                // Track the donation in our counter
                try {
                  await fetch('/api/donations/add', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ amount: 2.00 })
                  });
                  
                  // Disable future donation prompts for this user
                  localStorage.setItem('has-donated', 'true');
                  localStorage.setItem('donation-date', new Date().toISOString());
                  
                  // Trigger donation success event for thank you modal
                  window.dispatchEvent(new Event('donation-success'));
                } catch (error) {
                  console.error('Error tracking donation:', error);
                  // Still show thank you modal even if tracking fails
                  window.dispatchEvent(new Event('donation-success'));
                }
              }}
            >
              <Heart className="w-5 h-5 mr-2 text-red-400" />
              Donate $2.00 via PayPal
              <ExternalLink className="w-4 h-4 ml-2" />
            </Button>
          </div>
          
          <div className="text-xs text-gray-200 mb-4">
            Secure payment via PayPal.me - opens in new window
          </div>
          
          {/* Alternative amounts */}
          <div className="border-t border-gray-700 pt-4">
            <p className="text-sm text-gray-200 mb-3">
              Choose your amount:
            </p>
            <div className="flex gap-2 justify-center">
              <Button
                variant="outline"
                size="sm"
                className="border-dark-border hover:bg-gray-800"
                onClick={() => window.open('https://www.paypal.com/paypalme/RadiantEffects2025/1', '_blank')}
              >
                $1
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="border-dark-border hover:bg-gray-800"
                onClick={() => window.open('https://www.paypal.com/paypalme/RadiantEffects2025/5', '_blank')}
              >
                $5
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="border-dark-border hover:bg-gray-800"
                onClick={() => window.open('https://www.paypal.com/paypalme/RadiantEffects2025', '_blank')}
              >
                Custom
              </Button>
            </div>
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