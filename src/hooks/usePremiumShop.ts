/**
 * Premium Shop Hook
 * Handles purchasing premium items with MNT micro-transactions
 */

import { useState, useCallback, useEffect } from "react";
import { useWallets, usePrivy } from "@privy-io/react-auth";
import { encodeFunctionData, parseEther } from "viem";
import { useBalance } from "wagmi";
import { LUMAROOTS_ADDRESS, LUMAROOTS_ABI } from "../config/contract";
import { mantleSepolia } from "../config/wagmi/config";
import { type ShopItem } from "../config/shop";

// Local storage key for tracking daily purchases
const DAILY_PURCHASES_KEY = "lumaroots_premium_daily_purchases";

interface DailyPurchaseData {
  date: string; // YYYY-MM-DD
  purchases: Record<number, number>; // itemId -> count
}

export interface UsePremiumShopResult {
  // State
  isLoading: boolean;
  isPurchasing: boolean;
  isConfirming: boolean;
  isSuccess: boolean;
  error: Error | null;
  txHash: string | null;
  
  // Daily limit tracking
  getDailyPurchaseCount: (itemId: number) => number;
  canPurchase: (item: ShopItem, quantity?: number) => boolean;
  getRemainingPurchases: (item: ShopItem) => number;
  
  // Balance
  mntBalance: string | null;
  hasEnoughBalance: (item: ShopItem, quantity?: number) => boolean;
  
  // Actions
  purchaseItem: (item: ShopItem, quantity?: number) => Promise<void>;
  reset: () => void;
}

/**
 * Get today's date in YYYY-MM-DD format (UTC)
 */
function getTodayUTC(): string {
  const now = new Date();
  return now.toISOString().split('T')[0];
}

/**
 * Load daily purchase data from localStorage
 */
function loadDailyPurchases(): DailyPurchaseData {
  try {
    const stored = localStorage.getItem(DAILY_PURCHASES_KEY);
    if (stored) {
      const data = JSON.parse(stored) as DailyPurchaseData;
      // Reset if it's a new day
      if (data.date !== getTodayUTC()) {
        return { date: getTodayUTC(), purchases: {} };
      }
      return data;
    }
  } catch (e) {
    // Error: Error loading daily purchases:", e);
  }
  return { date: getTodayUTC(), purchases: {} };
}

/**
 * Save daily purchase data to localStorage
 */
function saveDailyPurchases(data: DailyPurchaseData): void {
  try {
    localStorage.setItem(DAILY_PURCHASES_KEY, JSON.stringify(data));
  } catch (e) {
    // Error: Error saving daily purchases:", e);
  }
}

