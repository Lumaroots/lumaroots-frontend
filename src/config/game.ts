import type { PlantStage } from "@/types";

/**
 * Plant evolution stages based on water streak
 */
export const PLANT_STAGES: PlantStage[] = [
  { emoji: "🌰", name: "Seed", minStreak: 0, color: "amber", size: "text-5xl" },
  { emoji: "🌱", name: "Baby Sprout", minStreak: 1, color: "lime", size: "text-6xl" },
  { emoji: "🌿", name: "Sprouting", minStreak: 2, color: "green", size: "text-6xl" },
  { emoji: "☘️", name: "Healthy Plant", minStreak: 3, color: "emerald", size: "text-7xl" },
  { emoji: "🌲", name: "Growing Tree", minStreak: 4, color: "teal", size: "text-7xl" },
  { emoji: "🌳", name: "Mighty Oak", minStreak: 5, color: "green", size: "text-8xl" },
];

/**
 * Get plant stage based on streak count
 */
export function getPlantStage(streak: number): PlantStage {
  if (streak >= 5) return PLANT_STAGES[5];
  if (streak >= 4) return PLANT_STAGES[4];
  if (streak >= 3) return PLANT_STAGES[3];
  if (streak >= 2) return PLANT_STAGES[2];
  if (streak >= 1) return PLANT_STAGES[1];
  return PLANT_STAGES[0];
}

/**
 * Required streak to unlock minting
 */
export const REQUIRED_STREAK = 5;
