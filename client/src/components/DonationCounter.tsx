import { useState, useEffect } from 'react';
import { Users } from 'lucide-react';

export function DonationCounter() {
  const [donationCount, setDonationCount] = useState(0);

  useEffect(() => {
    // Initialize donation count from localStorage
    const currentCount = parseInt(localStorage.getItem('global-donation-count') || '0');
    setDonationCount(currentCount);

    // Listen for donation success events to increment counter
    const handleDonationSuccess = () => {
      setDonationCount(prev => {
        const newCount = prev + 1;
        localStorage.setItem('global-donation-count', newCount.toString());
        return newCount;
      });
    };

    window.addEventListener('donation-success', handleDonationSuccess);
    return () => window.removeEventListener('donation-success', handleDonationSuccess);
  }, []);

  return (
    <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
      <Users className="w-3 h-3" />
      <span>{donationCount} Users have donated</span>
    </div>
  );
}