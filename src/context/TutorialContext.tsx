import { useState, useEffect, useCallback, type ReactNode } from 'react';
import { useAccount } from 'wagmi';
import { TutorialContext, type TutorialMode } from './TutorialContextDef';
import { tutorialSteps, TUTORIAL_STORAGE_KEY, type TutorialStep } from './TutorialSteps';
import { 
  type TutorialTab, 
  getTabTutorialSteps, 
  isTabTutorialCompleted, 
  markTabTutorialCompleted,
  resetTabTutorial as resetTabStorage,
  resetAllTabTutorials 
} from './TabTutorialSteps';
import { getOnboardingStatusAPI, completeOnboardingAPI } from '@/lib/api';

// localStorage key with expiry info
const TUTORIAL_CACHE_KEY = 'lumaroots_tutorial_cache';
// 6 months in milliseconds
const CACHE_EXPIRY_MS = 6 * 30 * 24 * 60 * 60 * 1000;

interface TutorialCache {
  completed: boolean;
  timestamp: number;
  walletAddress?: string;
}

/**
 * Check if cached data is still valid (not expired)
 */
function isCacheValid(cache: TutorialCache | null): boolean {
  if (!cache) return false;
  const now = Date.now();
  return now - cache.timestamp < CACHE_EXPIRY_MS;
}

/**
 * Get tutorial completion from localStorage cache
 */
function getCachedTutorialStatus(): TutorialCache | null {
  try {
    const cached = localStorage.getItem(TUTORIAL_CACHE_KEY);
    if (!cached) return null;
    return JSON.parse(cached) as TutorialCache;
  } catch {
    return null;
  }
}

/**
 * Save tutorial status to localStorage cache
 */
function setCachedTutorialStatus(completed: boolean, walletAddress?: string): void {
  const cache: TutorialCache = {
    completed,
    timestamp: Date.now(),
    walletAddress
  };
  localStorage.setItem(TUTORIAL_CACHE_KEY, JSON.stringify(cache));
  // Also update legacy key for backward compatibility
  localStorage.setItem(TUTORIAL_STORAGE_KEY, completed.toString());
}

