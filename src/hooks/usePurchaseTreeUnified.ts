import { useWallets } from "@privy-io/react-auth";
import { useWriteContract, useWaitForTransactionReceipt, useReadContract } from "wagmi";
import { useState, useCallback, useEffect } from "react";
import { encodeFunctionData } from "viem";
import {
  LUMAROOTS_ADDRESS,
  LUMAROOTS_ABI,
  MOCK_PRICE_FEED_ADDRESS,
  MOCK_PRICE_FEED_ABI,
  DEMO_MODE,
  EUR_TO_USD_RATE,
} from "../config/contract";
import { mantleSepolia } from "../config/wagmi/config";

export interface PurchaseTreeParams {
  speciesId: number;
  projectId: number;
  priceEUR: number; // Total price in EUR cents from Tree-Nation (for all trees)
  quantity: number; // Number of trees to purchase
  speciesName?: string; // Species name for NFT metadata
}

export interface PurchaseResult {
  purchaseIds: number[]; // Array of purchase IDs (1 per tree)
  txHash: string;
  treeNationIds?: string[];
  certificateUrls?: string[];
  nftTokenIds?: number[];
  quantity: number;
  status: 'pending' | 'processing' | 'success' | 'error';
  error?: string;
  message?: string; // Optional message for UI display
}

export interface UsePurchaseTreeResult {
  purchaseTree: (params: PurchaseTreeParams) => Promise<string | null>;
  isPending: boolean;
  isConfirming: boolean;
  isProcessingBackend: boolean;
  isSuccess: boolean;
  error: Error | null;
  txHash: string | null;
  purchaseResult: PurchaseResult | null;
  reset: () => void;
  getRequiredMnt: (priceEurCents: number) => Promise<bigint>;
  walletType: 'embedded' | 'external' | null;
  isReady: boolean;
}

// Default USD/MNT rate (1 USD = 1 MNT for testnet)
const DEFAULT_USD_MNT_RATE = 1n;
const PRICE_DECIMALS = 8n;

