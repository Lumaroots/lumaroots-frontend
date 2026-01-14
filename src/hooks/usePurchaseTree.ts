import { useWriteContract, useWaitForTransactionReceipt, useReadContract, useAccount } from "wagmi";
import { useState, useCallback, useEffect } from "react";
import { decodeEventLog } from "viem";
import {
  LUMAROOTS_ADDRESS,
  LUMAROOTS_ABI,
  MOCK_PRICE_FEED_ADDRESS,
  MOCK_PRICE_FEED_ABI,
  DEMO_MODE,
  EUR_TO_USD_RATE,
} from "../config/contract";
import { mantleSepolia } from "../config/wagmi/config";

// Backend URL from env
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8200';

export interface PurchaseTreeParams {
  speciesId: number;
  projectId: number;
  priceEUR: number; // Total price in EUR cents from Tree-Nation (for all trees)
  quantity: number; // Number of trees to purchase
  speciesName?: string;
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
}

export interface UsePurchaseTreeResult {
  purchaseTree: (params: PurchaseTreeParams) => Promise<PurchaseResult | null>;
  isPending: boolean;
  isConfirming: boolean;
  isProcessingBackend: boolean;
  isSuccess: boolean;
  error: Error | null;
  txHash: string | null;
  purchaseResult: PurchaseResult | null;
  reset: () => void;
  getRequiredMnt: (priceEurCents: number) => Promise<bigint>;
}

// Default USD/MNT rate for demo mode (1 USD = 1 MNT)
const DEFAULT_USD_MNT_RATE = 1n;
const PRICE_DECIMALS = 8n;

/**
 * Parse all TreePurchased events from transaction receipt logs
 * Returns array of purchaseIds (for multiple trees in one tx)
 */
function parsePurchaseIdsFromLogs(logs: readonly { topics: readonly string[]; data: string }[]): bigint[] {
  const purchaseIds: bigint[] = [];
  
  for (const log of logs) {
    try {
      const decoded = decodeEventLog({
        abi: LUMAROOTS_ABI,
        data: log.data as `0x${string}`,
        topics: log.topics as [signature: `0x${string}`, ...args: `0x${string}`[]],
      });
      
      if (decoded.eventName === 'TreePurchased') {
        const args = decoded.args as { purchaseId: bigint };
        purchaseIds.push(args.purchaseId);
      }
    } catch {
      // Not this event, continue
    }
  }
  
  return purchaseIds;
}

/**
 * Call backend to process purchase (Tree-Nation + NFT minting)
 * Backend will handle all trees in one Tree-Nation API call, then loop mint NFTs
 */
async function processBackendPurchase(
  txHash: string,
  purchaseIds: number[],
  walletAddress: string,
  speciesId: number,
  projectId: number,
  quantity: number,
  speciesName?: string
): Promise<PurchaseResult> {
  const response = await fetch(`${BACKEND_URL}/api/purchases/process`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      txHash,
      purchaseIds, // Array of purchase IDs
      walletAddress,
      speciesId,
      projectId,
      quantity,
      speciesName, // NEW: Send species name for NFT metadata
    }),
  });

  const data = await response.json();

  if (data.success) {
    return {
      purchaseIds,
      txHash,
      treeNationIds: data.data.treeNationIds,
      certificateUrls: data.data.certificateUrls,
      nftTokenIds: data.data.nftTokenIds,
      quantity,
      status: 'success',
    };
  } else {
    return {
      purchaseIds,
      txHash,
      quantity,
      status: data.data?.status === 'partial' ? 'processing' : 'error',
      error: data.data?.error || 'Backend processing failed',
    };
  }
}

