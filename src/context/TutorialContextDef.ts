import { createContext, useContext } from 'react';
import type { TutorialStep } from './TutorialSteps';
import type { TutorialTab } from './TabTutorialSteps';

export type TutorialMode = 'main' | 'tab';

export interface TutorialContextType {
  // Main tutorial state
  isActive: boolean;
  currentStepIndex: number;
  currentStep: TutorialStep | null;
  steps: TutorialStep[];
  totalSteps: number;
  hasSeenTutorial: boolean;
  isLoadingOnboardingStatus: boolean; // Loading state for backend check
  
  // Tutorial mode
  mode: TutorialMode;
  currentTab: TutorialTab | null;
  
  // Main tutorial actions
  startTutorial: () => void;
  endTutorial: () => void;
  nextStep: () => void;
  prevStep: () => void;
  skipTutorial: () => void;
  goToStep: (index: number) => void;
  setHasSeenTutorial: (seen: boolean) => void;
  
  // Tab-specific tutorial actions
  startTabTutorial: (tab: TutorialTab) => void;
  isTabTutorialSeen: (tab: TutorialTab) => boolean;
  resetTabTutorial: (tab: TutorialTab) => void;
  resetAllTutorials: () => void;
}

export const TutorialContext = createContext<TutorialContextType | undefined>(undefined);

export function useTutorial() {
  const context = useContext(TutorialContext);
  if (context === undefined) {
    throw new Error('useTutorial must be used within a TutorialProvider');
  }
  return context;
}