export function usePurchaseTree(): UsePurchaseTreeResult {
  const [error, setError] = useState<Error | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [txHash, setTxHash] = useState<string | null>(null);
  const [isProcessingBackend, setIsProcessingBackend] = useState(false);
  const [purchaseResult, setPurchaseResult] = useState<PurchaseResult | null>(null);
  const [currentParams, setCurrentParams] = useState<PurchaseTreeParams | null>(null);

  // Get wallets from Privy
  const { wallets } = useWallets();
  const embeddedWallet = wallets.find(w => w.walletClientType === 'privy');
  const externalWallet = wallets.find(w => w.walletClientType !== 'privy');
  
  // Determine wallet type
  const walletType = embeddedWallet ? 'embedded' : externalWallet ? 'external' : null;
  const isReady = wallets.length > 0;

  // Wagmi hooks for external wallet
  const {
    writeContractAsync,
    isPending: wagmiPending,
    reset: resetWrite,
  } = useWriteContract();

  // Wait for transaction confirmation (works for both wallet types)
  const { isLoading: wagmiConfirming, isSuccess: wagmiSuccess } = useWaitForTransactionReceipt({
    hash: txHash as `0x${string}` | undefined,
  });

  // Read price from MockPriceFeed on Mantle Sepolia
  const { data: priceData } = useReadContract({
    address: MOCK_PRICE_FEED_ADDRESS,
    abi: MOCK_PRICE_FEED_ABI,
    functionName: "latestAnswer",
    chainId: mantleSepolia.id,
    query: {
      enabled: !DEMO_MODE,
    },
  });

  // Calculate required MNT for a given EUR price
  // Flow: EUR (from Tree-Nation) → USD → MNT
  const getRequiredMnt = useCallback(
    async (priceEurCents: number): Promise<bigint> => {
      // Convert EUR cents to USD cents
      const priceUsdCents = Math.round(priceEurCents * EUR_TO_USD_RATE);
      
      if (DEMO_MODE) {
        // 1 USD = 1 MNT
        const usdWei = (BigInt(priceUsdCents) * 10n ** 18n) / 100n;
        return usdWei * DEFAULT_USD_MNT_RATE;
      }

      const price = priceData as bigint | undefined;
      if (!price || price <= 0n) {
        // Fallback: 1 USD = 1 MNT
        const usdWei = (BigInt(priceUsdCents) * 10n ** 18n) / 100n;
        return usdWei * DEFAULT_USD_MNT_RATE;
      }

      const usdWei = (BigInt(priceUsdCents) * 10n ** 18n) / 100n;
      return (usdWei * BigInt(price)) / 10n ** PRICE_DECIMALS;
    },
    [priceData]
  );

  // Purchase using Privy embedded wallet
  const purchaseWithEmbeddedWallet = useCallback(
    async (params: PurchaseTreeParams, mntWithBuffer: bigint): Promise<string> => {
      if (!embeddedWallet) {
        throw new Error("Embedded wallet not found");
      }

      // Get provider from embedded wallet
      const provider = await embeddedWallet.getEthereumProvider();
      
      // Switch to Mantle Sepolia if needed
      try {
        await provider.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: '0x138b' }], // 5003 in hex
        });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } catch (switchError: any) {
        // If chain doesn't exist, add it
        if (switchError.code === 4902) {
          await provider.request({
            method: 'wallet_addEthereumChain',
            params: [{
              chainId: '0x138b',
              chainName: 'Mantle Sepolia Testnet',
              nativeCurrency: { name: 'MNT', symbol: 'MNT', decimals: 18 },
              rpcUrls: ['https://rpc.sepolia.mantle.xyz'],
              blockExplorerUrls: ['https://sepolia.mantlescan.xyz'],
            }],
          });
        }
      }

      // Encode function data - speciesId, projectId, and quantity
      const data = encodeFunctionData({
        abi: LUMAROOTS_ABI,
        functionName: "purchaseTree",
        args: [
          BigInt(params.speciesId),
          BigInt(params.projectId),
          BigInt(params.quantity || 1),
        ],
      });

      // Send transaction using embedded wallet provider
      const txHash = await provider.request({
        method: 'eth_sendTransaction',
        params: [{
          from: embeddedWallet.address,
          to: LUMAROOTS_ADDRESS,
          data: data,
          value: '0x' + mntWithBuffer.toString(16),
          chainId: '0x138b',
        }],
      });

      return txHash as string;
    },
    [embeddedWallet]
  );

  // Purchase using external wallet (via Wagmi)
  const purchaseWithExternalWallet = useCallback(
    async (params: PurchaseTreeParams, mntWithBuffer: bigint): Promise<string> => {
      const hash = await writeContractAsync({
        address: LUMAROOTS_ADDRESS,
        abi: LUMAROOTS_ABI,
        functionName: "purchaseTree",
        args: [
          BigInt(params.speciesId),
          BigInt(params.projectId),
          BigInt(params.quantity || 1),
        ],
        value: mntWithBuffer,
        chainId: mantleSepolia.id,
      });

      return hash;
    },
    [writeContractAsync]
  );

  // Main purchase function - routes to correct wallet type
  const purchaseTree = useCallback(
    async (params: PurchaseTreeParams): Promise<string | null> => {
      setError(null);
      setIsPending(true);
      setIsConfirming(false);
      setIsSuccess(false);
      setTxHash(null);

      try {
        if (DEMO_MODE) {
          setIsPending(false);
          return null;
        }

        if (!walletType) {
          throw new Error("No wallet connected. Please connect a wallet first.");
        }

        // Calculate required MNT with 5% buffer
        const requiredMnt = await getRequiredMnt(params.priceEUR);
        const mntWithBuffer = (requiredMnt * 105n) / 100n;

        let hash: string;

        if (walletType === 'embedded') {
          // Use Privy embedded wallet
          hash = await purchaseWithEmbeddedWallet(params, mntWithBuffer);
        } else {
          // Use external wallet via Wagmi
          hash = await purchaseWithExternalWallet(params, mntWithBuffer);
        }

        setTxHash(hash);
        setCurrentParams(params);
        setIsPending(false);
        setIsConfirming(true);

        return hash;
      } catch (err) {
        console.error("Purchase error:", err);
        setError(err instanceof Error ? err : new Error("Purchase failed"));
        setIsPending(false);
        return null;
      }
    },
    [walletType, getRequiredMnt, purchaseWithEmbeddedWallet, purchaseWithExternalWallet]
  );

  // Process backend after transaction confirms
  useEffect(() => {
    async function processAfterConfirm() {
      const confirmed = walletType === 'external' ? wagmiSuccess : isSuccess;
      const walletAddr = embeddedWallet?.address || externalWallet?.address;
      
      if (confirmed && txHash && currentParams && walletAddr && !isProcessingBackend && !purchaseResult) {
        setIsProcessingBackend(true);
        
        try {
          // Backend event listener will automatically process the purchase
          // No need to call API manually - avoid race conditions

          // Set success result immediately
          // NFT will be minted automatically by backend event listener
          setPurchaseResult({
            purchaseIds: [], // Will be filled by backend event listener
            txHash,
            quantity: currentParams.quantity || 1,
            status: 'success',
            message: 'Transaction confirmed! Your NFT will be minted automatically within a few moments.',
          });
        } catch (err) {
          console.error("Error setting purchase result:", err);
          setPurchaseResult({
            purchaseIds: [],
            txHash,
            quantity: currentParams.quantity || 1,
            status: 'error',
            error: err instanceof Error ? err.message : 'Unknown error',
          });
        } finally {
          setIsProcessingBackend(false);
        }
      }
    }

    processAfterConfirm();
  }, [wagmiSuccess, isSuccess, txHash, currentParams, embeddedWallet, externalWallet, walletType, isProcessingBackend, purchaseResult]);

  const reset = useCallback(() => {
    setError(null);
    setIsPending(false);
    setIsConfirming(false);
    setIsSuccess(false);
    setTxHash(null);
    setIsProcessingBackend(false);
    setPurchaseResult(null);
    setCurrentParams(null);
    resetWrite();
  }, [resetWrite]);

  // Sync wagmi states for external wallet
  const finalIsPending = walletType === 'external' ? wagmiPending : isPending;
  const finalIsConfirming = walletType === 'external' ? wagmiConfirming : isConfirming;
  const finalIsSuccess = purchaseResult?.status === 'success';

  return {
    purchaseTree,
    isPending: finalIsPending,
    isConfirming: finalIsConfirming,
    isProcessingBackend,
    isSuccess: finalIsSuccess,
    error,
    txHash,
    purchaseResult,
    reset,
    getRequiredMnt,
    walletType,
    isReady,
  };
}