export function usePurchaseTree(): UsePurchaseTreeResult {
  const [error, setError] = useState<Error | null>(null);
  const [isProcessingBackend, setIsProcessingBackend] = useState(false);
  const [purchaseResult, setPurchaseResult] = useState<PurchaseResult | null>(null);
  const [currentParams, setCurrentParams] = useState<PurchaseTreeParams | null>(null);

  // Get connected wallet address
  const { address: connectedAddress } = useAccount();

  // Write contract hook - use writeContractAsync for proper async/await
  const {
    writeContractAsync,
    data: txHash,
    isPending,
    reset: resetWrite,
  } = useWriteContract();

  // Wait for transaction confirmation
  const { isLoading: isConfirming, isSuccess, data: txReceipt } = useWaitForTransactionReceipt({
    hash: txHash,
  });

  // Read price from MockPriceFeed on Mantle Sepolia
  const { data: priceData } = useReadContract({
    address: MOCK_PRICE_FEED_ADDRESS,
    abi: MOCK_PRICE_FEED_ABI,
    functionName: "latestAnswer",
    chainId: mantleSepolia.id, // Force read from Mantle Sepolia
    query: {
      enabled: !DEMO_MODE,
    },
  });

  // Process backend after transaction confirms
  useEffect(() => {
    async function processAfterConfirm() {
      if (isSuccess && txReceipt && txHash && currentParams && connectedAddress && !isProcessingBackend && !purchaseResult) {
        setIsProcessingBackend(true);
        
        try {
          // Parse all purchaseIds from transaction logs (multiple events for multiple trees)
          const purchaseIds = parsePurchaseIdsFromLogs(txReceipt.logs);
          
          if (purchaseIds.length === 0) {
            setPurchaseResult({
              purchaseIds: [],
              txHash,
              quantity: currentParams.quantity,
              status: 'error',
              error: 'Could not parse purchase IDs from transaction',
            });
            return;
          }

          // Call backend to process (Tree-Nation + NFT minting for all trees)
          const result = await processBackendPurchase(
            txHash,
            purchaseIds.map(id => Number(id)),
            connectedAddress,
            currentParams.speciesId,
            currentParams.projectId,
            currentParams.quantity,
            currentParams.speciesName
          );

          setPurchaseResult(result);
        } catch (err) {
          setPurchaseResult({
            purchaseIds: [],
            txHash,
            quantity: currentParams.quantity,
            status: 'error',
            error: err instanceof Error ? err.message : 'Backend processing failed',
          });
        } finally {
          setIsProcessingBackend(false);
        }
      }
    }

    processAfterConfirm();
  }, [isSuccess, txReceipt, txHash, currentParams, connectedAddress, isProcessingBackend, purchaseResult]);

  // Calculate required MNT for a given EUR price
  // Flow: EUR (from Tree-Nation) → USD → MNT
  const getRequiredMnt = useCallback(
    async (priceEurCents: number): Promise<bigint> => {
      // Convert EUR cents to USD cents (EUR × 1.16 = USD)
      const priceUsdCents = Math.round(priceEurCents * EUR_TO_USD_RATE);
      
      if (DEMO_MODE) {
        // Demo mode: 1 USD = 1 MNT
        const usdWei = (BigInt(priceUsdCents) * 10n ** 18n) / 100n;
        return usdWei * DEFAULT_USD_MNT_RATE;
      }

      // Use price from oracle (USD/MNT)
      const price = priceData as bigint | undefined;
      if (!price || price <= 0n) {
        // Fallback: 1 USD = 1 MNT
        const usdWei = (BigInt(priceUsdCents) * 10n ** 18n) / 100n;
        return usdWei * DEFAULT_USD_MNT_RATE;
      }

      // Convert: priceUsdCents to wei, then multiply by USD/MNT rate
      const usdWei = (BigInt(priceUsdCents) * 10n ** 18n) / 100n;
      return (usdWei * BigInt(price)) / 10n ** PRICE_DECIMALS;
    },
    [priceData]
  );

  // Main purchase function
  const purchaseTree = useCallback(
    async (params: PurchaseTreeParams): Promise<PurchaseResult | null> => {
      setError(null);
      setPurchaseResult(null);
      setCurrentParams(params);

      const quantity = params.quantity || 1;

      try {
        if (DEMO_MODE) {
          const demoResult: PurchaseResult = {
            purchaseIds: Array.from({ length: quantity }, (_, i) => Date.now() + i),
            txHash: '0x' + 'demo'.repeat(16),
            quantity,
            status: 'success',
          };
          setPurchaseResult(demoResult);
          return demoResult;
        }

        // Verify wallet is connected
        if (!connectedAddress) {
          throw new Error("No wallet connected");
        }

        // Calculate required MNT (priceEUR is already total price for all trees)
        const requiredMnt = await getRequiredMnt(params.priceEUR);

        // Add 5% buffer for price fluctuation
        const mntWithBuffer = (requiredMnt * 105n) / 100n;

        // Call contract with speciesId, projectId, and quantity
        await writeContractAsync({
          address: LUMAROOTS_ADDRESS,
          abi: LUMAROOTS_ABI,
          functionName: "purchaseTree",
          args: [
            BigInt(params.speciesId),
            BigInt(params.projectId),
            BigInt(quantity),
          ],
          value: mntWithBuffer,
          chainId: mantleSepolia.id,
        });

        // Return null here - actual result will come from useEffect after tx confirms
        return null;
      } catch (err) {
        const error = err instanceof Error ? err : new Error("Purchase failed");
        setError(error);
        return {
          purchaseIds: [],
          txHash: '',
          quantity,
          status: 'error',
          error: error.message,
        };
      }
    },
    [getRequiredMnt, writeContractAsync, connectedAddress]
  );

  const reset = useCallback(() => {
    setError(null);
    setPurchaseResult(null);
    setCurrentParams(null);
    setIsProcessingBackend(false);
    resetWrite();
  }, [resetWrite]);

  return {
    purchaseTree,
    isPending,
    isConfirming,
    isProcessingBackend,
    isSuccess: isSuccess && purchaseResult?.status === 'success',
    error,
    txHash: txHash || null,
    purchaseResult,
    reset,
    getRequiredMnt,
  };
}
