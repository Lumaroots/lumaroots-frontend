/**
 * Tree Growth Stage Utility
 * 
 * Calculates simulated growth stages for planted trees based on time elapsed.
 * This is a frontend simulation for UX purposes - actual tree growth varies by species and conditions.
 * 
 * Growth Timeline (simulated):
 * - Seedling: 0-30 days (just planted)
 * - Sapling: 31-180 days (~6 months)
 * - Young Tree: 181-365 days (~1 year)
 * - Mature Tree: 365+ days
 */

export type GrowthStage = 'seedling' | 'sapling' | 'young' | 'mature';

export interface GrowthStageInfo {
  /** Current growth stage identifier */
  stage: GrowthStage;
  /** Human-readable stage name */
  label: string;
  /** Progress percentage (0-100) */
  progress: number;
  /** Days since planted */
  daysSincePlanted: number;
  /** Estimated days until next stage (null if mature) */
  daysUntilNextStage: number | null;
  /** Description of current stage */
  description: string;
  /** CSS color class for theming */
  colorClass: string;
}

/** Growth stage thresholds in days */
const GROWTH_THRESHOLDS = {
  SEEDLING_MAX: 30,      // 0-30 days
  SAPLING_MAX: 180,      // 31-180 days
  YOUNG_MAX: 365,        // 181-365 days
  // 365+ days = mature
} as const;

/** Stage configuration with metadata */
const STAGE_CONFIG: Record<GrowthStage, Omit<GrowthStageInfo, 'daysSincePlanted' | 'daysUntilNextStage' | 'progress'>> = {
  seedling: {
    stage: 'seedling',
    label: 'Seedling',
    description: 'Just planted! Your tree is taking root and beginning its journey.',
    colorClass: 'text-lime-600 dark:text-lime-400',
  },
  sapling: {
    stage: 'sapling',
    label: 'Sapling',
    description: 'Growing strong! Your tree is developing its first branches.',
    colorClass: 'text-green-600 dark:text-green-400',
  },
  young: {
    stage: 'young',
    label: 'Young Tree',
    description: 'Thriving! Your tree is establishing itself in the ecosystem.',
    colorClass: 'text-emerald-600 dark:text-emerald-400',
  },
  mature: {
    stage: 'mature',
    label: 'Mature Tree',
    description: 'Fully grown! Your tree is now actively absorbing CO₂ and supporting wildlife.',
    colorClass: 'text-teal-600 dark:text-teal-400',
  },
};

/**
 * Calculate days between two dates
 */
function daysBetween(startDate: Date, endDate: Date): number {
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.floor((endDate.getTime() - startDate.getTime()) / msPerDay);
}

/**
 * Calculate growth progress percentage within current stage
 */
function calculateProgress(daysSincePlanted: number): number {
  const { SEEDLING_MAX, SAPLING_MAX, YOUNG_MAX } = GROWTH_THRESHOLDS;
  
  if (daysSincePlanted <= SEEDLING_MAX) {
    // Seedling: 0-25% progress
    return Math.round((daysSincePlanted / SEEDLING_MAX) * 25);
  } else if (daysSincePlanted <= SAPLING_MAX) {
    // Sapling: 25-50% progress
    const daysInStage = daysSincePlanted - SEEDLING_MAX;
    const stageLength = SAPLING_MAX - SEEDLING_MAX;
    return 25 + Math.round((daysInStage / stageLength) * 25);
  } else if (daysSincePlanted <= YOUNG_MAX) {
    // Young: 50-75% progress
    const daysInStage = daysSincePlanted - SAPLING_MAX;
    const stageLength = YOUNG_MAX - SAPLING_MAX;
    return 50 + Math.round((daysInStage / stageLength) * 25);
  } else {
    // Mature: 75-100% progress (caps at 100%)
    const daysInStage = daysSincePlanted - YOUNG_MAX;
    const estimatedMatureLength = 365; // Another year to "fully mature"
    const additionalProgress = Math.min(25, Math.round((daysInStage / estimatedMatureLength) * 25));
    return 75 + additionalProgress;
  }
}

/**
 * Determine growth stage from days since planted
 */
