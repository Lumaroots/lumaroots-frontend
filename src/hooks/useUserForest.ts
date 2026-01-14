import { useReadContract } from "wagmi";
import { useCallback, useMemo } from "react";
import { useWallets, usePrivy } from "@privy-io/react-auth";
import { LUMAROOTS_ADDRESS, LUMAROOTS_ABI, DEMO_MODE } from "../config/contract";
import { mantleSepolia } from "../config/wagmi/config";

export interface UserForest {
  virtualTrees: number;
  premiumTrees: number; // Premium virtual trees (MNT purchases)
  realTrees: number;
  totalTrees: number;
  points: number;
  hasFreeTree: boolean;
}

export interface PointsSettings {
  pointsPerWater: number;
  streakBonusPoints: number;
  maxStreakBonus: number;
  pointsPerVirtualTree: number;
}

export interface WaterPointsPreview {
  basePoints: number;
  streakBonus: number;
  totalPoints: number;
}

export interface UseUserForestResult {
  // Forest data
  forest: UserForest | null;
  pointsSettings: PointsSettings | null;
  waterPointsPreview: WaterPointsPreview | null;
  
  // States
  isLoading: boolean;
  
  // Actions
  refetch: () => void;
}

export function useUserForest(): UseUserForestResult {
  // Use Privy wallets for proper wallet sync
  const { wallets, ready } = useWallets();
  const { authenticated } = usePrivy();
  
  // Get address from Privy wallets
  const address = (authenticated && ready && wallets.length > 0) 
    ? wallets[0]?.address as `0x${string}` | undefined 
    : undefined;
  const isConnected = authenticated && ready && wallets.length > 0 && !!address;

  // Read user's forest data
  const { 
    data: forestDataRaw, 
    refetch: refetchForest,
    isLoading: isLoadingForest,
  } = useReadContract({
    address: LUMAROOTS_ADDRESS,
    abi: LUMAROOTS_ABI,
    functionName: "getUserForest",
    args: address ? [address] : undefined,
    chainId: mantleSepolia.id,
    query: {
      enabled: isConnected && !DEMO_MODE && !!address,
    },
  });

  // Read points settings
  const { 
    data: pointsSettingsRaw,
    isLoading: isLoadingSettings,
  } = useReadContract({
    address: LUMAROOTS_ADDRESS,
    abi: LUMAROOTS_ABI,
    functionName: "getPointsSettings",
    chainId: mantleSepolia.id,
    query: {
      enabled: !DEMO_MODE,
    },
  });

  // Read water points preview
  const {
    data: waterPointsRaw,
    refetch: refetchWaterPoints,
    isLoading: isLoadingWaterPoints,
  } = useReadContract({
    address: LUMAROOTS_ADDRESS,
    abi: LUMAROOTS_ABI,
    functionName: "calculateWaterPoints",
    args: address ? [address] : undefined,
    chainId: mantleSepolia.id,
    query: {
      enabled: isConnected && !DEMO_MODE && !!address,
    },
  });

  // Read premium tree count
  const {
    data: premiumTreesRaw,
    refetch: refetchPremiumTrees,
    isLoading: isLoadingPremiumTrees,
  } = useReadContract({
    address: LUMAROOTS_ADDRESS,
    abi: LUMAROOTS_ABI,
    functionName: "getUserPremiumTrees",
    args: address ? [address] : undefined,
    chainId: mantleSepolia.id,
    query: {
      enabled: isConnected && !DEMO_MODE && !!address,
    },
  });

  // Parse forest data
  const forest: UserForest | null = useMemo(() => {
    if (!forestDataRaw) return null;
    const data = forestDataRaw as [bigint, bigint, bigint, bigint, boolean];
    const premiumTrees = premiumTreesRaw ? Number(premiumTreesRaw as bigint) : 0;
    return {
      virtualTrees: Number(data[0]),
      premiumTrees, // Premium virtual trees (MNT purchases)
      realTrees: Number(data[1]),
      totalTrees: Number(data[2]),
      points: Number(data[3]),
      hasFreeTree: data[4],
    };
  }, [forestDataRaw, premiumTreesRaw]);

  // Parse points settings
  const pointsSettings: PointsSettings | null = useMemo(() => {
    if (!pointsSettingsRaw) return null;
    const data = pointsSettingsRaw as [bigint, bigint, bigint, bigint];
    return {
      pointsPerWater: Number(data[0]),
      streakBonusPoints: Number(data[1]),
      maxStreakBonus: Number(data[2]),
      pointsPerVirtualTree: Number(data[3]),
    };
  }, [pointsSettingsRaw]);

  // Parse water points preview
  const waterPointsPreview: WaterPointsPreview | null = useMemo(() => {
    if (!waterPointsRaw) return null;
    const data = waterPointsRaw as [bigint, bigint, bigint];
    return {
      basePoints: Number(data[0]),
      streakBonus: Number(data[1]),
      totalPoints: Number(data[2]),
    };
  }, [waterPointsRaw]);

  // Refetch all data
  const refetch = useCallback(() => {
    refetchForest();
    refetchWaterPoints();
    refetchPremiumTrees();
  }, [refetchForest, refetchWaterPoints, refetchPremiumTrees]);

  return {
    forest,
    pointsSettings,
    waterPointsPreview,
    isLoading: isLoadingForest || isLoadingSettings || isLoadingWaterPoints || isLoadingPremiumTrees,
    refetch,
  };
}
