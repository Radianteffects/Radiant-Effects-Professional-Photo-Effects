import { useState, useEffect } from 'react';

interface DonationPromptState {
  shouldShow: boolean;
  showPrompt: () => void;
  dismissPrompt: () => void;
  snoozePrompt: () => void;
}

export function useDonationPrompt(): DonationPromptState {
  const [shouldShow, setShouldShow] = useState(false);

  useEffect(() => {
    // Check if we should show donation prompt based on usage patterns
    const checkPromptConditions = () => {
      const lastPromptTime = localStorage.getItem('donation-prompt-last-shown');
      const promptCount = parseInt(localStorage.getItem('donation-prompt-count') || '0');
      const effectsApplied = parseInt(localStorage.getItem('effects-applied-count') || '0');
      const imagesProcessed = parseInt(localStorage.getItem('images-processed-count') || '0');
      const hasEverDonated = localStorage.getItem('has-donated') === 'true';
      
      // Don't show if user has already donated
      if (hasEverDonated) return false;

      const now = Date.now();
      const oneDay = 24 * 60 * 60 * 1000;
      const threeDays = 3 * oneDay;
      
      // Show prompt conditions:
      // 1. After applying 5 effects for the first time
      // 2. After processing 3 images and it's been at least 1 day since last prompt
      // 3. After 15 effects applied and it's been at least 3 days since last prompt
      // 4. Weekly reminder for active users (20+ effects)
      
      if (!lastPromptTime) {
        // First time prompts
        if (effectsApplied >= 5 || imagesProcessed >= 2) {
          return true;
        }
      } else {
        const timeSinceLastPrompt = now - parseInt(lastPromptTime);
        
        if (promptCount < 3) {
          // Show more frequently for new users
          if (timeSinceLastPrompt >= oneDay && (effectsApplied >= 10 || imagesProcessed >= 3)) {
            return true;
          }
        } else if (promptCount < 6) {
          // Show less frequently after a few prompts
          if (timeSinceLastPrompt >= threeDays && effectsApplied >= 15) {
            return true;
          }
        } else {
          // Weekly reminder for very active users
          const oneWeek = 7 * oneDay;
          if (timeSinceLastPrompt >= oneWeek && effectsApplied >= 20) {
            return true;
          }
        }
      }
      
      return false;
    };

    if (checkPromptConditions()) {
      // Delay showing prompt by 2 seconds for better UX
      const timer = setTimeout(() => {
        setShouldShow(true);
      }, 2000);
      
      return () => clearTimeout(timer);
    }
  }, []);

  const showPrompt = () => {
    setShouldShow(true);
  };

  const dismissPrompt = () => {
    setShouldShow(false);
    const promptCount = parseInt(localStorage.getItem('donation-prompt-count') || '0');
    localStorage.setItem('donation-prompt-count', (promptCount + 1).toString());
    localStorage.setItem('donation-prompt-last-shown', Date.now().toString());
  };

  const snoozePrompt = () => {
    setShouldShow(false);
    // Snooze for 2 days
    const snoozeTime = Date.now() + (2 * 24 * 60 * 60 * 1000);
    localStorage.setItem('donation-prompt-last-shown', snoozeTime.toString());
  };

  return {
    shouldShow,
    showPrompt,
    dismissPrompt,
    snoozePrompt
  };
}

// Helper functions to track usage
export const trackEffectApplied = () => {
  const count = parseInt(localStorage.getItem('effects-applied-count') || '0');
  localStorage.setItem('effects-applied-count', (count + 1).toString());
};

export const trackImageProcessed = () => {
  const count = parseInt(localStorage.getItem('images-processed-count') || '0');
  localStorage.setItem('images-processed-count', (count + 1).toString());
};

export const markUserAsDonated = () => {
  localStorage.setItem('has-donated', 'true');
};