import { useState } from 'react';

interface ThankYouState {
  showThankYou: boolean;
  triggerThankYou: () => void;
  hideThankYou: () => void;
}

export function useThankYou(): ThankYouState {
  const [showThankYou, setShowThankYou] = useState(false);

  const triggerThankYou = () => {
    setShowThankYou(true);
  };

  const hideThankYou = () => {
    setShowThankYou(false);
  };

  return {
    showThankYou,
    triggerThankYou,
    hideThankYou
  };
}

// Global thank you trigger for PayPal success
export const triggerGlobalThankYou = () => {
  // Create and dispatch a custom event
  const event = new CustomEvent('donation-success');
  window.dispatchEvent(event);
};