import { useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Header } from "./layout/Header";
import { BottomNavigation, Sidebar } from "./navigation";
import { GardenTab, DonateTab, CertificatesTab, ImpactTab, LeaderboardTab, Forest3DTab } from "./tabs";
import { usePrivy } from "@privy-io/react-auth";
import { useNavigation } from "@/hooks";
import { useTutorial, type TutorialTab } from "@/context";
import { fadeIn } from "@/lib/animations";
import { TreeIcon, LightningIcon, SeedlingIcon, Wallet } from "./ui";

// Login overlay component
function LoginOverlay() {
  const { login } = usePrivy();
  
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 max-w-md mx-4 text-center shadow-2xl">
        <div className="flex justify-center mb-4">
          <TreeIcon size={64} />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Welcome to LumaRoots
        </h2>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          Sign up to start planting real trees and earning eco-rewards!
        </p>
        
        {/* Primary CTA - Get Started */}
        <button
          onClick={login}
          className="w-full py-3 px-6 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2"
        >
          <LightningIcon size={20} /> Get Started
        </button>
        
        {/* Divider */}
        <div className="flex items-center gap-3 my-4">
          <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
          <span className="text-sm text-gray-400 dark:text-gray-500">or</span>
          <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
        </div>
        
        {/* Secondary CTA - Login */}
        <button
          onClick={login}
          className="w-full py-3 px-6 border-2 border-gray-200 dark:border-gray-600 hover:border-green-500 dark:hover:border-green-500 text-gray-700 dark:text-gray-300 hover:text-green-600 dark:hover:text-green-400 font-semibold rounded-xl transition-colors"
        >
          Login
        </button>
        
        <p className="text-xs text-gray-500 dark:text-gray-500 mt-4">
          Powered by Privy • Supports email, social, or <Wallet>wallets</Wallet>
        </p>
      </div>
    </div>
  );
}

export function LumaRootsGame() {
  const { ready, authenticated } = usePrivy();
  const { activeTab, setActiveTab } = useNavigation();
  const { 
    hasSeenTutorial, 
    startTutorial, 
    isActive: isTutorialActive,
    isLoadingOnboardingStatus,
    startTabTutorial,
    isTabTutorialSeen 
  } = useTutorial();

  // Auto-start main tutorial for new users after they login
  // Wait until backend check is done before deciding to show tutorial
  useEffect(() => {
    if (ready && authenticated && !isLoadingOnboardingStatus && !hasSeenTutorial && !isTutorialActive) {
      // Delay to allow UI to settle
      const timeoutId = setTimeout(() => {
        startTutorial();
      }, 1000);
      return () => clearTimeout(timeoutId);
    }
  }, [ready, authenticated, isLoadingOnboardingStatus, hasSeenTutorial, isTutorialActive, startTutorial]);

  // Auto-start tab-specific tutorial when user changes tab (if not seen before)
  useEffect(() => {
    // Only trigger if user has seen the main tutorial, is authenticated, and no tutorial is active
    // Also wait for backend check to complete
    if (!ready || !authenticated || isLoadingOnboardingStatus || !hasSeenTutorial || isTutorialActive) return;
    
    // Check if this tab has a tutorial and if user hasn't seen it yet
    const validTabs: TutorialTab[] = ['garden', 'forest3d', 'donate', 'certificates', 'leaderboard', 'impact'];
    
    if (validTabs.includes(activeTab as TutorialTab)) {
      const tab = activeTab as TutorialTab;
      
      if (!isTabTutorialSeen(tab)) {
        // Small delay to allow tab content to render
        const timeoutId = setTimeout(() => {
          startTabTutorial(tab);
        }, 500);
        return () => clearTimeout(timeoutId);
      }
    }
  }, [activeTab, ready, authenticated, isLoadingOnboardingStatus, hasSeenTutorial, isTutorialActive, isTabTutorialSeen, startTabTutorial]);

  // Loading state
  if (!ready) {
    return (
      <div className="min-h-screen bg-linear-to-br from-green-50 to-emerald-50 dark:from-gray-900 dark:to-gray-800">
        <Header />
        <div className="flex items-center justify-center pt-32">
          <SeedlingIcon size={64} className="animate-bounce text-green-500" />
        </div>
      </div>
    );
  }

  const renderTabContent = () => {
    const tabContent = (() => {
      switch (activeTab) {
        case 'garden':
          return <GardenTab />;
        case 'forest3d':
          return <Forest3DTab />;
        case 'donate':
          return <DonateTab />;
        case 'certificates':
          return <CertificatesTab />;
        case 'leaderboard':
          return <LeaderboardTab />;
        case 'impact':
          return <ImpactTab />;
        default:
          return <GardenTab />;
      }
    })();

    return (
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          variants={fadeIn}
          initial="hidden"
          animate="visible"
          exit="exit"
        >
          {tabContent}
        </motion.div>
      </AnimatePresence>
    );
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-green-50 to-emerald-50 dark:from-gray-900 dark:to-gray-800">
      <Header />
      
      {/* Login overlay when not authenticated */}
      {!authenticated && <LoginOverlay />}
      
      {/* Main Layout with Sidebar */}
      <div className={`flex ${!authenticated ? 'blur-sm pointer-events-none' : ''}`}>
        {/* Sidebar - Desktop Only */}
        <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />

        {/* Main Content */}
        <main className="flex-1 min-h-screen">
          <div className="px-4 md:px-8 lg:px-12 pt-6 pb-24 md:pb-8">
            {/* Mobile: max-w-md, Tablet: max-w-3xl, Desktop: max-w-5xl */}
            <div className="max-w-md md:max-w-3xl lg:max-w-5xl mx-auto">
              {renderTabContent()}
            </div>
          </div>
        </main>
      </div>

      {/* Bottom Navigation - Mobile Only */}
      {authenticated && <BottomNavigation activeTab={activeTab} onTabChange={setActiveTab} />}
    </div>
  );
}