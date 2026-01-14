import { useWallets, usePrivy } from "@privy-io/react-auth";
import { useState, useEffect, useCallback } from "react";
import { createPublicClient, http } from "viem";
import { mantleSepoliaTestnet } from "viem/chains";
import {
  LUMAROOTS_ADDRESS,
  LUMAROOTS_ABI,
  DEMO_MODE,
} from "../config/contract";

export interface NFTMetadata {
  name: string;
  description: string;
  image: string;
  external_url: string;
  attributes: Array<{
    trait_type: string;
    value: string | number;
    display_type?: string;
  }>;
  properties: {
    purchase_id: string;
    tree_nation_id: string;
    certificate_url: string;
    planted_at: string;
    blockchain: string;
  };
}

export interface NFTCertificate {
  tokenId: bigint;
  purchaseId: bigint;
  treeNationId: string;
  metadata: NFTMetadata | null;
  metadataUri: string | null;
  isLoading: boolean;
}

export interface UseNFTCertificatesResult {
  certificates: NFTCertificate[];
  isLoading: boolean;
  error: Error | null;
  refetch: () => void;
}

// Create public client for reading contract
const publicClient = createPublicClient({
  chain: mantleSepoliaTestnet,
  transport: http(),
});

/**
 * Helper to delay execution (for rate limiting)
 */
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Process items in batches with delay between batches
 */
async function processBatch<T, R>(
  items: T[],
  processor: (item: T) => Promise<R>,
  batchSize: number = 3,
  delayMs: number = 500
): Promise<R[]> {
  const results: R[] = [];
  
  for (let i = 0; i < items.length; i += batchSize) {
    const batch = items.slice(i, i + batchSize);
    const batchResults = await Promise.all(batch.map(processor));
    results.push(...batchResults);
    
    // Add delay between batches (except for last batch)
    if (i + batchSize < items.length) {
      await delay(delayMs);
    }
  }
  
  return results;
}

/**
 * Parse data URI metadata and return the JSON object
 */
function parseMetadataUri(uri: string): NFTMetadata | null {
  try {
    if (uri.startsWith("data:application/json;base64,")) {
      const base64Data = uri.replace("data:application/json;base64,", "");
      const jsonString = atob(base64Data);
      return JSON.parse(jsonString);
    }
    return null;
  } catch (error) {
    console.error("Error parsing metadata URI:", error);
    return null;
  }
}

// Purchase struct from contract (matches Solidity struct exactly)
interface PurchaseData {
  buyer: `0x${string}`;
  speciesId: bigint;
  projectId: bigint;
  amountPaid: bigint;
  timestamp: bigint;
  processed: boolean;
  nftMinted: boolean;
}

