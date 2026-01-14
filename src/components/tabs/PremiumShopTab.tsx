/**
 * Premium Shop Tab
 * Micro-transactions for virtual Mantle Trees using MNT
 */

import { useState } from "react";
import { usePrivy } from "@privy-io/react-auth";
import { usePremiumShop } from "../../hooks/usePremiumShop";
import { getAvailableItems, getRarityColor, getRarityBgColor, type ShopItem } from "../../config/shop";
import { 
  TreeIcon, 
  ShopIcon, 
  CheckIcon, 
  WarningIcon, 
  SparkleIcon,
  CoinIcon,
  InfoIcon,
} from "../ui/Icons";

interface PremiumShopTabProps {
  onSuccess?: () => void;
}

export function PremiumShopTab({ onSuccess }: PremiumShopTabProps) {
  const { authenticated, login } = usePrivy();
  const {
    isPurchasing,
    isConfirming,
    isSuccess,
    error,
    txHash,
    mntBalance,
    getDailyPurchaseCount,
    getRemainingPurchases,
    hasEnoughBalance,
    purchaseItem,
    reset,
  } = usePremiumShop();
  
  const [quantity, setQuantity] = useState(1);
  const [showSuccess, setShowSuccess] = useState(false);
  
  const availableItems = getAvailableItems();
  const mantleTreeItem = availableItems.find(item => item.id === 1);
  
  // Handle successful purchase
  if (isSuccess && !showSuccess) {
    setShowSuccess(true);
    setTimeout(() => {
      reset();
      setShowSuccess(false);
      setQuantity(1);
      onSuccess?.();
    }, 3000);
  }
  
  const handlePurchase = async (item: ShopItem) => {
    if (!authenticated) {
      login();
      return;
    }
    await purchaseItem(item, quantity);
  };
  
  const remaining = mantleTreeItem ? getRemainingPurchases(mantleTreeItem) : 0;
  const maxQuantity = Math.min(5, remaining);
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-linear-to-r from-purple-500 to-indigo-600 rounded-2xl p-6 text-white">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
            <ShopIcon size={28} className="text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">Premium Shop</h2>
            <p className="text-purple-100 text-sm">Micro-transactions with MNT</p>
          </div>
        </div>
        
        {/* Balance Display */}
        {authenticated && mntBalance && (
          <div className="mt-4 bg-white/10 rounded-xl p-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CoinIcon size={20} className="text-yellow-300" />
              <span className="text-purple-100">Your Balance</span>
            </div>
            <span className="font-bold text-lg">{mntBalance} MNT</span>
          </div>
        )}
      </div>
      
      {/* Info Banner */}
      <div className="bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <InfoIcon size={20} className="text-blue-500 shrink-0 mt-0.5" />
          <div className="text-sm text-blue-700 dark:text-blue-300">
            <p className="font-medium mb-1">Virtual Mantle Trees</p>
            <p className="text-blue-600 dark:text-blue-400">
              Purchase virtual trees using MNT to grow your digital forest. 
              These trees are displayed in your garden and support the Mantle ecosystem.
            </p>
          </div>
        </div>
      </div>
      
      {/* Mantle Tree Item */}
      {mantleTreeItem && (
        <div className={`rounded-2xl border-2 overflow-hidden ${getRarityBgColor(mantleTreeItem.rarity)} border-gray-200 dark:border-gray-700`}>
          {/* Item Header */}
          <div className="p-5">
            <div className="flex items-start gap-4">
              {/* Icon */}
              <div className="w-20 h-20 bg-linear-to-br from-emerald-400 to-teal-500 rounded-2xl flex items-center justify-center shadow-lg">
                <TreeIcon size={48} className="text-white" />
              </div>
              
              {/* Info */}
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                    {mantleTreeItem.name}
                  </h3>
                  <span className={`text-xs font-medium uppercase ${getRarityColor(mantleTreeItem.rarity)}`}>
                    {mantleTreeItem.rarity}
                  </span>
                </div>
                <p className="text-gray-600 dark:text-gray-400 text-sm mb-3">
                  {mantleTreeItem.description}
                </p>
                
                {/* Price */}
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1">
                    <CoinIcon size={18} className="text-yellow-500" />
                    <span className="text-2xl font-bold text-gray-900 dark:text-white">
                      {mantleTreeItem.price}
                    </span>
                    <span className="text-gray-500 dark:text-gray-400">MNT</span>
                  </div>
                  
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    per tree
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Purchase Section */}
          <div className="bg-white/50 dark:bg-gray-800/50 p-5 border-t border-gray-200 dark:border-gray-700">
            {/* Daily Limit */}
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm text-gray-600 dark:text-gray-400">
                Daily Limit
              </span>
              <div className="flex items-center gap-2">
                <div className="flex gap-1">
                  {[...Array(mantleTreeItem.maxPerDay)].map((_, i) => (
                    <div 
                      key={i}
                      className={`w-3 h-3 rounded-full ${
                        i < getDailyPurchaseCount(mantleTreeItem.id)
                          ? 'bg-emerald-500'
                          : 'bg-gray-300 dark:bg-gray-600'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {remaining} / {mantleTreeItem.maxPerDay} left
                </span>
              </div>
            </div>
            
            {/* Quantity Selector */}
            {remaining > 0 && (
              <div className="flex items-center gap-3 mb-4">
                <span className="text-sm text-gray-600 dark:text-gray-400">Quantity:</span>
                <div className="flex items-center bg-gray-100 dark:bg-gray-700 rounded-lg">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                    className="px-3 py-2 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-l-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    −
                  </button>
                  <span className="px-4 py-2 font-bold text-gray-900 dark:text-white min-w-10 text-center">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(Math.min(maxQuantity, quantity + 1))}
                    disabled={quantity >= maxQuantity}
                    className="px-3 py-2 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-r-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    +
                  </button>
                </div>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  = {(parseFloat(mantleTreeItem.price) * quantity).toFixed(3)} MNT
                </span>
              </div>
            )}
            
            {/* Error Message */}
            {error && (
              <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg flex items-center gap-2">
                <WarningIcon size={18} className="text-red-500" />
                <span className="text-sm text-red-700 dark:text-red-300">{error.message}</span>
              </div>
            )}
            
            {/* Success Message */}
            {showSuccess && (
              <div className="mb-4 p-3 bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-800 rounded-lg flex items-center gap-2">
                <CheckIcon size={18} className="text-emerald-500" />
                <span className="text-sm text-emerald-700 dark:text-emerald-300">
                  Successfully purchased {quantity} Mantle Tree{quantity > 1 ? 's' : ''}! 🌳
                </span>
              </div>
            )}
            
            {/* Transaction Hash */}
            {txHash && !showSuccess && (
              <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 rounded-lg">
                <p className="text-xs text-blue-600 dark:text-blue-400 break-all">
                  TX: {txHash.slice(0, 20)}...{txHash.slice(-8)}
                </p>
              </div>
            )}
            
            {/* Purchase Button */}
            {!authenticated ? (
              <button
                onClick={() => login()}
                className="w-full py-3 px-4 bg-linear-to-r from-purple-500 to-indigo-600 text-white font-bold rounded-xl hover:shadow-lg transition-all"
              >
                Connect Wallet to Purchase
              </button>
            ) : remaining <= 0 ? (
              <button
                disabled
                className="w-full py-3 px-4 bg-gray-300 dark:bg-gray-700 text-gray-500 dark:text-gray-400 font-bold rounded-xl cursor-not-allowed"
              >
                Daily Limit Reached
              </button>
            ) : !hasEnoughBalance(mantleTreeItem, quantity) ? (
              <button
                disabled
                className="w-full py-3 px-4 bg-gray-300 dark:bg-gray-700 text-gray-500 dark:text-gray-400 font-bold rounded-xl cursor-not-allowed"
              >
                Insufficient MNT Balance
              </button>
            ) : (
              <button
                onClick={() => handlePurchase(mantleTreeItem)}
                disabled={isPurchasing || isConfirming}
                className="w-full py-3 px-4 bg-linear-to-r from-emerald-500 to-teal-500 text-white font-bold rounded-xl hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isPurchasing ? (
                  <>
                    <span className="animate-spin">⏳</span>
                    Confirming in Wallet...
                  </>
                ) : isConfirming ? (
                  <>
                    <span className="animate-pulse">⛓️</span>
                    Processing Transaction...
                  </>
                ) : (
                  <>
                    <SparkleIcon size={20} />
                    Purchase {quantity} Tree{quantity > 1 ? 's' : ''} for {(parseFloat(mantleTreeItem.price) * quantity).toFixed(3)} MNT
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      )}
      
      {/* Coming Soon Items */}
      <div className="mt-6">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
          <SparkleIcon size={20} className="text-purple-500" />
          Coming Soon
        </h3>
        <div className="grid gap-3">
          {[
            { name: 'Golden Mantle Tree', price: '0.005', rarity: 'rare' as const },
            { name: '2x Water Points Booster', price: '0.002', rarity: 'common' as const },
            { name: 'Streak Shield', price: '0.003', rarity: 'rare' as const },
          ].map((item, index) => (
            <div 
              key={index}
              className="p-4 bg-gray-100 dark:bg-gray-800 rounded-xl opacity-60 flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gray-300 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                  <TreeIcon size={20} className="text-gray-400" />
                </div>
                <div>
                  <p className="font-medium text-gray-700 dark:text-gray-300">{item.name}</p>
                  <p className={`text-xs ${getRarityColor(item.rarity)}`}>{item.rarity}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold text-gray-500">{item.price} MNT</p>
                <p className="text-xs text-gray-400">Coming soon</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      {/* Disclaimer */}
      <div className="text-xs text-gray-500 dark:text-gray-400 text-center p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
        <p>
          Virtual Mantle Trees are digital assets on the Mantle Sepolia testnet.
          Purchases support the development of the LumaRoots ecosystem.
        </p>
      </div>
    </div>
  );
}

export default PremiumShopTab;
