import { useState, useEffect } from 'react';
import { OfflineStorage } from '@/lib/offline-storage';

export function useOffline() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [hasBeenOffline, setHasBeenOffline] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      
      // Process offline queue when back online
      const queue = OfflineStorage.getOfflineQueue();
      if (queue.length > 0) {
        console.log('Processing offline queue:', queue);
        // Process queued actions here
        OfflineStorage.clearOfflineQueue();
      }
    };

    const handleOffline = () => {
      setIsOnline(false);
      setHasBeenOffline(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const saveForOffline = (key: string, data: any) => {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      console.error('Failed to save for offline:', error);
    }
  };

  const loadFromOffline = (key: string) => {
    try {
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : null;
    } catch (error) {
      console.error('Failed to load from offline:', error);
      return null;
    }
  };

  return {
    isOnline,
    isOffline: !isOnline,
    hasBeenOffline,
    saveForOffline,
    loadFromOffline
  };
}