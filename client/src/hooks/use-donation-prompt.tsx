import { useState, useEffect } from 'react';

interface DonationPromptState {
  shouldShow: boolean;
  showPrompt: () => void;
  dismissPrompt: () => void;
  snoozePrompt: () => void;
  maybeShowRandomPrompt: () => void;
  promptCount: number;
}

export function useDonationPrompt(): DonationPromptState {
  const [shouldShow, setShouldShow] = useState(false);
  const [promptCount, setPromptCount] = useState(0);

  useEffect(() => {
    // Initialize prompt counter from localStorage
    const currentCount = parseInt(localStorage.getItem('donation-prompt-count') || '0');
    setPromptCount(currentCount);

    // Check if we should show the initial donation prompt
    const hasShownInitialPrompt = localStorage.getItem('donation-initial-shown');
    const hasEverDonated = localStorage.getItem('has-donated') === 'true';
    
    // Don't show if user has already donated
    if (hasEverDonated) return;

    if (!hasShownInitialPrompt) {
      // Show initial prompt after 3 seconds for first-time users
      const timer = setTimeout(() => {
        setShouldShow(true);
        localStorage.setItem('donation-initial-shown', 'true');
        incrementPromptCount();
      }, 3000);
      
      return () => clearTimeout(timer);
    }

    // Listen for donation success events
    const handleDonationSuccess = () => {
      localStorage.setItem('has-donated', 'true');
      setShouldShow(false);
    };

    window.addEventListener('donation-success', handleDonationSuccess);
    return () => window.removeEventListener('donation-success', handleDonationSuccess);
  }, []);

  const incrementPromptCount = () => {
    const newCount = promptCount + 1;
    setPromptCount(newCount);
    localStorage.setItem('donation-prompt-count', newCount.toString());
  };

  const showPrompt = () => {
    setShouldShow(true);
  };

  const dismissPrompt = () => {
    setShouldShow(false);
    incrementPromptCount();
    localStorage.setItem('donation-prompt-last-shown', Date.now().toString());
  };

  const snoozePrompt = () => {
    setShouldShow(false);
    // Snooze for 2 days
    const snoozeTime = Date.now() + (2 * 24 * 60 * 60 * 1000);
    localStorage.setItem('donation-prompt-last-shown', snoozeTime.toString());
  };

  const maybeShowRandomPrompt = () => {
    const hasShownInitial = localStorage.getItem('donation-initial-shown');
    const hasEverDonated = localStorage.getItem('has-donated') === 'true';
    
    // Only show random prompts after initial prompt and if user hasn't donated
    if (hasShownInitial && !hasEverDonated && Math.random() < 0.12) { // 12% chance
      setShouldShow(true);
      incrementPromptCount();
    }
  };

  return {
    shouldShow,
    showPrompt,
    dismissPrompt,
    snoozePrompt,
    maybeShowRandomPrompt,
    promptCount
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