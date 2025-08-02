import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Heart, Users, DollarSign } from "lucide-react";

interface DonationCounterData {
  id: number;
  totalAmount: number;
  donationCount: number;
  lastUpdated: string;
}

export default function DonationCounter() {
  const [donationData, setDonationData] = useState<DonationCounterData>({
    id: 1,
    totalAmount: 0,
    donationCount: 0,
    lastUpdated: new Date().toISOString()
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDonationCounter();
  }, []);

  const fetchDonationCounter = async () => {
    try {
      const response = await fetch('/api/donations/counter');
      if (response.ok) {
        const data = await response.json();
        setDonationData(data);
      }
    } catch (error) {
      console.error('Error fetching donation counter:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card className="p-6 bg-dark-surface border-dark-border">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-700 rounded w-3/4 mb-2"></div>
          <div className="h-8 bg-gray-700 rounded w-1/2"></div>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6 bg-gradient-to-br from-dark-surface to-dark-bg border-dark-border">
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center space-x-2">
          <Heart className="h-5 w-5 text-red-500" />
          <h3 className="text-lg font-semibold text-white">Community Support</h3>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-1 mb-1">
              <DollarSign className="h-4 w-4 text-green-500" />
              <p className="text-2xl font-bold text-radiant-primary">
                ${donationData.totalAmount.toFixed(2)}
              </p>
            </div>
            <p className="text-xs text-gray-400">Total Raised</p>
          </div>
          
          <div className="text-center">
            <div className="flex items-center justify-center space-x-1 mb-1">
              <Users className="h-4 w-4 text-blue-500" />
              <p className="text-2xl font-bold text-radiant-primary">
                {donationData.donationCount}
              </p>
            </div>
            <p className="text-xs text-gray-400">Supporters</p>
          </div>
        </div>
        
        <div className="text-xs text-gray-500">
          Thanks to our amazing community for supporting development!
        </div>
      </div>
    </Card>
  );
}