function determineStage(daysSincePlanted: number): GrowthStage {
  const { SEEDLING_MAX, SAPLING_MAX, YOUNG_MAX } = GROWTH_THRESHOLDS;
  
  if (daysSincePlanted <= SEEDLING_MAX) return 'seedling';
  if (daysSincePlanted <= SAPLING_MAX) return 'sapling';
  if (daysSincePlanted <= YOUNG_MAX) return 'young';
  return 'mature';
}

/**
 * Calculate days until next growth stage
 */
function calculateDaysUntilNextStage(daysSincePlanted: number): number | null {
  const { SEEDLING_MAX, SAPLING_MAX, YOUNG_MAX } = GROWTH_THRESHOLDS;
  
  if (daysSincePlanted <= SEEDLING_MAX) {
    return SEEDLING_MAX - daysSincePlanted + 1;
  } else if (daysSincePlanted <= SAPLING_MAX) {
    return SAPLING_MAX - daysSincePlanted + 1;
  } else if (daysSincePlanted <= YOUNG_MAX) {
    return YOUNG_MAX - daysSincePlanted + 1;
  }
  return null; // Already mature
}

/**
 * Get complete growth stage information for a planted tree
 * 
 * @param plantedAt - ISO date string or Date object of when tree was planted
 * @param referenceDate - Optional reference date (defaults to now, useful for testing)
 * @returns Complete growth stage information
 * 
 * @example
 * ```ts
 * const info = getGrowthStageInfo('2025-06-01');
 * console.log(info.label); // "Young Tree"
 * console.log(info.progress); // 65
 * ```
 */
export function getGrowthStageInfo(
  plantedAt: string | Date,
  referenceDate: Date = new Date()
): GrowthStageInfo {
  const plantedDate = typeof plantedAt === 'string' ? new Date(plantedAt) : plantedAt;
  
  // Handle invalid dates - return seedling as fallback
  if (isNaN(plantedDate.getTime())) {
    return {
      ...STAGE_CONFIG.seedling,
      daysSincePlanted: 0,
      daysUntilNextStage: GROWTH_THRESHOLDS.SEEDLING_MAX,
      progress: 0,
    };
  }
  
  const daysSincePlanted = Math.max(0, daysBetween(plantedDate, referenceDate));
  const stage = determineStage(daysSincePlanted);
  const progress = calculateProgress(daysSincePlanted);
  const daysUntilNextStage = calculateDaysUntilNextStage(daysSincePlanted);
  
  return {
    ...STAGE_CONFIG[stage],
    daysSincePlanted,
    daysUntilNextStage,
    progress,
  };
}

/**
 * Format days since planted as human-readable string
 * 
 * @example
 * formatDaysSincePlanted(45) // "1 month ago"
 * formatDaysSincePlanted(400) // "1 year ago"
 */
export function formatDaysSincePlanted(days: number): string {
  if (days === 0) return 'Today';
  if (days === 1) return '1 day ago';
  if (days < 7) return `${days} days ago`;
  if (days < 14) return '1 week ago';
  if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
  if (days < 60) return '1 month ago';
  if (days < 365) return `${Math.floor(days / 30)} months ago`;
  if (days < 730) return '1 year ago';
  return `${Math.floor(days / 365)} years ago`;
}

/**
 * Get all growth stages with their thresholds (useful for displaying growth timeline)
 */
export function getAllGrowthStages(): Array<{
  stage: GrowthStage;
  label: string;
  minDays: number;
  maxDays: number | null;
}> {
  const { SEEDLING_MAX, SAPLING_MAX, YOUNG_MAX } = GROWTH_THRESHOLDS;
  
  return [
    { stage: 'seedling', label: 'Seedling', minDays: 0, maxDays: SEEDLING_MAX },
    { stage: 'sapling', label: 'Sapling', minDays: SEEDLING_MAX + 1, maxDays: SAPLING_MAX },
    { stage: 'young', label: 'Young Tree', minDays: SAPLING_MAX + 1, maxDays: YOUNG_MAX },
    { stage: 'mature', label: 'Mature Tree', minDays: YOUNG_MAX + 1, maxDays: null },
  ];
}
