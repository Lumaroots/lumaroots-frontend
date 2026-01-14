import type { SignedData } from '@/hooks/useWalletSignature';

// Get backend URL from environment
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8200';

/**
 * API response types
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface TreePlantingResult {
  certificate_url: string;
  tree_id: string;
  project_name: string;
  species_name: string;
}

/**
 * Plant tree request payload
 */
export interface PlantTreeRequest extends SignedData {
  collection_id: number;
  trees: number;
  project_id?: number;
  species_id?: number;
  transactionHash?: string;
}

/**
 * Call backend API to plant tree
 * @param request - Plant tree request with signature
 * @returns API response with planting result
 */
export async function plantTreeAPI(
  request: PlantTreeRequest
): Promise<ApiResponse<TreePlantingResult>> {
  try {
    
    const response = await fetch(`${BACKEND_URL}/api/tree-nation/plant-and-offer/plant-anonymous`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('❌ Backend API error:', data);
      return {
        success: false,
        error: data.error || `HTTP ${response.status}: ${response.statusText}`,
      };
    }

    return data;
  } catch (error) {
    console.error('❌ Backend API request failed:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Network error',
    };
  }
}

/**
 * Get all active projects from Tree-Nation
 */
export interface Project {
  id: number;
  name: string;
  slug: string;
  description: string;
  location: string; // Country code (e.g., "KE", "NI")
  image: string;
  status: string;
  lat: number;
  long: number;
  species_price_from: number;
  url: string;
}

export async function getProjects(): Promise<ApiResponse<Project[]>> {
  try {
    const response = await fetch(`${BACKEND_URL}/api/tree-nation/projects`);
    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: data.error || `HTTP ${response.status}`,
      };
    }

    // Backend returns: { success: true, data: { projects: [...], total: 22 } }
    if (data.success && data.data && data.data.projects) {
      return {
        success: true,
        data: data.data.projects,
      };
    }

    return data;
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Network error',
    };
  }
}

/**
 * Get available tree species for a project
 */
export interface TreeSpecies {
  id: number;
  name: string;
  life_time_CO2: number;
  price: number;
  project_id: number;
  stock: number;
}

/**
 * Get tree species for a specific project
 * @param projectId - The Tree-Nation project ID
 */
export async function getTreeSpecies(projectId: number): Promise<ApiResponse<TreeSpecies[]>> {
  try {
    const response = await fetch(`${BACKEND_URL}/api/tree-nation/species/project/${projectId}`);
    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: data.error || `HTTP ${response.status}`,
      };
    }

    // Backend returns: { success: true, data: { species: [...], total, available_count } }
    if (data.success && data.data && data.data.species) {
      // Filter out species with no stock
      const availableSpecies = data.data.species.filter((s: TreeSpecies) => s.stock > 0);
      return {
        success: true,
        data: availableSpecies,
      };
    }

    return data;
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Network error',
    };
  }
}

/**
 * Health check endpoint
 */
