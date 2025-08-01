import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, Star, ShoppingBag, Sparkles } from "lucide-react";

interface EtsyStoreAdProps {
  storeUrl?: string;
}

export default function EtsyStoreAd({ storeUrl = "#" }: EtsyStoreAdProps) {
  const handleStoreClick = () => {
    window.open(storeUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <Card className="p-4 bg-gradient-to-br from-orange-500/10 to-yellow-500/10 border-orange-400/30 hover:border-orange-400/50 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-orange-400/20">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-500 to-yellow-600 flex items-center justify-center mr-3">
            <ShoppingBag className="h-5 w-5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-white flex items-center">
              Radiant Merch
              <Sparkles className="ml-1 h-4 w-4 text-yellow-400" />
            </h3>
            <p className="text-xs text-orange-300">Official Etsy Store</p>
          </div>
        </div>
        <Badge variant="secondary" className="bg-orange-500/20 text-orange-300 border-orange-400/30">
          New
        </Badge>
      </div>

      <p className="text-sm text-gray-300 mb-4">
        Get exclusive Radiant Effects merchandise! From stylish apparel to creative accessories - show your love for photo editing in style.
      </p>

      <div className="flex items-center justify-between">
        <div className="flex items-center text-yellow-400">
          <Star className="h-4 w-4 fill-current" />
          <Star className="h-4 w-4 fill-current" />
          <Star className="h-4 w-4 fill-current" />
          <Star className="h-4 w-4 fill-current" />
          <Star className="h-4 w-4 fill-current" />
          <span className="ml-2 text-xs text-gray-400">Premium Quality</span>
        </div>
        
        <Button 
          onClick={handleStoreClick}
          size="sm" 
          className="bg-orange-500 hover:bg-orange-600 text-white border-0"
        >
          Shop Now
          <ExternalLink className="ml-1 h-3 w-3" />
        </Button>
      </div>
    </Card>
  );
}