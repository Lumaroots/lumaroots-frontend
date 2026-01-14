import type { TutorialStep } from './TutorialSteps';

// Storage key prefix for tab-specific tutorials
export const TAB_TUTORIAL_PREFIX = 'lumaroots_tab_tutorial_';

// List of all tabs that have tutorials
export type TutorialTab = 'garden' | 'forest3d' | 'donate' | 'certificates' | 'leaderboard' | 'impact';

export const allTutorialTabs: TutorialTab[] = ['garden', 'forest3d', 'donate', 'certificates', 'leaderboard', 'impact'];

// Helper to get storage key for a tab
export const getTabStorageKey = (tab: TutorialTab): string => `${TAB_TUTORIAL_PREFIX}${tab}`;

// Tab-specific tutorial steps
export const tabTutorialSteps: Record<TutorialTab, TutorialStep[]> = {
  // ===================
  // GARDEN TAB TUTORIAL
  // ===================
  garden: [
    {
      id: 'garden-welcome',
      target: '[data-tutorial="tab-garden"]',
      title: 'Welcome to Your Garden! 🏡',
      description: 'This is your personal virtual garden where all your trees live. Let me show you around!',
      tab: 'garden',
      position: 'right',
    },
    {
      id: 'garden-stats',
      target: '[data-tutorial="garden-stats"]',
      title: 'Your Stats Dashboard 📊',
      description: 'Track your progress here: Points earned, virtual trees, real trees planted, your level, and daily water streak!',
      tab: 'garden',
      position: 'bottom',
    },
    {
      id: 'garden-trees',
      target: '[data-tutorial="garden-trees"]',
      title: 'Your Tree Collection 🌳',
      description: 'All your virtual and real trees appear here. Each tree can be watered daily to earn points and help them grow!',
      tab: 'garden',
      position: 'top',
    },
    {
      id: 'garden-water',
      target: '[data-tutorial="garden-water-btn"]',
      title: 'Water Your Trees 💧',
      description: 'Click on a tree to water it! You can water each tree once per day. Maintain your streak for bonus rewards!',
      tab: 'garden',
      position: 'top',
    },
    {
      id: 'garden-complete',
      target: '[data-tutorial="tab-garden"]',
      title: 'Garden Tour Complete! ✨',
      description: 'You\'re all set! Start watering your trees daily to earn points and grow your garden.',
      tab: 'garden',
      position: 'right',
    },
  ],

  // =====================
  // 3D FOREST TAB TUTORIAL
  // =====================
  forest3d: [
    {
      id: 'forest3d-welcome',
      target: '[data-tutorial="tab-forest3d"]',
      title: 'Welcome to 3D Forest! 🌲',
      description: 'Experience your forest in stunning 3D! Walk through and explore all your planted trees.',
      tab: 'forest3d',
      position: 'right',
    },
    {
      id: 'forest3d-view',
      target: '[data-tutorial="forest3d-canvas"]',
      title: '3D Forest View 🎮',
      description: 'Use your mouse to rotate the view, scroll to zoom, and click on trees to see their details!',
      tab: 'forest3d',
      position: 'bottom',
    },
    {
      id: 'forest3d-controls',
      target: '[data-tutorial="forest3d-controls"]',
      title: 'Camera Controls 🎥',
      description: 'Use these controls to change camera angles, toggle auto-rotation, or reset the view.',
      tab: 'forest3d',
      position: 'left',
    },
    {
      id: 'forest3d-complete',
      target: '[data-tutorial="tab-forest3d"]',
      title: '3D Forest Tour Complete! 🌟',
      description: 'Enjoy exploring your immersive forest! The more trees you plant, the bigger your forest grows.',
      tab: 'forest3d',
      position: 'right',
    },
  ],

  // ===================
  // DONATE TAB TUTORIAL
  // ===================
  donate: [
    {
      id: 'donate-welcome',
      target: '[data-tutorial="tab-donate"]',
      title: 'Plant Real Trees! 💚',
      description: 'This is where the magic happens! Donate to plant real trees through our Tree-Nation partnership.',
      tab: 'donate',
      position: 'right',
    },
    {
      id: 'donate-step1',
      target: '[data-tutorial="donate-projects"]',
      title: 'Step 1: Choose Project 📍',
      description: 'Select a reforestation project from around the world. Each project has unique species and environmental impact.',
      tab: 'donate',
      position: 'bottom',
    },
    {
      id: 'donate-step2',
      target: '[data-tutorial="donate-species"]',
      title: 'Step 2: Select Species 🌿',
      description: 'Choose which tree species to plant. Different species have different CO₂ absorption rates and characteristics.',
      tab: 'donate',
      position: 'bottom',
    },
    {
      id: 'donate-step3',
      target: '[data-tutorial="donate-amount"]',
      title: 'Step 3: Set Amount 💰',
      description: 'Decide how many trees you want to plant. You can pay with crypto (MNT) or fiat currency!',
      tab: 'donate',
      position: 'bottom',
    },
    {
      id: 'donate-benefits',
      target: '[data-tutorial="donate-benefits"]',
      title: 'What You Get 🎁',
      description: 'For each tree planted, you receive: NFT certificate, virtual tree in your garden, points, and real environmental impact!',
      tab: 'donate',
      position: 'top',
    },
    {
      id: 'donate-complete',
      target: '[data-tutorial="tab-donate"]',
      title: 'Ready to Plant! 🌱',
      description: 'You\'re all set to make a real difference! Every tree planted helps fight climate change.',
      tab: 'donate',
      position: 'right',
    },
  ],

  // =========================
  // CERTIFICATES TAB TUTORIAL
  // =========================
  certificates: [
    {
      id: 'certificates-welcome',
      target: '[data-tutorial="tab-certificates"]',
      title: 'Your NFT Certificates 🏆',
      description: 'Every real tree you plant comes with a unique NFT certificate as proof of ownership!',
      tab: 'certificates',
      position: 'right',
    },
    {
      id: 'certificates-gallery',
      target: '[data-tutorial="certificates-gallery"]',
      title: 'Certificate Gallery 🖼️',
      description: 'Browse all your tree certificates here. Each one is a unique NFT on the Mantle blockchain.',
      tab: 'certificates',
      position: 'bottom',
    },
    {
      id: 'certificates-details',
      target: '[data-tutorial="certificates-detail"]',
      title: 'Certificate Details 📜',
      description: 'Click on any certificate to see details: tree species, planting date, location, and CO₂ offset!',
      tab: 'certificates',
      position: 'bottom',
    },
    {
      id: 'certificates-share',
      target: '[data-tutorial="certificates-share"]',
      title: 'Share Your Impact 📤',
      description: 'Proud of your trees? Share your certificates on social media to inspire others!',
      tab: 'certificates',
      position: 'left',
    },
    {
      id: 'certificates-complete',
      target: '[data-tutorial="tab-certificates"]',
      title: 'Certificates Tour Complete! ✨',
      description: 'Plant more trees to grow your certificate collection and show off your environmental impact!',
      tab: 'certificates',
      position: 'right',
    },
  ],

  // ==========================
  // LEADERBOARD TAB TUTORIAL
  // ==========================
  leaderboard: [
    {
      id: 'leaderboard-welcome',
      target: '[data-tutorial="tab-leaderboard"]',
      title: 'Global Leaderboard 👑',
      description: 'See how you rank against other tree planters from around the world!',
      tab: 'leaderboard',
      position: 'right',
    },
    {
      id: 'leaderboard-ranking',
      target: '[data-tutorial="leaderboard-ranking"]',
      title: 'Top Planters 🏅',
      description: 'The top tree planters are featured here. Can you make it to the top 10?',
      tab: 'leaderboard',
      position: 'bottom',
    },
    {
      id: 'leaderboard-your-rank',
      target: '[data-tutorial="leaderboard-your-rank"]',
      title: 'Your Position 📍',
      description: 'Find your current ranking here. Plant more trees and water daily to climb up!',
      tab: 'leaderboard',
      position: 'bottom',
    },
    {
      id: 'leaderboard-filters',
      target: '[data-tutorial="leaderboard-filters"]',
      title: 'Filter Rankings 🔍',
      description: 'Filter by time period (weekly, monthly, all-time) or by specific metrics.',
      tab: 'leaderboard',
      position: 'bottom',
    },
    {
      id: 'leaderboard-complete',
      target: '[data-tutorial="tab-leaderboard"]',
      title: 'Leaderboard Tour Complete! 🌟',
      description: 'Compete with friends and the global community. Every tree counts towards your ranking!',
      tab: 'leaderboard',
      position: 'right',
    },
  ],

  // ====================
  // IMPACT TAB TUTORIAL
  // ====================
  impact: [
    {
      id: 'impact-welcome',
      target: '[data-tutorial="tab-impact"]',
      title: 'Your Environmental Impact 🌍',
      description: 'Track the real difference you\'re making for our planet! This tab shows both global and personal impact.',
      tab: 'impact',
      position: 'right',
    },
    {
      id: 'impact-global-stats',
      target: '[data-tutorial="impact-global-stats"]',
      title: 'Global Community Impact 🌎',
      description: 'See the collective impact of all LumaRoots users! Together we\'ve planted thousands of trees worldwide.',
      tab: 'impact',
      position: 'bottom',
    },
    {
      id: 'impact-carbon-calculator',
      target: '[data-tutorial="impact-carbon-calculator"]',
      title: 'Your Carbon Calculator 🌿',
      description: 'This section shows YOUR personal carbon impact. See how much CO₂ your trees absorb and what it equals in everyday terms!',
      tab: 'impact',
      position: 'bottom',
    },
    {
      id: 'impact-carbon-offsets',
      target: '[data-tutorial="impact-carbon-offsets"]',
      title: 'Carbon Offset Equivalents 📊',
      description: 'Your CO₂ absorption translated into relatable numbers: driving distance, electricity usage, smartphone charging, and more!',
      tab: 'impact',
      position: 'top',
    },
    {
      id: 'impact-co2',
      target: '[data-tutorial="impact-co2"]',
      title: 'Your Impact Stats 💨',
      description: 'Detailed breakdown of your trees planted, CO₂ offset, species diversity, and watering streak.',
      tab: 'impact',
      position: 'bottom',
    },
    {
      id: 'impact-trees',
      target: '[data-tutorial="impact-trees-count"]',
      title: 'Real Trees Planted 🌳',
      description: 'Your total contribution to reforestation. Each tree supports biodiversity and local ecosystems through Tree-Nation.',
      tab: 'impact',
      position: 'bottom',
    },
    {
      id: 'impact-achievements',
      target: '[data-tutorial="impact-achievements"]',
      title: 'Your Achievements 🏆',
      description: 'Unlock badges and achievements as you plant more trees and maintain your watering streaks!',
      tab: 'impact',
      position: 'top',
    },
    {
      id: 'impact-map',
      target: '[data-tutorial="impact-map"]',
      title: 'Your Global Reach �️',
      description: 'See where your trees are planted across the world. Your forest spans multiple countries!',
      tab: 'impact',
      position: 'top',
    },
    {
      id: 'impact-complete',
      target: '[data-tutorial="tab-impact"]',
      title: 'Impact Tour Complete! 💚',
      description: 'You\'re making a real difference! Keep planting to increase your positive impact on Earth. Check back often to see your impact grow!',
      tab: 'impact',
      position: 'right',
    },
  ],
};

// Get steps for a specific tab
export const getTabTutorialSteps = (tab: TutorialTab): TutorialStep[] => {
  return tabTutorialSteps[tab] || [];
};

// Check if a tab tutorial has been completed
export const isTabTutorialCompleted = (tab: TutorialTab): boolean => {
  if (typeof window === 'undefined') return true;
  return localStorage.getItem(getTabStorageKey(tab)) === 'true';
};

// Mark a tab tutorial as completed
export const markTabTutorialCompleted = (tab: TutorialTab): void => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(getTabStorageKey(tab), 'true');
};

// Reset a specific tab tutorial
export const resetTabTutorial = (tab: TutorialTab): void => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(getTabStorageKey(tab));
};

// Reset all tab tutorials
export const resetAllTabTutorials = (): void => {
  if (typeof window === 'undefined') return;
  allTutorialTabs.forEach(tab => {
    localStorage.removeItem(getTabStorageKey(tab));
  });
};
