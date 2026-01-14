/**
 * useAchievements Hook
 * Track and calculate user achievements based on their stats
 */

import { useMemo } from "react";
import { useUserForest } from "./useUserForest";
import { useWaterPlant } from "./useWaterPlant";
import { useNFTCertificates } from "./useNFTCertificates";
import {
  ACHIEVEMENTS,
  type Achievement,
  type AchievementId,
} from "@/config/achievements";

export interface UserAchievement extends Achievement {
  isUnlocked: boolean;
  progress: number; // 0-100 percentage
  currentValue: number;
}

export interface UseAchievementsResult {
  achievements: UserAchievement[];
  unlockedAchievements: UserAchievement[];
  lockedAchievements: UserAchievement[];
  totalXP: number;
  level: number;
  levelProgress: number;
  recentlyUnlocked: UserAchievement[];
  getAchievementById: (id: AchievementId) => UserAchievement | undefined;
  stats: {
    treesPlanted: number;
    virtualTrees: number;
    totalWaters: number;
    waterStreak: number;
    points: number;
    co2Offset: number;
  };
}

// XP required per level (exponential growth)
const XP_PER_LEVEL = 500;
const LEVEL_MULTIPLIER = 1.2;

const calculateLevel = (xp: number): { level: number; progress: number } => {
  let level = 1;
  let xpForNextLevel = XP_PER_LEVEL;
  let totalXPNeeded = 0;

  while (xp >= totalXPNeeded + xpForNextLevel) {
    totalXPNeeded += xpForNextLevel;
    level++;
    xpForNextLevel = Math.floor(XP_PER_LEVEL * Math.pow(LEVEL_MULTIPLIER, level - 1));
  }

  const progress = ((xp - totalXPNeeded) / xpForNextLevel) * 100;

  return { level, progress };
};

export function useAchievements(): UseAchievementsResult {
  const { forest } = useUserForest();
  const { plantData } = useWaterPlant();
  const { certificates } = useNFTCertificates();

  // Calculate user stats
  const stats = useMemo(() => {
    const treesPlanted = certificates?.length || 0;
    const virtualTrees = forest?.virtualTrees || 0;
    const totalWaters = plantData ? Number(plantData.totalWaterCount) : 0;
    const waterStreak = plantData ? Number(plantData.waterStreak) : 0;
    const points = forest?.points || 0;
    // Estimate CO2 offset (22kg per tree per year * 10 years average)
    const co2Offset = treesPlanted * 22 * 10;

    return {
      treesPlanted,
      virtualTrees,
      totalWaters,
      waterStreak,
      points,
      co2Offset,
    };
  }, [certificates, forest, plantData]);

  // Calculate achievement progress
  const achievements = useMemo((): UserAchievement[] => {
    return ACHIEVEMENTS.map((achievement) => {
      let currentValue = 0;

      switch (achievement.requirement.type) {
        case "trees":
          currentValue = stats.treesPlanted;
          break;
        case "virtualTrees":
          currentValue = stats.virtualTrees;
          break;
        case "streak":
          currentValue = stats.waterStreak;
          break;
        case "waters":
          currentValue = stats.totalWaters;
          break;
        case "points":
          currentValue = stats.points;
          break;
        case "co2":
          currentValue = stats.co2Offset;
          break;
      }

      const isUnlocked = currentValue >= achievement.requirement.value;
      const progress = Math.min(
        100,
        (currentValue / achievement.requirement.value) * 100
      );

      return {
        ...achievement,
        isUnlocked,
        progress,
        currentValue,
      };
    });
  }, [stats]);

  // Separate unlocked and locked achievements
  const unlockedAchievements = useMemo(
    () => achievements.filter((a) => a.isUnlocked),
    [achievements]
  );

  const lockedAchievements = useMemo(
    () => achievements.filter((a) => !a.isUnlocked),
    [achievements]
  );

  // Calculate total XP from unlocked achievements
  const totalXP = useMemo(
    () => unlockedAchievements.reduce((sum, a) => sum + a.xpReward, 0),
    [unlockedAchievements]
  );

  // Calculate level
  const { level, progress: levelProgress } = useMemo(
    () => calculateLevel(totalXP),
    [totalXP]
  );

  // Recently unlocked (achievements close to threshold)
  const recentlyUnlocked = useMemo(
    () =>
      unlockedAchievements
        .filter((a) => a.progress >= 100 && a.progress < 150)
        .slice(0, 3),
    [unlockedAchievements]
  );

  // Get achievement by ID
  const getAchievementById = (id: AchievementId): UserAchievement | undefined => {
    return achievements.find((a) => a.id === id);
  };

  return {
    achievements,
    unlockedAchievements,
    lockedAchievements,
    totalXP,
    level,
    levelProgress,
    recentlyUnlocked,
    getAchievementById,
    stats,
  };
}
