/**
 * Achievement System Configuration
 * Defines all achievements users can earn in LumaRoots
 */

export type AchievementId =
  | "first_tree"
  | "forest_seedling"
  | "forest_guardian"
  | "forest_keeper"
  | "reforestation_hero"
  | "streak_3"
  | "streak_7"
  | "streak_14"
  | "streak_30"
  | "water_master"
  | "points_collector"
  | "points_hoarder"
  | "first_virtual_tree"
  | "virtual_forest"
  | "co2_warrior"
  | "co2_champion";

export interface Achievement {
  id: AchievementId;
  name: string;
  description: string;
  icon: string;
  rarity: "common" | "uncommon" | "rare" | "epic" | "legendary";
  category: "trees" | "streak" | "watering" | "points" | "impact";
  requirement: {
    type: "trees" | "streak" | "waters" | "points" | "virtualTrees" | "co2";
    value: number;
  };
  xpReward: number;
}

export const ACHIEVEMENTS: Achievement[] = [
  // Tree Planting Achievements
  {
    id: "first_tree",
    name: "First Tree Planted",
    description: "Plant your first real tree and make a difference!",
    icon: "🌱",
    rarity: "common",
    category: "trees",
    requirement: { type: "trees", value: 1 },
    xpReward: 100,
  },
  {
    id: "forest_seedling",
    name: "Forest Seedling",
    description: "Plant 5 trees - your forest is growing!",
    icon: "🌿",
    rarity: "uncommon",
    category: "trees",
    requirement: { type: "trees", value: 5 },
    xpReward: 250,
  },
  {
    id: "forest_guardian",
    name: "Forest Guardian",
    description: "Plant 10 trees - you're a true guardian of nature!",
    icon: "🌳",
    rarity: "rare",
    category: "trees",
    requirement: { type: "trees", value: 10 },
    xpReward: 500,
  },
  {
    id: "forest_keeper",
    name: "Forest Keeper",
    description: "Plant 25 trees - your dedication is inspiring!",
    icon: "🏕️",
    rarity: "epic",
    category: "trees",
    requirement: { type: "trees", value: 25 },
    xpReward: 1000,
  },
  {
    id: "reforestation_hero",
    name: "Reforestation Hero",
    description: "Plant 50 trees - you're a hero of reforestation!",
    icon: "🦸",
    rarity: "legendary",
    category: "trees",
    requirement: { type: "trees", value: 50 },
    xpReward: 2500,
  },

  // Streak Achievements
  {
    id: "streak_3",
    name: "Consistent Gardener",
    description: "Maintain a 3-day watering streak",
    icon: "💧",
    rarity: "common",
    category: "streak",
    requirement: { type: "streak", value: 3 },
    xpReward: 50,
  },
  {
    id: "streak_7",
    name: "Weekly Warrior",
    description: "Maintain a 7-day watering streak",
    icon: "🌊",
    rarity: "uncommon",
    category: "streak",
    requirement: { type: "streak", value: 7 },
    xpReward: 150,
  },
  {
    id: "streak_14",
    name: "Fortnight Farmer",
    description: "Maintain a 14-day watering streak",
    icon: "🏆",
    rarity: "rare",
    category: "streak",
    requirement: { type: "streak", value: 14 },
    xpReward: 350,
  },
  {
    id: "streak_30",
    name: "Monthly Master",
    description: "Maintain a 30-day watering streak - incredible dedication!",
    icon: "👑",
    rarity: "epic",
    category: "streak",
    requirement: { type: "streak", value: 30 },
    xpReward: 1000,
  },

  // Watering Achievements
  {
    id: "water_master",
    name: "Water Master",
    description: "Water your plants 100 times total",
    icon: "🚿",
    rarity: "rare",
    category: "watering",
    requirement: { type: "waters", value: 100 },
    xpReward: 500,
  },

  // Points Achievements
  {
    id: "points_collector",
    name: "Points Collector",
    description: "Earn 1,000 total points",
    icon: "⭐",
    rarity: "common",
    category: "points",
    requirement: { type: "points", value: 1000 },
    xpReward: 100,
  },
  {
    id: "points_hoarder",
    name: "Points Hoarder",
    description: "Earn 10,000 total points",
    icon: "💫",
    rarity: "rare",
    category: "points",
    requirement: { type: "points", value: 10000 },
    xpReward: 500,
  },

  // Virtual Tree Achievements
  {
    id: "first_virtual_tree",
    name: "Virtual Gardener",
    description: "Redeem your first virtual tree from the shop",
    icon: "🪴",
    rarity: "common",
    category: "trees",
    requirement: { type: "virtualTrees", value: 1 },
    xpReward: 50,
  },
  {
    id: "virtual_forest",
    name: "Virtual Forest",
    description: "Own 10 virtual trees",
    icon: "🌲",
    rarity: "uncommon",
    category: "trees",
    requirement: { type: "virtualTrees", value: 10 },
    xpReward: 200,
  },

  // CO2 Impact Achievements
  {
    id: "co2_warrior",
    name: "CO2 Warrior",
    description: "Offset 100 kg of CO2 through tree planting",
    icon: "🌍",
    rarity: "uncommon",
    category: "impact",
    requirement: { type: "co2", value: 100 },
    xpReward: 200,
  },
  {
    id: "co2_champion",
    name: "CO2 Champion",
    description: "Offset 500 kg of CO2 - you're fighting climate change!",
    icon: "🌏",
    rarity: "epic",
    category: "impact",
    requirement: { type: "co2", value: 500 },
    xpReward: 750,
  },
];

// Get achievement by ID
export const getAchievement = (id: AchievementId): Achievement | undefined => {
  return ACHIEVEMENTS.find((a) => a.id === id);
};

// Get achievements by category
export const getAchievementsByCategory = (
  category: Achievement["category"]
): Achievement[] => {
  return ACHIEVEMENTS.filter((a) => a.category === category);
};

// Get achievements by rarity
export const getAchievementsByRarity = (
  rarity: Achievement["rarity"]
): Achievement[] => {
  return ACHIEVEMENTS.filter((a) => a.rarity === rarity);
};

// Rarity colors for display
export const RARITY_COLORS = {
  common: {
    bg: "bg-gray-100 dark:bg-gray-700",
    border: "border-gray-300 dark:border-gray-600",
    text: "text-gray-700 dark:text-gray-300",
    badge: "bg-gray-500",
  },
  uncommon: {
    bg: "bg-green-50 dark:bg-green-900/20",
    border: "border-green-300 dark:border-green-700",
    text: "text-green-700 dark:text-green-400",
    badge: "bg-green-500",
  },
  rare: {
    bg: "bg-blue-50 dark:bg-blue-900/20",
    border: "border-blue-300 dark:border-blue-700",
    text: "text-blue-700 dark:text-blue-400",
    badge: "bg-blue-500",
  },
  epic: {
    bg: "bg-purple-50 dark:bg-purple-900/20",
    border: "border-purple-300 dark:border-purple-700",
    text: "text-purple-700 dark:text-purple-400",
    badge: "bg-purple-500",
  },
  legendary: {
    bg: "bg-amber-50 dark:bg-amber-900/20",
    border: "border-amber-300 dark:border-amber-700",
    text: "text-amber-700 dark:text-amber-400",
    badge: "bg-gradient-to-r from-amber-500 to-orange-500",
  },
};
