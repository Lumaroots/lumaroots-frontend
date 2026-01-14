import { useState } from 'react';
import { Fuel, Check, Loader2, AlertCircle, ExternalLink, Sparkles } from 'lucide-react';
import { useFaucet } from '@/hooks/useFaucet';

interface GasClaimButtonProps {
  /** Compact mode - just show icon button when balance is low */
  compact?: boolean;
  /** Show balance info */
  showBalance?: boolean;
  /** Custom class name */
  className?: string;
}

export function GasClaimButton({ 
  compact = false, 
  showBalance = true,
  className = '' 
}: GasClaimButtonProps) {
  const {
    balance,
    balanceFormatted,
    symbol,
    hasLowBalance,
    hasClaimed,
    canClaim,
    claimAmount,
    claimTxHash,
    claim,
    isClaiming,
    claimError,
    lastClaimResult,
    isLoadingStatus,
  } = useFaucet();

  const [showSuccess, setShowSuccess] = useState(false);

  const handleClaim = async () => {
    try {
      await claim();
      setShowSuccess(true);
      // Hide success message after 5 seconds
      setTimeout(() => setShowSuccess(false), 5000);
    } catch (error) {
      console.error('Failed to claim:', error);
    }
  };

  // Success state after claim
  if (showSuccess && lastClaimResult) {
    return (
      <div className={`bg-green-500/10 border border-green-500/30 rounded-xl p-4 ${className}`}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center">
            <Check className="w-5 h-5 text-green-400" />
          </div>
          <div className="flex-1">
            <p className="text-green-400 font-medium">Gas Claimed Successfully!</p>
            <p className="text-sm text-gray-400">
              {lastClaimResult.amount} {symbol} has been sent to your wallet
            </p>
          </div>
          <a
            href={`https://explorer.sepolia.mantle.xyz/tx/${lastClaimResult.txHash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-green-400 hover:text-green-300 transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>
    );
  }

  // Already claimed state
  if (hasClaimed && !hasLowBalance) {
    if (compact) return null;
    
    return (
      <div className={`bg-gray-800/50 border border-gray-700/50 rounded-xl p-4 ${className}`}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center">
            <Check className="w-5 h-5 text-emerald-400" />
          </div>
          <div className="flex-1">
            <p className="text-gray-300 font-medium">Gas Already Claimed</p>
            {showBalance && (
              <p className="text-sm text-gray-500">
                Balance: {parseFloat(balanceFormatted).toFixed(4)} {symbol}
              </p>
            )}
          </div>
          {claimTxHash && (
            <a
              href={`https://explorer.sepolia.mantle.xyz/tx/${claimTxHash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-500 hover:text-gray-400 transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          )}
        </div>
      </div>
    );
  }

  // Error state
  if (claimError) {
    return (
      <div className={`bg-red-500/10 border border-red-500/30 rounded-xl p-4 ${className}`}>
        <div className="flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-400" />
          <div className="flex-1">
            <p className="text-red-400 font-medium">Claim Failed</p>
            <p className="text-sm text-gray-400">{claimError}</p>
          </div>
        </div>
      </div>
    );
  }

  // Can claim - show claim button
  if (canClaim) {
    if (compact) {
      return (
        <button
          onClick={handleClaim}
          disabled={isClaiming}
          className={`relative group p-2 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 
                     border border-amber-500/30 transition-all ${className}`}
          title={`Claim ${claimAmount} ${symbol} for gas`}
        >
          {isClaiming ? (
            <Loader2 className="w-5 h-5 text-amber-400 animate-spin" />
          ) : (
            <Fuel className="w-5 h-5 text-amber-400" />
          )}
          {/* Pulse indicator */}
          <span className="absolute -top-1 -right-1 w-3 h-3 bg-amber-500 rounded-full animate-pulse" />
        </button>
      );
    }

    return (
      <div className={`bg-linear-to-br from-amber-500/10 to-orange-500/10 
                      border border-amber-500/30 rounded-xl p-4 ${className}`}>
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-full bg-amber-500/20 flex items-center justify-center shrink-0">
            <Fuel className="w-6 h-6 text-amber-400" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="text-amber-400 font-semibold">Free Gas Available!</h3>
              <Sparkles className="w-4 h-4 text-amber-400" />
            </div>
            <p className="text-sm text-gray-400 mb-3">
              New user? Claim <span className="text-amber-400 font-medium">{claimAmount} {symbol}</span> to 
              start planting trees! No wallet setup needed.
            </p>
            
            {showBalance && hasLowBalance && (
              <p className="text-xs text-gray-500 mb-3">
                Current balance: {balance.toFixed(6)} {symbol}
              </p>
            )}

            <button
              onClick={handleClaim}
              disabled={isClaiming || isLoadingStatus}
              className="w-full py-2.5 px-4 bg-amber-500 hover:bg-amber-600 
                       text-black font-semibold rounded-lg transition-all
                       disabled:opacity-50 disabled:cursor-not-allowed
                       flex items-center justify-center gap-2"
            >
              {isClaiming ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Claiming Gas...</span>
                </>
              ) : (
                <>
                  <Fuel className="w-4 h-4" />
                  <span>Claim Free Gas</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Has enough balance - show balance info only
  if (showBalance && !compact && balance > 0) {
    return (
      <div className={`bg-gray-800/30 border border-gray-700/30 rounded-xl p-3 ${className}`}>
        <div className="flex items-center gap-2">
          <Fuel className="w-4 h-4 text-gray-500" />
          <span className="text-sm text-gray-400">
            Gas: <span className="text-gray-300 font-medium">{parseFloat(balanceFormatted).toFixed(4)} {symbol}</span>
          </span>
        </div>
      </div>
    );
  }

  return null;
}

/**
 * Inline gas indicator - shows in header/navbar
 */
export function GasIndicator() {
  const { balance, symbol, hasLowBalance, canClaim } = useFaucet();

  if (canClaim) {
    return (
      <div className="flex items-center gap-1.5 text-amber-400">
        <Fuel className="w-4 h-4" />
        <span className="text-xs font-medium">Claim Gas</span>
        <span className="w-2 h-2 bg-amber-500 rounded-full animate-pulse" />
      </div>
    );
  }

  if (hasLowBalance) {
    return (
      <div className="flex items-center gap-1.5 text-amber-400">
        <Fuel className="w-4 h-4" />
        <span className="text-xs">Low Gas</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1.5 text-gray-400">
      <Fuel className="w-4 h-4" />
      <span className="text-xs">{balance.toFixed(3)} {symbol}</span>
    </div>
  );
}