export function usePremiumShop(): UsePremiumShopResult {
  const { wallets, ready } = useWallets();
  const { authenticated } = usePrivy();
  
  // Get address from Privy wallets
  const address = (authenticated && ready && wallets.length > 0)
    ? wallets[0]?.address as `0x${string}` | undefined
    : undefined;
  const isConnected = authenticated && ready && wallets.length > 0 && !!address;
  
  // State
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [txHash, setTxHash] = useState<string | null>(null);
  const [, setDailyPurchases] = useState<DailyPurchaseData>(loadDailyPurchases);
  
  // Get MNT balance
  const { data: balanceData } = useBalance({
    address: address,
    chainId: mantleSepolia.id,
  });
  
  const mntBalance = balanceData ? (Number(balanceData.value) / 1e18).toFixed(4) : null;
  
  // Load daily purchases on mount
  useEffect(() => {
    setDailyPurchases(loadDailyPurchases());
  }, []);
  
  // Reset on wallet disconnect
  useEffect(() => {
    if (!isConnected) {
      setIsPurchasing(false);
      setIsConfirming(false);
      setIsSuccess(false);
      setError(null);
      setTxHash(null);
    }
  }, [isConnected]);
  
  /**
   * Get daily purchase count for an item
   */
  const getDailyPurchaseCount = useCallback((itemId: number): number => {
    const data = loadDailyPurchases();
    return data.purchases[itemId] || 0;
  }, []);
  
  /**
   * Check if user can purchase item (within daily limit)
   */
  const canPurchase = useCallback((item: ShopItem, quantity: number = 1): boolean => {
    if (!item.available) return false;
    const currentCount = getDailyPurchaseCount(item.id);
    return currentCount + quantity <= item.maxPerDay;
  }, [getDailyPurchaseCount]);
  
  /**
   * Get remaining purchases for today
   */
  const getRemainingPurchases = useCallback((item: ShopItem): number => {
    const currentCount = getDailyPurchaseCount(item.id);
    return Math.max(0, item.maxPerDay - currentCount);
  }, [getDailyPurchaseCount]);
  
  /**
   * Check if user has enough MNT balance
   */
  const hasEnoughBalance = useCallback((item: ShopItem, quantity: number = 1): boolean => {
    if (!mntBalance) return false;
    const totalPrice = parseFloat(item.price) * quantity;
    return parseFloat(mntBalance) >= totalPrice;
  }, [mntBalance]);
  
  /**
   * Record a purchase in daily tracking
   */
  const recordPurchase = useCallback((itemId: number, quantity: number = 1): void => {
    const data = loadDailyPurchases();
    data.purchases[itemId] = (data.purchases[itemId] || 0) + quantity;
    saveDailyPurchases(data);
    setDailyPurchases(data);
  }, []);
  
  /**
   * Reset state
   */
  const reset = useCallback(() => {
    setIsPurchasing(false);
    setIsConfirming(false);
    setIsSuccess(false);
    setError(null);
    setTxHash(null);
  }, []);
  
  /**
   * Purchase a premium shop item
   */
  const purchaseItem = useCallback(async (item: ShopItem, quantity: number = 1): Promise<void> => {
    setError(null);
    setIsSuccess(false);
    setTxHash(null);
    
    try {
      // Validation
      if (!isConnected || !address) {
        throw new Error("Wallet not connected");
      }
      
      if (!item.available) {
        throw new Error("Item is not available");
      }
      
      if (!canPurchase(item, quantity)) {
        throw new Error(`Daily limit reached. You can only purchase ${item.maxPerDay} per day.`);
      }
      
      if (!hasEnoughBalance(item, quantity)) {
        throw new Error("Insufficient MNT balance");
      }
      
      setIsPurchasing(true);
      
      const wallet = wallets[0];
      if (!wallet) {
        throw new Error("No wallet found");
      }
      
      
      // Switch to correct chain if needed
      await wallet.switchChain(mantleSepolia.id);
      
      // Get the provider from Privy wallet
      const provider = await wallet.getEthereumProvider();
      
      // Calculate total price
      const totalPrice = parseEther(item.price) * BigInt(quantity);
      
      // Use purchasePremiumVirtualTree for premium virtual trees
      // This function adds trees to virtualTreeCount (NOT realTrees)
      const data = encodeFunctionData({
        abi: LUMAROOTS_ABI,
        functionName: "purchasePremiumVirtualTree",
        args: [BigInt(quantity)],
      });
      
      const hash = await provider.request({
        method: "eth_sendTransaction",
        params: [{
          from: address,
          to: LUMAROOTS_ADDRESS,
          data: data,
          value: `0x${totalPrice.toString(16)}`, // MNT amount in hex
        }],
      }) as string;
      
      setTxHash(hash);
      setIsPurchasing(false);
      setIsConfirming(true);
      
      // Wait a bit for confirmation (simplified for demo)
      // In production, use useWaitForTransactionReceipt
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Record the purchase
      recordPurchase(item.id, quantity);
      
      setIsConfirming(false);
      setIsSuccess(true);
      
    } catch (err) {
      // Error: Purchase error:", err);
      setError(err instanceof Error ? err : new Error("Failed to purchase item"));
      setIsPurchasing(false);
      setIsConfirming(false);
    }
  }, [isConnected, address, wallets, canPurchase, hasEnoughBalance, recordPurchase]);
  
  return {
    isLoading: isPurchasing || isConfirming,
    isPurchasing,
    isConfirming,
    isSuccess,
    error,
    txHash,
    getDailyPurchaseCount,
    canPurchase,
    getRemainingPurchases,
    mntBalance,
    hasEnoughBalance,
    purchaseItem,
    reset,
  };
}