export function TutorialProvider({ children }: { children: ReactNode }) {
  const { address: walletAddress, isConnected } = useAccount();
  const [isActive, setIsActive] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [mode, setMode] = useState<TutorialMode>('main');
  const [currentTab, setCurrentTab] = useState<TutorialTab | null>(null);
  const [activeSteps, setActiveSteps] = useState<TutorialStep[]>(tutorialSteps);
  
  // Track which wallet has been checked - wallet address or null if not checked
  const [checkedWallet, setCheckedWallet] = useState<string | null>(null);
  
  // Track which tab tutorials have been seen (in memory + localStorage)
  const [seenTabTutorials, setSeenTabTutorials] = useState<Set<TutorialTab>>(() => {
    if (typeof window !== 'undefined') {
      const seen = new Set<TutorialTab>();
      const allTabs: TutorialTab[] = ['garden', 'forest3d', 'donate', 'certificates', 'leaderboard', 'impact'];
      allTabs.forEach(tab => {
        if (isTabTutorialCompleted(tab)) {
          seen.add(tab);
        }
      });
      return seen;
    }
    return new Set();
  });
  
  const [hasSeenTutorial, setHasSeenTutorialState] = useState(() => {
    if (typeof window !== 'undefined') {
      // Check new cache format first
      const cache = getCachedTutorialStatus();
      if (cache && isCacheValid(cache)) {
        return cache.completed;
      }
      // Fallback to legacy storage key
      const legacyValue = localStorage.getItem(TUTORIAL_STORAGE_KEY);
      if (legacyValue !== null) {
        return legacyValue === 'true';
      }
    }
    // Default to true (assume completed) until backend confirms
    return true;
  });

  // Loading state: true when wallet is connected but hasn't been checked yet
  const isLoadingOnboardingStatus = isConnected && !!walletAddress && 
    checkedWallet?.toLowerCase() !== walletAddress?.toLowerCase();

  const currentStep = isActive ? activeSteps[currentStepIndex] : null;

  // Reset checked wallet when disconnected
  useEffect(() => {
    if (!isConnected || !walletAddress) {
      // Only reset if there was a wallet checked before - use queueMicrotask to avoid sync setState
      if (checkedWallet !== null) {
        queueMicrotask(() => setCheckedWallet(null));
      }
    }
  }, [isConnected, walletAddress, checkedWallet]);

  // Sync with backend when wallet connects or changes
  useEffect(() => {
    // Skip if not connected or no wallet
    if (!isConnected || !walletAddress) {
      return;
    }
    
    // Skip if we've already checked this wallet
    if (checkedWallet?.toLowerCase() === walletAddress.toLowerCase()) {
      return;
    }
    
    // Check if we have valid cache for this wallet
    const cache = getCachedTutorialStatus();
    if (cache && isCacheValid(cache) && cache.walletAddress?.toLowerCase() === walletAddress.toLowerCase()) {
      // Cache is valid and for same wallet - use cached value
      queueMicrotask(() => {
        setHasSeenTutorialState(cache.completed);
        setCheckedWallet(walletAddress);
      });
      return;
    }
    
    // No valid cache, need to fetch from backend
    getOnboardingStatusAPI(walletAddress)
      .then((response) => {
        if (response.success && response.data) {
          const completed = response.data.onboardingCompleted;
          setHasSeenTutorialState(completed);
          setCachedTutorialStatus(completed, walletAddress);
        } else {
          // API call succeeded but no data - new user, hasn't seen tutorial
          setHasSeenTutorialState(false);
        }
      })
      .catch((error) => {
        console.error('Failed to sync onboarding status:', error);
        // On error, check localStorage as fallback
        const cachedData = getCachedTutorialStatus();
        if (cachedData && cachedData.walletAddress?.toLowerCase() === walletAddress.toLowerCase()) {
          setHasSeenTutorialState(cachedData.completed);
        } else {
          // No cache for this wallet, assume new user
          setHasSeenTutorialState(false);
        }
      })
      .finally(() => {
        setCheckedWallet(walletAddress);
      });
  }, [isConnected, walletAddress, checkedWallet]);

  // Save main tutorial completion status (both local and backend)
  const setHasSeenTutorial = useCallback((seen: boolean) => {
    setHasSeenTutorialState(seen);
    if (typeof window !== 'undefined') {
      setCachedTutorialStatus(seen, walletAddress);
    }
    
    // Sync to backend if wallet connected
    if (seen && isConnected && walletAddress) {
      completeOnboardingAPI(walletAddress).catch((error) => {
        console.error('Failed to sync onboarding to backend:', error);
      });
    }
  }, [isConnected, walletAddress]);

  // Start main tutorial (overview of all tabs)
  const startTutorial = useCallback(() => {
    setActiveSteps(tutorialSteps);
    setMode('main');
    setCurrentTab(null);
    setCurrentStepIndex(0);
    setIsActive(true);
  }, []);

  // Start tab-specific tutorial
  const startTabTutorial = useCallback((tab: TutorialTab) => {
    const tabSteps = getTabTutorialSteps(tab);
    if (tabSteps.length === 0) return;
    
    setActiveSteps(tabSteps);
    setMode('tab');
    setCurrentTab(tab);
    setCurrentStepIndex(0);
    setIsActive(true);
  }, []);

  // End tutorial - mark as completed and save to storage
  const endTutorial = useCallback(() => {
    // Capture current state before resetting
    const wasTabTutorial = mode === 'tab';
    const tabToMark = currentTab;
    
    setIsActive(false);
    setCurrentStepIndex(0);
    
    if (mode === 'main') {
      setHasSeenTutorial(true);
    } else if (wasTabTutorial && tabToMark) {
      // Mark tab tutorial as completed in localStorage
      markTabTutorialCompleted(tabToMark);
      // Also update in-memory state
      setSeenTabTutorials(prev => new Set(prev).add(tabToMark));
    }
    
    setMode('main');
    setCurrentTab(null);
    setActiveSteps(tutorialSteps);
  }, [mode, currentTab, setHasSeenTutorial]);

  const nextStep = useCallback(() => {
    if (currentStepIndex < activeSteps.length - 1) {
      setCurrentStepIndex(prev => prev + 1);
    } else {
      endTutorial();
    }
  }, [currentStepIndex, activeSteps.length, endTutorial]);

  const prevStep = useCallback(() => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(prev => prev - 1);
    }
  }, [currentStepIndex]);

  const skipTutorial = useCallback(() => {
    endTutorial();
  }, [endTutorial]);

  const goToStep = useCallback((index: number) => {
    if (index >= 0 && index < activeSteps.length) {
      setCurrentStepIndex(index);
    }
  }, [activeSteps.length]);

  // Check if a tab tutorial has been seen - use in-memory state for consistency
  const isTabTutorialSeen = useCallback((tab: TutorialTab): boolean => {
    return seenTabTutorials.has(tab);
  }, [seenTabTutorials]);

  // Reset a specific tab tutorial
  const resetTabTutorial = useCallback((tab: TutorialTab) => {
    resetTabStorage(tab);
    setSeenTabTutorials(prev => {
      const newSet = new Set(prev);
      newSet.delete(tab);
      return newSet;
    });
  }, []);

  // Reset all tutorials (main + all tabs)
  const resetAllTutorials = useCallback(() => {
    setHasSeenTutorial(false);
    resetAllTabTutorials();
    setSeenTabTutorials(new Set());
  }, [setHasSeenTutorial]);

  // Handle keyboard navigation
  useEffect(() => {
    if (!isActive) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowRight':
        case 'Enter':
          nextStep();
          break;
        case 'ArrowLeft':
          prevStep();
          break;
        case 'Escape':
          skipTutorial();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isActive, nextStep, prevStep, skipTutorial]);

  return (
    <TutorialContext.Provider
      value={{
        isActive,
        currentStepIndex,
        currentStep,
        steps: activeSteps,
        totalSteps: activeSteps.length,
        hasSeenTutorial,
        isLoadingOnboardingStatus,
        mode,
        currentTab,
        startTutorial,
        endTutorial,
        nextStep,
        prevStep,
        skipTutorial,
        goToStep,
        setHasSeenTutorial,
        startTabTutorial,
        isTabTutorialSeen,
        resetTabTutorial,
        resetAllTutorials,
      }}
    >
      {children}
    </TutorialContext.Provider>
  );
}
