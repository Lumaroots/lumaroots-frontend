import { useState, useCallback, useEffect } from "react";
import { useWallets, usePrivy } from "@privy-io/react-auth";
import { encodeFunctionData } from "viem";
import { LUMAROOTS_ADDRESS, LUMAROOTS_ABI, DEMO_MODE } from "../config/contract";
import { mantleSepolia } from "../config/wagmi/config";

export interface UseRedeemPointsResult {
  // States
  isRedeeming: boolean;
  isConfirming: boolean;
  isSuccess: boolean;
  error: Error | null;
  txHash: string | null;
  
  // Actions
  redeemPointsForTree: (numberOfTrees: number) => Promise<void>;
  reset: () => void;
}

export function useRedeemPoints(): UseRedeemPointsResult {
  // Use Privy wallets for proper wallet sync
  const { wallets, ready } = useWallets();
  const { authenticated } = usePrivy();
  
  // Get address from Privy wallets
  const address = (authenticated && ready && wallets.length > 0) 
    ? wallets[0]?.address as `0x${string}` | undefined 
    : undefined;
  const isConnected = authenticated && ready && wallets.length > 0 && !!address;

  // All local state - same pattern as usePremiumShop
  const [error, setError] = useState<Error | null>(null);
  const [txHash, setTxHash] = useState<string | null>(null);
  const [isRedeeming, setIsRedeeming] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Reset states
  const reset = useCallback(() => {
    setTxHash(null);
    setIsRedeeming(false);
    setIsConfirming(false);
    setIsSuccess(false);
    setError(null);
  }, []);

  // Clear state on wallet disconnect
  useEffect(() => {
    if (!isConnected || !address) {
      reset();
    }
  }, [isConnected, address, reset]);

  // Redeem points for tree function
  const redeemPointsForTree = useCallback(async (numberOfTrees: number) => {
    setError(null);
    setIsSuccess(false);
    setTxHash(null);
    setIsRedeeming(true);

    try {
      if (DEMO_MODE) {
        setIsRedeeming(false);
        return;
      }

      if (!isConnected || !address) {
        throw new Error("Wallet not connected");
      }

      if (numberOfTrees < 1) {
        throw new Error("Must redeem at least 1 tree");
      }

      // Get the active wallet from Privy
      const wallet = wallets[0];
      if (!wallet) {
        throw new Error("No wallet found");
      }


      // Check current chain and only switch if necessary
      const currentChainId = wallet.chainId;
      const targetChainId = `eip155:${mantleSepolia.id}`;
      if (currentChainId !== targetChainId) {
        await wallet.switchChain(mantleSepolia.id);
      }

      // Get the provider from Privy wallet
      const provider = await wallet.getEthereumProvider();

      // Encode the function call data
      const data = encodeFunctionData({
        abi: LUMAROOTS_ABI,
        functionName: "redeemPointsForTree",
        args: [BigInt(numberOfTrees)],
      });

      // Send transaction using Privy's wallet
      const hash = await provider.request({
        method: "eth_sendTransaction",
        params: [{
          from: address,
          to: LUMAROOTS_ADDRESS,
          data: data,
        }],
      }) as string;

      setTxHash(hash);
      setIsRedeeming(false);
      setIsConfirming(true);

      // Wait for confirmation (simplified like usePremiumShop)
      // In production, use proper tx receipt polling
      await new Promise(resolve => setTimeout(resolve, 3000));

      setIsConfirming(false);
      setIsSuccess(true);

    } catch (err) {
      // Error: Redeem error:", err);
      setError(err instanceof Error ? err : new Error("Failed to redeem points"));
      setIsRedeeming(false);
      setIsConfirming(false);
    }
  }, [isConnected, address, wallets]);

  return {
    isRedeeming,
    isConfirming,
    isSuccess,
    error,
    txHash,
    redeemPointsForTree,
    reset,
  };
}