export function useNFTCertificates(): UseNFTCertificatesResult {
  // Use Privy wallets to support both embedded and external wallets
  const { wallets, ready } = useWallets();
  const { authenticated } = usePrivy();
  
  // Only get address if authenticated and wallets are ready
  const address = (authenticated && ready && wallets.length > 0) 
    ? wallets[0]?.address as `0x${string}` | undefined 
    : undefined;
  const isConnected = authenticated && ready && wallets.length > 0 && !!address;

  const [certificates, setCertificates] = useState<NFTCertificate[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const refetch = useCallback(() => {
    setRefreshKey((k) => k + 1);
  }, []);

  // Clear certificates when user logs out or disconnects
  useEffect(() => {
    if (!authenticated || !isConnected) {
      setCertificates([]);
      setError(null);
    }
  }, [authenticated, isConnected]);

  // Fetch certificates using contract reads (no event logs needed)
  useEffect(() => {
    if (!address || !isConnected || !authenticated || DEMO_MODE) {
      setCertificates([]);
      return;
    }

    const fetchCertificates = async () => {
      setIsLoading(true);
      setError(null);

      try {
        
        // Step 1: Get user's purchase IDs from contract
        const purchaseIds = await publicClient.readContract({
          address: LUMAROOTS_ADDRESS,
          abi: LUMAROOTS_ABI,
          functionName: "getUserPurchases",
          args: [address],
        }) as bigint[];
        

        if (!purchaseIds || purchaseIds.length === 0) {
          setCertificates([]);
          setIsLoading(false);
          return;
        }

        // Step 2: Get purchase details for each purchase ID (with batching)
        // This batch is needed to verify purchases exist before fetching NFT data
        await processBatch(
          purchaseIds,
          async (purchaseId) => {
            try {
              const result = await publicClient.readContract({
                address: LUMAROOTS_ADDRESS,
                abi: LUMAROOTS_ABI,
                functionName: "getPurchase",
                args: [purchaseId],
              });
              // Result is tuple: [buyer, speciesId, projectId, amountPaid, timestamp, processed, nftMinted]
              const purchase: PurchaseData = {
                buyer: (result as readonly unknown[])[0] as `0x${string}`,
                speciesId: (result as readonly unknown[])[1] as bigint,
                projectId: (result as readonly unknown[])[2] as bigint,
                amountPaid: (result as readonly unknown[])[3] as bigint,
                timestamp: (result as readonly unknown[])[4] as bigint,
                processed: (result as readonly unknown[])[5] as boolean,
                nftMinted: (result as readonly unknown[])[6] as boolean,
              };
              return { purchaseId, purchase };
            } catch {
              return null;
            }
          },
          3, // batch size
          300 // delay between batches (ms)
        );

        // Step 3: Get total supply to know how many tokens exist
        const totalSupply = await publicClient.readContract({
          address: LUMAROOTS_ADDRESS,
          abi: LUMAROOTS_ABI,
          functionName: "totalSupply",
          args: [],
        }) as bigint;
        

        if (totalSupply === 0n) {
          setCertificates([]);
          setIsLoading(false);
          return;
        }

        // Create array of token IDs to check
        const tokenIds: bigint[] = [];
        for (let tokenId = 0n; tokenId < totalSupply; tokenId++) {
          tokenIds.push(tokenId);
        }


        // Step 3.5: First, filter tokens owned by the current user (much faster!)
        // This significantly reduces RPC calls by only querying owned tokens
        const ownedTokenIds = await processBatch(
          tokenIds,
          async (tokenId) => {
            try {
              const owner = await publicClient.readContract({
                address: LUMAROOTS_ADDRESS,
                abi: LUMAROOTS_ABI,
                functionName: "ownerOf",
                args: [tokenId],
              }) as `0x${string}`;
              
              // Only return tokenId if owned by current user
              return owner.toLowerCase() === address.toLowerCase() ? tokenId : null;
            } catch {
              return null;
            }
          },
          5, // larger batch for ownerOf (single call, fast)
          300
        );

        const userOwnedTokens = ownedTokenIds.filter((id): id is bigint => id !== null);

        if (userOwnedTokens.length === 0) {
          setCertificates([]);
          setIsLoading(false);
          return;
        }

        // Step 4: Get certificate details only for owned tokens
        const certificateResults = await processBatch(
          userOwnedTokens,
          async (tokenId) => {
            try {
              // Get purchaseId for this token
              const purchaseId = await publicClient.readContract({
                address: LUMAROOTS_ADDRESS,
                abi: LUMAROOTS_ABI,
                functionName: "tokenIdToPurchaseId",
                args: [tokenId],
              }) as bigint;

              // Small delay before next call
              await delay(100);

              // Get token URI (contains metadata)
              const tokenUri = await publicClient.readContract({
                address: LUMAROOTS_ADDRESS,
                abi: LUMAROOTS_ABI,
                functionName: "tokenURI",
                args: [tokenId],
              }) as string;

              // Parse metadata
              const metadata = parseMetadataUri(tokenUri);
              
              // Get treeNationId from metadata or use empty string
              const treeNationId = metadata?.properties?.tree_nation_id || "";

              return {
                tokenId,
                purchaseId,
                treeNationId,
                metadata,
                metadataUri: tokenUri,
                isLoading: false,
              } as NFTCertificate;
            } catch (err) {
              console.error(`Error fetching certificate for token ${tokenId}:`, err);
              return null;
            }
          },
          2, // smaller batch size for token queries (2 calls each)
          500 // longer delay between batches
        );

        const validCertificates = certificateResults.filter(
          (c): c is NFTCertificate => c !== null
        );

        // Sort by tokenId descending (newest first)
        validCertificates.sort((a, b) => 
          Number(b.tokenId) - Number(a.tokenId)
        );

        setCertificates(validCertificates);
      } catch (err) {
        setError(err as Error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCertificates();
  }, [address, isConnected, authenticated, refreshKey]);

  return {
    certificates,
    isLoading,
    error,
    refetch,
  };
}
