/**
 * useGlobalStats Hook
 * Fetches and caches global platform statistics
 */

import { useState, useEffect, useCallback, useRef } from "react";
import { getGlobalStatsAPI, type GlobalStats } from "@/lib/api";

// Cache for global stats
let cachedStats: GlobalStats | null = null;
let lastFetchTime = 0;
const CACHE_DURATION = 60 * 1000; // 1 minute cache

// Default stats for demo/fallback
const DEFAULT_STATS: GlobalStats = {
  total_trees: 1247,
  total_users: 156,
  total_co2_kg: 27434,
  total_waters: 8932,
  total_points: 156780,
};

export interface UseGlobalStatsResult {
  stats: GlobalStats;
  isLoading: boolean;
  error: Error | null;
  refetch: () => void;
}

export function useGlobalStats(): UseGlobalStatsResult {
  const [stats, setStats] = useState<GlobalStats>(cachedStats || DEFAULT_STATS);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const fetchingRef = useRef(false);

  const fetchStats = useCallback(async (forceRefresh = false) => {
    // Prevent duplicate fetches
    if (fetchingRef.current) return;

    // Use cache if valid
    const now = Date.now();
    if (!forceRefresh && cachedStats && now - lastFetchTime < CACHE_DURATION) {
      setStats(cachedStats);
      return;
    }

    fetchingRef.current = true;
    setIsLoading(true);
    setError(null);

    try {
      const response = await getGlobalStatsAPI();

      if (response.success && response.data) {
        cachedStats = response.data;
        lastFetchTime = now;
        setStats(response.data);
      } else {
        // Use default stats on error
        setStats(DEFAULT_STATS);
        setError(new Error(response.error || "Failed to fetch global stats"));
      }
    } catch (err) {
      setStats(DEFAULT_STATS);
      setError(err instanceof Error ? err : new Error("Unknown error"));
    } finally {
      setIsLoading(false);
      fetchingRef.current = false;
    }
  }, []);

  // Initial fetch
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
