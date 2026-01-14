import { useReadContract } from "wagmi";
import {
  LUMAROOTS_ADDRESS,
  LUMAROOTS_ABI,
  DEMO_MODE,
} from "../config/contract";

export interface ContractStats {
  totalSupply: bigint;
  totalPurchases: bigint;
  minPurchaseAmount: bigint;
  cooldownTime: bigint;
}

export interface UseContractStatsResult {
  stats: ContractStats | null;
  isLoading: boolean;
  error: Error | null;
}

export function useContractStats(): UseContractStatsResult {
  // Total NFT supply
  const { data: totalSupply, isLoading: loadingSupply } = useReadContract({
    address: LUMAROOTS_ADDRESS,
    abi: LUMAROOTS_ABI,
    functionName: "totalSupply",
    query: {
      enabled: !DEMO_MODE,
    },
  });

  // Total purchases
  const { data: totalPurchases, isLoading: loadingPurchases } = useReadContract({
    address: LUMAROOTS_ADDRESS,
    abi: LUMAROOTS_ABI,
    functionName: "totalPurchases",
    query: {
      enabled: !DEMO_MODE,
    },
  });

  // Min purchase amount
  const { data: minPurchaseAmount, isLoading: loadingMin } = useReadContract({
    address: LUMAROOTS_ADDRESS,
    abi: LUMAROOTS_ABI,
    functionName: "minPurchaseAmount",
    query: {
      enabled: !DEMO_MODE,
    },
  });

  // Cooldown time
  const { data: cooldownTime, isLoading: loadingCooldown } = useReadContract({
    address: LUMAROOTS_ADDRESS,
    abi: LUMAROOTS_ABI,
    functionName: "cooldownTime",
    query: {
      enabled: !DEMO_MODE,
    },
  });

  const isLoading = loadingSupply || loadingPurchases || loadingMin || loadingCooldown;

  if (DEMO_MODE) {
    return {
      stats: {
        totalSupply: 0n,
        totalPurchases: 0n,
        minPurchaseAmount: BigInt(1e18), // 1 MNT
        cooldownTime: BigInt(24 * 60 * 60), // 24 hours
      },
      isLoading: false,
      error: null,
    };
  }

  if (isLoading) {
    return { stats: null, isLoading: true, error: null };
  }

  return {
    stats: {
      totalSupply: (totalSupply as bigint) ?? 0n,
      totalPurchases: (totalPurchases as bigint) ?? 0n,
      minPurchaseAmount: (minPurchaseAmount as bigint) ?? 0n,
      cooldownTime: (cooldownTime as bigint) ?? 0n,
    },
    isLoading: false,
    error: null,
  };
}
