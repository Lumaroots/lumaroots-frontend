/**
 * useUserCarbonStats Hook
 * Fetches user's personal carbon impact statistics
 */

import { useState, useEffect, useCallback, useRef } from 'react';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8200';

// Carbon offset equivalents for display
export interface CarbonOffsets {
  flights: number;
  drivingKm: number;
  electricityMonths: number;
  smartphoneYears: number;
  beefMeals: number;
  netflixHours: number;
}

// User carbon stats from API
export interface UserCarbonStats {
  walletAddress: string;
  totalTrees: number;
  realTrees: number;
  virtualTrees: number;
  totalCO2: number;
  totalWaterings: number;
  currentStreak: number;
  bestStreak: number;
  points: number;
  offsets: CarbonOffsets;
}

// Default stats for demo/fallback
const DEFAULT_STATS: UserCarbonStats = {
  walletAddress: '',
  totalTrees: 0,
  realTrees: 0,
  virtualTrees: 0,
  totalCO2: 0,
  totalWaterings: 0,
  currentStreak: 0,
  bestStreak: 0,
  points: 0,
  offsets: {
    flights: 0,
    drivingKm: 0,
    electricityMonths: 0,
    smartphoneYears: 0,
    beefMeals: 0,
    netflixHours: 0,
  },
};

// Cache per wallet
const statsCache: Map<string, { data: UserCarbonStats; timestamp: number }> = new Map();
const CACHE_DURATION = 60 * 1000; // 1 minute cache

export interface UseUserCarbonStatsResult {
  stats: UserCarbonStats;
  isLoading: boolean;
  error: Error | null;
  refetch: () => void;
}

/**
 * Fetch user carbon stats from backend
 */
async function fetchUserCarbonStats(walletAddress: string): Promise<UserCarbonStats> {
  const response = await fetch(`${BACKEND_URL}/api/stats/user/${walletAddress}`);
  
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: Failed to fetch user stats`);
  }
  
  const data = await response.json();
  
  if (!data.success) {
    throw new Error(data.error || 'Failed to fetch user stats');
  }
  
  return data.data;
}

export function useUserCarbonStats(walletAddress: string | undefined): UseUserCarbonStatsResult {
  const [stats, setStats] = useState<UserCarbonStats>(DEFAULT_STATS);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const fetchingRef = useRef(false);

  const fetchStats = useCallback(async (forceRefresh = false) => {
    // No wallet = no stats
    if (!walletAddress) {
      setStats(DEFAULT_STATS);
      return;
    }

    // Prevent duplicate fetches
    if (fetchingRef.current) return;

    // Use cache if valid
    const now = Date.now();
    const cached = statsCache.get(walletAddress);
    if (!forceRefresh && cached && now - cached.timestamp < CACHE_DURATION) {
      setStats(cached.data);
      return;
    }

    fetchingRef.current = true;
    setIsLoading(true);
    setError(null);

    try {
      const data = await fetchUserCarbonStats(walletAddress);
      
      // Update cache
      statsCache.set(walletAddress, { data, timestamp: now });
      setStats(data);
    } catch (err) {
      // Use default stats on error
      setStats(DEFAULT_STATS);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      console.error('Failed to fetch user carbon stats:', err);
    } finally {
      setIsLoading(false);
      fetchingRef.current = false;
    }
  }, [walletAddress]);

  // Initial fetch when wallet changes
  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const refetch = useCallback(() => {
    fetchStats(true);
  }, [fetchStats]);

  return {
    stats,
    isLoading,
    error,
    refetch,
  };
}

/**
 * Format CO2 amount for display
 */
export function formatCO2(kgCO2: number): string {
  if (kgCO2 >= 1000) {
    return `${(kgCO2 / 1000).toFixed(2)} tonnes`;
  }
  return `${kgCO2.toFixed(1)} kg`;
}

/**
 * Get carbon offset description for UI
 */
export function getCarbonOffsetDescription(offsets: CarbonOffsets): string[] {
  const descriptions: string[] = [];
  
  if (offsets.flights >= 0.1) {
    const flightText = offsets.flights >= 1 
      ? `${Math.round(offsets.flights)} round-trip flights (NYC-LA)` 
      : `${Math.round(offsets.flights * 100)}% of a flight (NYC-LA)`;
    descriptions.push(flightText);
  }
  
  if (offsets.drivingKm >= 100) {
    descriptions.push(`${Math.round(offsets.drivingKm).toLocaleString()} km of driving`);
  }
  
  if (offsets.electricityMonths >= 1) {
    descriptions.push(`${Math.round(offsets.electricityMonths)} months of home electricity`);
  }
  
  if (offsets.smartphoneYears >= 1) {
    descriptions.push(`${Math.round(offsets.smartphoneYears)} years of smartphone charging`);
  }
  
  return descriptions;
}