export async function checkBackendHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${BACKEND_URL}/health`, {
      method: 'GET',
    });
    return response.ok;
  } catch {
    return false;
  }
}

/**
 * Get backend URL (for debugging)
 */
export function getBackendURL(): string {
  return BACKEND_URL;
}

// ===========================================
// LEADERBOARD API
// ===========================================

export interface Season {
  id: number;
  name: string;
  description: string | null;
  start_date: string;
  end_date: string | null;
  is_active: boolean;
}

export interface LeaderboardEntry {
  wallet_address: string;
  short_address: string;
  trees_planted: number;
  total_co2: number;
  water_streak: number;
  total_waters: number;
  points: number;
  rank: number | null;
}

export interface LeaderboardResponse {
  entries: LeaderboardEntry[];
  season: Season;
  total_participants: number;
  user_entry?: LeaderboardEntry;
}

export interface UserStats {
  wallet_address: string;
  lifetime_trees: number;
  lifetime_co2: number;
  lifetime_waters: number;
  best_streak: number;
  current_streak: number;
  last_water_date: string | null;
  seasons_participated: number;
  best_season_rank: number | null;
  total_points: number;
}

export type SortMetric = 'points' | 'trees' | 'co2' | 'streak';

/**
 * Get leaderboard data
 */
export async function getLeaderboardAPI(
  sortBy: SortMetric = 'points',
  wallet?: string,
  seasonId?: number,
  limit: number = 100
): Promise<ApiResponse<LeaderboardResponse>> {
  try {
    const params = new URLSearchParams({
      sort_by: sortBy,
      limit: limit.toString(),
    });
    
    if (wallet) params.append('wallet', wallet);
    if (seasonId) params.append('season_id', seasonId.toString());

    const response = await fetch(`${BACKEND_URL}/api/leaderboard?${params}`, {
      method: 'GET',
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Failed to fetch leaderboard:', error);
    return {
      success: false,
      error: 'Failed to fetch leaderboard',
    };
  }
}

/**
 * Get all seasons
 */
export async function getSeasonsAPI(): Promise<ApiResponse<{ seasons: Season[]; active_season: Season | null }>> {
  try {
    const response = await fetch(`${BACKEND_URL}/api/leaderboard/seasons`, {
      method: 'GET',
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Failed to fetch seasons:', error);
    return {
      success: false,
      error: 'Failed to fetch seasons',
    };
  }
}

/**
 * Get user's all-time stats
 */
export async function getUserStatsAPI(wallet: string): Promise<ApiResponse<UserStats>> {
  try {
    const response = await fetch(`${BACKEND_URL}/api/leaderboard/user/${wallet}`, {
      method: 'GET',
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Failed to fetch user stats:', error);
    return {
      success: false,
      error: 'Failed to fetch user stats',
    };
  }
}

/**
 * Global stats response type
 */
export interface GlobalStats {
  total_trees: number;
  total_users: number;
  total_co2_kg: number;
  total_waters: number;
  total_points: number;
  top_country?: string;
}

/**
 * Get global platform statistics
 */
export async function getGlobalStatsAPI(): Promise<ApiResponse<GlobalStats>> {
  try {
    const response = await fetch(`${BACKEND_URL}/api/leaderboard/global-stats`, {
      method: 'GET',
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Failed to fetch global stats:', error);
    return {
      success: false,
      error: 'Failed to fetch global stats',
    };
  }
}

// ============================================
// FAUCET API - Gas Sponsorship
// ============================================

export interface FaucetClaimStatus {
  claimed: boolean;
  claimedAt?: string;
  txHash?: string;
  amount?: string;
  claimAmount: string;
}

export interface FaucetClaimResult {
  txHash: string;
  amount: string;
  message: string;
}

/**
 * Check if wallet has already claimed gas
 */
export async function getFaucetStatusAPI(walletAddress: string): Promise<ApiResponse<FaucetClaimStatus>> {
  try {
    const response = await fetch(`${BACKEND_URL}/api/faucet/status/${walletAddress}`, {
      method: 'GET',
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Failed to fetch faucet status:', error);
    return {
      success: false,
      error: 'Failed to check claim status',
    };
  }
}

/**
 * Claim free gas from faucet
 */
export async function claimFaucetAPI(
  signedData: SignedData
): Promise<ApiResponse<FaucetClaimResult>> {
  try {
    const response = await fetch(`${BACKEND_URL}/api/faucet/claim`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(signedData),
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Failed to claim faucet:', error);
    return {
      success: false,
      error: 'Failed to claim gas',
    };
  }
}

// ============================================
// USER PREFERENCES API
// ============================================

export interface OnboardingStatus {
  walletAddress: string;
  onboardingCompleted: boolean;
  completedAt: string | null;
}

/**
 * Get onboarding status from backend
 */
export async function getOnboardingStatusAPI(walletAddress: string): Promise<ApiResponse<OnboardingStatus>> {
  try {
    const response = await fetch(`${BACKEND_URL}/api/preferences/${walletAddress}/onboarding`, {
      method: 'GET',
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Failed to fetch onboarding status:', error);
    return {
      success: false,
      error: 'Failed to check onboarding status',
    };
  }
}

/**
 * Mark onboarding as completed on backend
 */
export async function completeOnboardingAPI(walletAddress: string): Promise<ApiResponse<OnboardingStatus>> {
  try {
    const response = await fetch(`${BACKEND_URL}/api/preferences/${walletAddress}/onboarding/complete`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Failed to complete onboarding:', error);
    return {
      success: false,
      error: 'Failed to save onboarding status',
    };
  }
}
