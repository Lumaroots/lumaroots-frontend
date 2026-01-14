import { useWaitForTransactionReceipt, useReadContract } from "wagmi";
import { useState, useCallback, useEffect } from "react";
import { useWallets, usePrivy } from "@privy-io/react-auth";
import { encodeFunctionData } from "viem";
import { LUMAROOTS_ADDRESS, LUMAROOTS_ABI, DEMO_MODE } from "../config/contract";
import { mantleSepolia } from "../config/wagmi/config";

export interface UseClaimFreeTreeResult {
  // States
  hasClaimed: boolean;
  isLoading: boolean;
  isClaiming: boolean;
  isConfirming: boolean;
  isSuccess: boolean;
  error: Error | null;
  txHash: string | null;
  
  // Actions
  claimFreeTree: () => Promise<void>;
  refetch: () => void;
  reset: () => void;
}

export function useClaimFreeTree(): UseClaimFreeTreeResult {
  // Use Privy wallets for proper wallet sync
  const { wallets, ready } = useWallets();
  const { authenticated } = usePrivy();
  
  // Get address from Privy wallets
  const address = (authenticated && ready && wallets.length > 0) 
    ? wallets[0]?.address as `0x${string}` | undefined 
    : undefined;
  const isConnected = authenticated && ready && wallets.length > 0 && !!address;

  const [error, setError] = useState<Error | null>(null);
  const [txHash, setTxHash] = useState<`0x${string}` | undefined>(undefined);
  const [isClaiming, setIsClaiming] = useState(false);

  // Check if user has already claimed free tree
  const { 
    data: hasClaimedRaw, 
    refetch: refetchHasClaimed,
    isLoading,
  } = useReadContract({
    address: LUMAROOTS_ADDRESS,
    abi: LUMAROOTS_ABI,
    functionName: "hasClaimedFreeTree",
    args: address ? [address] : undefined,
    chainId: mantleSepolia.id,
    query: {
      enabled: isConnected && !DEMO_MODE && !!address,
    },
  });

  const hasClaimed = hasClaimedRaw as boolean ?? false;

  // Wait for transaction confirmation
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash: txHash,
  });

  // Reset states
  const reset = useCallback(() => {
    setTxHash(undefined);
    setIsClaiming(false);
    setError(null);
  }, []);

  // Clear state on wallet disconnect
  useEffect(() => {
    if (!isConnected || !address) {
      reset();
    }
  }, [isConnected, address, reset]);

  // Reset isClaiming when transaction confirms
  useEffect(() => {
    if (isSuccess || !isConfirming) {
      setIsClaiming(false);
    }
  }, [isSuccess, isConfirming]);

  // Refetch data after successful claim
  useEffect(() => {
    if (isSuccess) {
      const timer = setTimeout(() => {
        refetchHasClaimed();
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [isSuccess, refetchHasClaimed]);

  // Claim free tree function - uses Privy wallet provider
  const claimFreeTree = useCallback(async () => {
    setError(null);
    setIsClaiming(true);

    try {
      if (DEMO_MODE) {
        setIsClaiming(false);
        return;
      }

      if (!isConnected || !address) {
        throw new Error("Wallet not connected");
      }

      if (hasClaimed) {
        throw new Error("You have already claimed your free tree!");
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
        functionName: "claimFreeTree",
      });

      // Send transaction using Privy's wallet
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
      // Error: Claim error:", err);
      setError(err instanceof Error ? err : new Error("Failed to claim free tree"));
      setIsClaiming(false);
    }
  }, [isConnected, address, hasClaimed, wallets]);

  return {
    hasClaimed,
    isLoading,
    isClaiming,
    isConfirming,
    isSuccess,
    error,
    txHash: txHash || null,
    claimFreeTree,
    refetch: refetchHasClaimed,
    reset,
  };
}
