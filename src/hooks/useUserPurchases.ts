import { useReadContract } from "wagmi";
import { useWallets } from "@privy-io/react-auth";
import { useState, useEffect, useMemo } from "react";
import {
  LUMAROOTS_ADDRESS,
  LUMAROOTS_ABI,
  DEMO_MODE,
} from "../config/contract";

export interface Purchase {
  purchaseId: bigint;
  buyer: string;
  speciesId: bigint;
  projectId: bigint;
  amountPaid: bigint;
  priceEUR: bigint;
  timestamp: bigint;
  processed: boolean;
  nftMinted: boolean;
}

export interface UseUserPurchasesResult {
  purchases: Purchase[];
  purchaseIds: bigint[];
  purchaseCount: number;
  isLoading: boolean;
  error: Error | null;
  refetch: () => void;
}

export function useUserPurchases(): UseUserPurchasesResult {
  // Use Privy wallets to support both embedded and external wallets
  const { wallets } = useWallets();
  const address = wallets[0]?.address as `0x${string}` | undefined;
  const isConnected = wallets.length > 0;
  
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);

  // Get user's purchase IDs
  const {
    data: purchaseIds,
    isLoading: isLoadingIds,
    error: idsError,
    refetch,
  } = useReadContract({
    address: LUMAROOTS_ADDRESS,
    abi: LUMAROOTS_ABI,
    functionName: "getUserPurchases",
    args: address ? [address] : undefined,
    query: {
      enabled: isConnected && !DEMO_MODE && !!address,
    },
  });

  // Get purchase count
  const { data: purchaseCount } = useReadContract({
    address: LUMAROOTS_ADDRESS,
    abi: LUMAROOTS_ABI,
    functionName: "getUserPurchaseCount",
    args: address ? [address] : undefined,
    query: {
      enabled: isConnected && !DEMO_MODE && !!address,
    },
  });

  // Demo mode data
  const demoData = useMemo(() => {
    if (!DEMO_MODE) return null;
    return {
      purchaseIds: [] as bigint[],
      purchases: [] as Purchase[],
      count: 0,
    };
  }, []);

  // Load purchase details for each ID
  useEffect(() => {
    if (DEMO_MODE || !purchaseIds || (purchaseIds as bigint[]).length === 0) {
      setPurchases([]);
      return;
    }

    const loadPurchaseDetails = async () => {
      setIsLoadingDetails(true);
      try {
        // In a real app, you'd batch these calls or use multicall
        // For now, we'll just set empty array since we need individual contract calls
        // which would require a different approach
        setPurchases([]);
      } catch (err) {
        console.error("Error loading purchase details:", err);
      } finally {
        setIsLoadingDetails(false);
      }
    };

    loadPurchaseDetails();
  }, [purchaseIds]);

  return {
    purchases: DEMO_MODE ? (demoData?.purchases ?? []) : purchases,
    purchaseIds: DEMO_MODE
      ? (demoData?.purchaseIds ?? [])
      : ((purchaseIds as bigint[]) ?? []),
    purchaseCount: DEMO_MODE
      ? (demoData?.count ?? 0)
      : Number(purchaseCount ?? 0n),
    isLoading: isLoadingIds || isLoadingDetails,
    error: idsError ?? null,
    refetch,
  };
}
