import { useState, useEffect } from "react";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import TutorialModal from "@/components/TutorialModal";
import Home from "@/pages/home";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const [showTutorial, setShowTutorial] = useState(false);

  useEffect(() => {
    // Apply dark theme immediately
    document.documentElement.classList.add('dark');
    document.body.style.backgroundColor = 'hsl(240, 15%, 9%)';
    document.body.style.color = 'hsl(0, 0%, 95%)';
    
    // Tutorial removed - streamlined user experience
    // const tutorialSeen = localStorage.getItem('radiant-effects-tutorial-seen');
    // if (!tutorialSeen) {
    //   setShowTutorial(true);
    // }
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <TutorialModal 
          isOpen={showTutorial} 
          onClose={() => setShowTutorial(false)} 
        />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
