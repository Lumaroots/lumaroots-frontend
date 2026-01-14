/**
 * $ROOTS Token Economics Configuration
 * GameFi Track - Hackathon Optimization
 */

import type { Address } from "viem";

// Token contract address (will be updated after deployment)
export const ROOTS_TOKEN_ADDRESS: Address = "0x0000000000000000000000000000000000000000";

// Token Economics Constants
export const TOKEN_ECONOMICS = {
  // Reward Structure
  BASE_WATER_REWARD: 10, // 10 ROOTS per water action
  MAX_DAILY_REWARDS: 1000, // 1000 ROOTS max per day
  TREE_PLANTING_MULTIPLIER: 100, // 100 ROOTS per $0.01 donated
  
  // Streak Multipliers (for sophisticated GameFi scoring)
  STREAK_MULTIPLIERS: [
    { minStreak: 7, multiplier: 1.5, label: "Week Warrior" },
    { minStreak: 14, multiplier: 1.75, label: "Fortnight Fighter" },
    { minStreak: 30, multiplier: 2.0, label: "Monthly Master" },
    { minStreak: 100, multiplier: 2.5, label: "Century Champion" },
  ],
  
  // Weather Bonuses (connect to existing weather system)
  WEATHER_MULTIPLIERS: {
    "sunny": 1.0,
    "partly_cloudy": 1.0,
    "cloudy": 1.1,
    "rainy": 1.5, // Rain bonus!
    "stormy": 2.0, // Storm bonus!
    "windy": 1.2,
    "foggy": 1.3,
    "snowy": 1.8,
  },
  
  // Staking Benefits
  STAKING: {
    BASE_APY: 5, // 5% APY for staking
    DONATION_MULTIPLIER: 1.2, // 20% more impact when staking
    MIN_STAKE_DURATION: 7 * 24 * 60 * 60, // 7 days minimum
  }
} as const;

// Marketplace Items (spend ROOTS on upgrades)
export const MARKETPLACE_ITEMS = [
  {
    id: "rare_seed_pack",
    name: "Rare Seed Pack",
    description: "Unlock exotic plant species",
    price: 500,
    emoji: "🌺",
    category: "plants",
    rarity: "rare"
  },
  {
    id: "weather_charm",
    name: "Weather Charm",
    description: "Increase weather bonus by 25%",
    price: 250,
    emoji: "🌀",
    category: "boosts",
    rarity: "uncommon"
  },
  {
    id: "growth_potion",
    name: "Growth Potion",
    description: "Skip 1 day of watering requirement",
    price: 100,
    emoji: "🧪",
    category: "consumables",
    rarity: "common"
  },
  {
    id: "golden_watering_can",
    name: "Golden Watering Can",
    description: "2x rewards for 24 hours",
    price: 1000,
    emoji: "✨",
    category: "tools",
    rarity: "legendary"
  },
  {
    id: "ecosystem_badge",
    name: "Ecosystem Protector Badge",
    description: "Exclusive decoration badge",
    price: 750,
    emoji: "🏆",
    category: "decorations",
    rarity: "epic"
  }
] as const;

// Leaderboard Categories (SocialFi engagement)
export const LEADERBOARD_CATEGORIES = [
  {
    id: "total_tokens",
    name: "Token Collectors",
    description: "Most ROOTS tokens earned",
    emoji: "💰",
    timeframe: "all_time"
  },
  {
    id: "weekly_earned",
    name: "Weekly Warriors",
    description: "Most tokens earned this week",
    emoji: "⚔️",
    timeframe: "week"
  },
  {
    id: "trees_planted",
    name: "Forest Builders",
    description: "Most real trees planted",
    emoji: "🌳",
    timeframe: "all_time"
  },
  {
    id: "longest_streak",
    name: "Streak Masters",
    description: "Longest watering streak",
    emoji: "🔥",
    timeframe: "all_time"
  },
  {
    id: "staking_amount",
    name: "Diamond Hands",
    description: "Most tokens staked",
    emoji: "💎",
    timeframe: "current"
  }
] as const;

// Achievement to Token Rewards Mapping
export const ACHIEVEMENT_TOKEN_REWARDS = {
  "first_drop": 50,
  "first_tree": 200,
  "mighty_oak": 100,
  "streak_7": 150,
  "streak_14": 300,
  "streak_30": 750,
  "water_veteran": 500,
  "forest_builder": 2000,
  "night_owl": 100,
  "early_bird": 100,
  "rain_dancer": 75,
  "weather_master": 500,
} as const;

// Social Features Configuration
export const SOCIAL_FEATURES = {
  REFERRAL: {
    REFERRER_BONUS: 100, // ROOTS for successful referral
    REFEREE_BONUS: 50, // ROOTS for being referred
    MAX_REFERRALS_PER_DAY: 5,
  },
  
  TEAM_CHALLENGES: {
    MIN_TEAM_SIZE: 3,
    MAX_TEAM_SIZE: 10,
    DAILY_CHALLENGE_REWARD: 200,
    WEEKLY_CHALLENGE_REWARD: 1000,
  },
  
  COMMUNITY_GOALS: {
    DAILY_TREE_TARGET: 100,
    WEEKLY_TREE_TARGET: 1000,
    PARTICIPATION_REWARD: 25,
    COMPLETION_BONUS: 100,
  }
} as const;

// Token Utility Functions
export function calculateWaterReward(
  waterStreak: number,
  weatherCondition: keyof typeof TOKEN_ECONOMICS.WEATHER_MULTIPLIERS
): number {
  let reward = TOKEN_ECONOMICS.BASE_WATER_REWARD;
  
  // Apply streak multiplier
  const streakMultipliers = [...TOKEN_ECONOMICS.STREAK_MULTIPLIERS].reverse();
  for (const streak of streakMultipliers) {
    if (waterStreak >= streak.minStreak) {
      reward *= streak.multiplier;
      break;
    }
  }
  
  // Apply weather multiplier
  reward *= TOKEN_ECONOMICS.WEATHER_MULTIPLIERS[weatherCondition];
  
  return Math.min(reward, TOKEN_ECONOMICS.MAX_DAILY_REWARDS);
}

export function calculateTreePlantingReward(donationUSD: number): number {
  return donationUSD * TOKEN_ECONOMICS.TREE_PLANTING_MULTIPLIER;
}

export function getStreakMultiplier(streak: number): number {
  const streakMultipliers = [...TOKEN_ECONOMICS.STREAK_MULTIPLIERS].reverse();
  for (const multiplier of streakMultipliers) {
    if (streak >= multiplier.minStreak) {
      return multiplier.multiplier;
    }
  }
  return 1.0;
}

export function getAchievementTokenReward(achievementId: string): number {
  return ACHIEVEMENT_TOKEN_REWARDS[achievementId as keyof typeof ACHIEVEMENT_TOKEN_REWARDS] || 0;
}