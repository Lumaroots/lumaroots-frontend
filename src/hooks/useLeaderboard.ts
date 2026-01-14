import { useState, useEffect, useCallback, useRef } from "react";
import {
  getLeaderboardAPI,
  getSeasonsAPI,
  type LeaderboardEntry as APILeaderboardEntry,
  type LeaderboardResponse,
  type Season,
  type SortMetric,
} from "@/lib/api";

// Re-export types
export type { Season, SortMetric };
export type LeaderboardMetric = SortMetric;

// Display entry format (matches what components expect)
export interface LeaderboardEntry {
  address: string;
  shortAddress: string;
  treesPlanted: number;
  totalCO2: number;
  waterStreak: number;
  totalWaters: number;
  points: number;
  rank?: number;
}

// Cache for leaderboard data
let cachedData: {
  entries: LeaderboardEntry[];
  season: Season | null;
  userEntry: LeaderboardEntry | null;
} | null = null;
let lastFetchTime = 0;
const CACHE_DURATION = 60 * 1000; // 1 minute cache (shorter since it's from DB now)

export function useLeaderboard(enabled: boolean = true) {
  const [entries, setEntries] = useState<LeaderboardEntry[]>(cachedData?.entries || []);
  const [season, setSeason] = useState<Season | null>(cachedData?.season || null);
  const [userEntry, setUserEntry] = useState<LeaderboardEntry | null>(cachedData?.userEntry || null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [sortBy, setSortBy] = useState<LeaderboardMetric>("points");
  const fetchingRef = useRef(false);

  // Transform API entry to display format
  const transformEntry = useCallback((entry: APILeaderboardEntry): LeaderboardEntry => ({
    address: entry.wallet_address,
    shortAddress: entry.short_address,
    treesPlanted: entry.trees_planted,
    totalCO2: Number(entry.total_co2),
    waterStreak: entry.water_streak,
    totalWaters: entry.total_waters,
    points: entry.points,
    rank: entry.rank || undefined,
  }), []);

  // Fetch leaderboard from API
  const fetchLeaderboard = useCallback(async (forceRefresh = false, wallet?: string) => {
    // Skip if already fetching
    if (fetchingRef.current) return;

    // Use cache if available and not expired
    const now = Date.now();
    if (!forceRefresh && cachedData && (now - lastFetchTime) < CACHE_DURATION) {
      setEntries(cachedData.entries);
      setSeason(cachedData.season);
      setUserEntry(cachedData.userEntry);
      return;
    }

    fetchingRef.current = true;
    setIsLoading(true);
    setError(null);

    try {

      const response = await getLeaderboardAPI(sortBy, wallet);

      if (!response.success || !response.data) {
        throw new Error(response.error || "Failed to fetch leaderboard");
      }

      const data = response.data as LeaderboardResponse;
      
      // Transform entries
      const transformedEntries = data.entries.map(transformEntry);
      const transformedUserEntry = data.user_entry ? transformEntry(data.user_entry) : null;

      // Update cache
      cachedData = {
        entries: transformedEntries,
        season: data.season,
        userEntry: transformedUserEntry,
      };
      lastFetchTime = now;

      setEntries(transformedEntries);
      setSeason(data.season);
      setUserEntry(transformedUserEntry);

    } catch (err) {
      // Error: Error:", err);
      setError(err as Error);
    } finally {
      setIsLoading(false);
      fetchingRef.current = false;
    }
  }, [sortBy, transformEntry]);

  // Sort entries based on selected metric (client-side re-sort for instant feedback)
  const sortedEntries = [...entries]
    .sort((a, b) => {
      switch (sortBy) {
        case "trees":
          return b.treesPlanted - a.treesPlanted;
        case "co2":
          return b.totalCO2 - a.totalCO2;
        case "streak":
          return b.waterStreak - a.waterStreak;
        case "points":
        default:
          return b.points - a.points;
      }
    })
    .map((entry, index) => ({
      ...entry,
      rank: index + 1,
    }));

  // Fetch when enabled
  useEffect(() => {
    if (enabled) {
      fetchLeaderboard();
    }
  }, [enabled, fetchLeaderboard]);

  return {
    entries: sortedEntries,
    season,
    userEntry,
    isLoading,
    error,
    sortBy,
    setSortBy,
    refetch: (wallet?: string) => fetchLeaderboard(true, wallet),
  };
}

// Hook to get all seasons
export function useSeasons() {
  const [seasons, setSeasons] = useState<Season[]>([]);
  const [activeSeason, setActiveSeason] = useState<Season | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchSeasons = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await getSeasonsAPI();

      if (!response.success || !response.data) {
        throw new Error(response.error || "Failed to fetch seasons");
      }

      setSeasons(response.data.seasons);
      setActiveSeason(response.data.active_season);
    } catch (err) {
      setError(err as Error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSeasons();
  }, [fetchSeasons]);

  return {
    seasons,
    activeSeason,
    isLoading,
    error,
    refetch: fetchSeasons,
  };
}
