import { useWaitForTransactionReceipt, useReadContract } from "wagmi";
import { useState, useCallback, useEffect, useMemo } from "react";
import { useWallets, usePrivy } from "@privy-io/react-auth";
import { encodeFunctionData } from "viem";
import { LUMAROOTS_ADDRESS, LUMAROOTS_ABI, DEMO_MODE } from "../config/contract";
import { mantleSepolia } from "../config/wagmi/config";

export interface UserPlantData {
  lastWaterTime: bigint;
  waterStreak: bigint;
  totalWaterCount: bigint;
}

export interface WaterStatus {
  canWater: boolean;
  timeRemaining: bigint; // seconds until can water again
}

export interface UseWaterPlantResult {
  // Plant data
  plantData: UserPlantData | null;
  waterStatus: WaterStatus | null;
  growthStage: number;
  
  // Actions
  waterPlant: () => Promise<void>;
  refetch: () => void;
  
  // States
  isWatering: boolean;
  isConfirming: boolean;
  isSuccess: boolean;
  error: Error | null;
  txHash: string | null;
  
  // Helpers
  formatTimeRemaining: (seconds: bigint) => string;
  reset: () => void;
}

/**
 * Calculate growth stage based on total water count
 * Stage 0: Seed (0-4 waters)
 * Stage 1: Sprout (5-14 waters)
 * Stage 2: Sapling (15-29 waters)
 * Stage 3: Tree (30-49 waters)
 * Stage 4: Big Tree (50+ waters)
 */
function calculateGrowthStage(totalWaterCount: bigint): number {
  const count = Number(totalWaterCount);
  if (count >= 50) return 4; // Big Tree
  if (count >= 30) return 3; // Tree
  if (count >= 15) return 2; // Sapling
  if (count >= 5) return 1;  // Sprout
  return 0; // Seed
}

/**
 * Format seconds remaining into human-readable string
 */
function formatTimeRemaining(seconds: bigint): string {
  const secs = Number(seconds);
  if (secs <= 0) return "Ready to water!";
  
  const hours = Math.floor(secs / 3600);
  const mins = Math.floor((secs % 3600) / 60);
  
  if (hours > 0) {
    return `${hours}h ${mins}m remaining`;
  }
  return `${mins}m remaining`;
}

