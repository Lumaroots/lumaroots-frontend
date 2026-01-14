export interface TutorialStep {
  id: string;
  target: string; // CSS selector or data-tutorial attribute
  title: string;
  description: string;
  tab?: string; // Which tab this step belongs to
  position?: 'top' | 'bottom' | 'left' | 'right';
  highlightPadding?: number;
}

export const TUTORIAL_STORAGE_KEY = 'lumaroots_tutorial_completed';

// Define all tutorial steps
export const tutorialSteps: TutorialStep[] = [
  // Welcome
  {
    id: 'welcome',
    target: '[data-tutorial="app-logo"]',
    title: 'Welcome to LumaRoots! 🌱',
    description: 'Let us show you around! LumaRoots lets you plant real trees and grow a virtual garden while earning rewards.',
    position: 'bottom',
  },
  // Navigation
  {
    id: 'navigation',
    target: '[data-tutorial="main-navigation"]',
    title: 'Navigation Tabs 📑',
    description: 'Use these tabs to navigate between different sections of the app. Let\'s explore each one!',
    position: 'right',
  },
  // Garden Tab
  {
    id: 'garden-tab',
    target: '[data-tutorial="tab-garden"]',
    title: 'Your Garden 🏡',
    description: 'This is your virtual garden! Here you can see your planted trees, water them daily, and earn points.',
    tab: 'garden',
    position: 'right',
  },
  {
    id: 'garden-stats',
    target: '[data-tutorial="garden-stats"]',
    title: 'Your Stats 📊',
    description: 'Track your progress here - points earned, virtual trees, real trees, level, and water streak!',
    tab: 'garden',
    position: 'bottom',
  },
  {
    id: 'garden-trees',
    target: '[data-tutorial="garden-trees"]',
    title: 'Your Trees Collection 🌳',
    description: 'Your virtual and real trees appear here. Water them daily to earn points and grow them!',
    tab: 'garden',
    position: 'top',
  },
  // 3D Forest Tab
  {
    id: 'forest3d-tab',
    target: '[data-tutorial="tab-forest3d"]',
    title: '3D Forest Experience 🌲',
    description: 'Explore your forest in stunning 3D! See all your trees in an immersive environment.',
    tab: 'forest3d',
    position: 'right',
  },
  // Donate Tab
  {
    id: 'donate-tab',
    target: '[data-tutorial="tab-donate"]',
    title: 'Plant Real Trees 💚',
    description: 'Plant real trees! We partner with Tree-Nation to plant trees in reforestation projects worldwide.',
    tab: 'donate',
    position: 'right',
  },
  {
    id: 'donate-projects',
    target: '[data-tutorial="donate-projects"]',
    title: 'Choose a Project 📍',
    description: 'Select from various reforestation projects around the world. Each project has different tree species and impact.',
    tab: 'donate',
    position: 'bottom',
  },
  // Certificates Tab
  {
    id: 'certificates-tab',
    target: '[data-tutorial="tab-certificates"]',
    title: 'NFT Certificates 🏆',
    description: 'View your NFT tree certificates here! Each planted tree gives you a unique NFT as proof of ownership.',
    tab: 'certificates',
    position: 'right',
  },
  // Leaderboard Tab
  {
    id: 'leaderboard-tab',
    target: '[data-tutorial="tab-leaderboard"]',
    title: 'Global Ranking 👑',
    description: 'See how you rank against other tree planters! Climb the leaderboard by planting more trees.',
    tab: 'leaderboard',
    position: 'right',
  },
  // Impact Tab
  {
    id: 'impact-tab',
    target: '[data-tutorial="tab-impact"]',
    title: 'Your Impact 🌍',
    description: 'Track your environmental impact - total CO₂ offset, trees planted, and contribution to reforestation.',
    tab: 'impact',
    position: 'right',
  },
  // Header Actions
  {
    id: 'theme-toggle',
    target: '[data-tutorial="theme-toggle"]',
    title: 'Dark/Light Mode 🌓',
    description: 'Toggle between dark and light mode based on your preference.',
    position: 'bottom',
  },
  {
    id: 'wallet-connect',
    target: '[data-tutorial="wallet-connect"]',
    title: 'Connect Your Wallet 👛',
    description: 'Connect your crypto wallet to start planting trees and earning rewards on the Mantle network!',
    position: 'bottom',
  },
  // Tutorial button
  {
    id: 'tutorial-button',
    target: '[data-tutorial="tutorial-button"]',
    title: 'Need Help? 💡',
    description: 'You can restart this tutorial anytime by clicking this button. Happy planting! 🌱',
    position: 'bottom',
  },
];
