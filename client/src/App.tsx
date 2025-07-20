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
    // Show tutorial for first-time users
    const tutorialSeen = localStorage.getItem('radiant-effects-tutorial-seen');
    if (!tutorialSeen) {
      setShowTutorial(true);
    }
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