export function useWaterPlant(): UseWaterPlantResult {
  // Use Privy wallets instead of wagmi useAccount for proper wallet sync
  const { wallets, ready } = useWallets();
  const { authenticated } = usePrivy();
  
  // Get address from Privy wallets (supports both embedded and external)
  const address = (authenticated && ready && wallets.length > 0) 
    ? wallets[0]?.address as `0x${string}` | undefined 
    : undefined;
  const isConnected = authenticated && ready && wallets.length > 0 && !!address;
  
  const [error, setError] = useState<Error | null>(null);

  // Debug log to track which address is being used
  useEffect(() => {
  }, [address, isConnected]);

  // Read user's plant data from contract
  const { 
    data: plantDataRaw, 
    refetch: refetchPlantData,
  } = useReadContract({
    address: LUMAROOTS_ADDRESS,
    abi: LUMAROOTS_ABI,
    functionName: "getUserPlant",
    args: address ? [address] : undefined,
    chainId: mantleSepolia.id,
    query: {
      enabled: isConnected && !DEMO_MODE && !!address,
    },
  });

  // Read if user can water now
  const { 
    data: waterStatusRaw, 
    refetch: refetchWaterStatus 
  } = useReadContract({
    address: LUMAROOTS_ADDRESS,
    abi: LUMAROOTS_ABI,
    functionName: "canWaterNow",
    args: address ? [address] : undefined,
    chainId: mantleSepolia.id,
    query: {
      enabled: isConnected && !DEMO_MODE && !!address,
    },
  });

  // State for transaction handling (using Privy wallet instead of wagmi)
  const [txHash, setTxHash] = useState<`0x${string}` | undefined>(undefined);
  const [isWatering, setIsWatering] = useState(false);

  // Reset write state
  const resetWrite = useCallback(() => {
    setTxHash(undefined);
    setIsWatering(false);
    setError(null);
  }, []);

  // Wait for transaction confirmation
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash: txHash,
  });

  // Parse plant data
  const plantData: UserPlantData | null = plantDataRaw
    ? {
        lastWaterTime: (plantDataRaw as [bigint, bigint, bigint])[0],
        waterStreak: (plantDataRaw as [bigint, bigint, bigint])[1],
        totalWaterCount: (plantDataRaw as [bigint, bigint, bigint])[2],
      }
    : null;

  // Parse water status - use useMemo to prevent unnecessary rerenders
  const waterStatus: WaterStatus | null = useMemo(() => {
    return waterStatusRaw
      ? {
          canWater: (waterStatusRaw as [boolean, bigint])[0],
          timeRemaining: (waterStatusRaw as [boolean, bigint])[1],
        }
      : null;
  }, [waterStatusRaw]);

  // Calculate growth stage
  const growthStage = plantData ? calculateGrowthStage(plantData.totalWaterCount) : 0;

  // Clear data when user switches wallets or logs out
  useEffect(() => {
    if (!isConnected || !address) {
      resetWrite();
    }
  }, [isConnected, address, resetWrite]);

  // Reset isWatering when transaction confirms or fails
  useEffect(() => {
    if (isSuccess || !isConfirming) {
      setIsWatering(false);
    }
  }, [isSuccess, isConfirming]);

  // Refetch data after successful water
  useEffect(() => {
    if (isSuccess) {
      // Wait a bit for blockchain to update, then refetch
      const timer = setTimeout(() => {
        refetchPlantData();
        refetchWaterStatus();
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [isSuccess, refetchPlantData, refetchWaterStatus]);

  // Water plant function - uses Privy wallet provider
  const waterPlant = useCallback(async () => {
    setError(null);
    setIsWatering(true);

    try {
      if (DEMO_MODE) {
        setIsWatering(false);
        return;
      }

      if (!isConnected || !address) {
        throw new Error("Wallet not connected");
      }

      if (waterStatus && !waterStatus.canWater) {
        throw new Error(`Cannot water yet. ${formatTimeRemaining(waterStatus.timeRemaining)}`);
      }

      // Get the active wallet from Privy
      const wallet = wallets[0];
      if (!wallet) {
        throw new Error("No wallet found");
      }


      // Switch to correct chain if needed
      await wallet.switchChain(mantleSepolia.id);

      // Get the provider from Privy wallet
      const provider = await wallet.getEthereumProvider();

      // Encode the function call data
      const data = encodeFunctionData({
        abi: LUMAROOTS_ABI,
        functionName: "waterPlant",
      });

      // Send transaction using Privy's embedded wallet
      const hash = await provider.request({
        method: "eth_sendTransaction",
        params: [{
          from: address,
          to: LUMAROOTS_ADDRESS,
          data: data,
        }],
      }) as `0x${string}`;

      setTxHash(hash);
    } catch (err) {
      // Error: Water plant error:", err);
      setError(err instanceof Error ? err : new Error("Failed to water plant"));
      setIsWatering(false);
    }
  }, [isConnected, address, waterStatus, wallets]);

  // Refetch all data
  const refetch = useCallback(() => {
    refetchPlantData();
    refetchWaterStatus();
  }, [refetchPlantData, refetchWaterStatus]);

  // Reset state
  const reset = useCallback(() => {
    setError(null);
    resetWrite();
  }, [resetWrite]);

  return {
    plantData,
    waterStatus,
    growthStage,
    waterPlant,
    refetch,
    isWatering,
    isConfirming,
    isSuccess,
    error,
    txHash: txHash || null,
    formatTimeRemaining,
    reset,
  };
}
