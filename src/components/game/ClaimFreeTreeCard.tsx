import { useState, useEffect, useCallback } from "react";
import { createPortal } from 'react-dom';
import { useClaimFreeTree } from "../../hooks/useClaimFreeTree";
import { useFaucet } from "../../hooks/useFaucet";
import { usePrivy } from "@privy-io/react-auth";
import { Fuel, Loader2, Check, TreeDeciduous, Droplets, Star, Gift } from "lucide-react";
import { CelebrationIcon, SeedlingIcon } from "../ui/Icons";

interface ClaimFreeTreeCardProps {
  onSuccess?: () => void;
}

type ClaimStep = 'ready' | 'need-gas' | 'claiming-gas' | 'gas-received' | 'claiming-tree' | 'success';

interface GasClaimPromptProps {
  step: ClaimStep;
  balance: number;
  canClaimGas: boolean;
  claimError?: string;
  onClaimGas: () => void;
  onCancel: () => void;
}

function GasClaimPrompt({
  step,
  balance,
  canClaimGas,
  claimError,
  onClaimGas,
  onCancel,
}: GasClaimPromptProps) {
  const modal = (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-6 z-9999">
      <div className="bg-gray-900 rounded-xl p-6 max-w-sm w-full text-center border border-amber-500/30">
        {step === 'need-gas' && (
          <>
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-amber-500/20 flex items-center justify-center">
              <Fuel className="w-8 h-8 text-amber-400" />
            </div>
            <h4 className="text-xl font-bold text-white mb-2">Gas Needed!</h4>
            <p className="text-gray-400 text-sm mb-4">
              You need a small amount of MNT for gas fees.
              {canClaimGas ? (
                <span className="text-amber-400"> Claim free gas with one click!</span>
              ) : (
                <span className="text-red-400"> You have already claimed your free gas.</span>
              )}
            </p>
            
            <p className="text-xs text-gray-500 mb-4">
              Current balance: <span className="text-white font-mono">{balance.toFixed(6)} MNT</span>
            </p>

            {canClaimGas ? (
              <button
                onClick={onClaimGas}
                className="w-full py-3 px-4 bg-amber-500 hover:bg-amber-600 text-black font-bold rounded-lg transition-all flex items-center justify-center gap-2"
              >
                <Fuel className="w-5 h-5" />
                Claim Free Gas (10 MNT)
              </button>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-gray-400">
                  Get test MNT from the official faucet:
                </p>
                <a
                  href="https://faucet.sepolia.mantle.xyz/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full py-3 px-4 bg-blue-500 hover:bg-blue-600 text-white font-bold rounded-lg transition-all"
                >
                  Open Mantle Faucet
                </a>
              </div>
            )}

            <button
              onClick={onCancel}
              className="mt-3 text-sm text-gray-500 hover:text-gray-400"
            >
              Cancel
            </button>
          </>
        )}

        {step === 'claiming-gas' && (
          <>
            <Loader2 className="w-16 h-16 mx-auto mb-4 text-amber-400 animate-spin" />
            <h4 className="text-xl font-bold text-white mb-2">Claiming Gas...</h4>
            <p className="text-gray-400 text-sm">
              Please sign the message in your wallet to claim free gas.
            </p>
          </>
        )}

        {step === 'gas-received' && (
          <>
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-500/20 flex items-center justify-center">
              <Check className="w-8 h-8 text-green-400" />
            </div>
            <h4 className="text-xl font-bold text-white mb-2">Gas Received!</h4>
            <p className="text-gray-400 text-sm mb-2">
              You received 10 MNT for gas fees.
            </p>
            <p className="text-green-400 text-sm animate-pulse">
              Now claiming your free tree...
            </p>
          </>
        )}

        {step === 'claiming-tree' && (
          <>
            <Loader2 className="w-16 h-16 mx-auto mb-4 text-green-400 animate-spin" />
            <h4 className="text-xl font-bold text-white mb-2">Planting Your Tree...</h4>
            <p className="text-gray-400 text-sm">
              Please confirm the transaction in your wallet.
            </p>
          </>
        )}

        {claimError && (
          <div className="mt-4 p-3 bg-red-500/20 border border-red-500/30 rounded-lg">
            <p className="text-red-400 text-sm">{claimError}</p>
          </div>
        )}
      </div>
    </div>
  );

  if (typeof document === 'undefined') return modal;
  return createPortal(modal, document.body);
}

export function ClaimFreeTreeCard({ onSuccess }: ClaimFreeTreeCardProps) {
  const { authenticated, login } = usePrivy();
  const {
    hasClaimed,
    isLoading,
    isClaiming,
    isConfirming,
    isSuccess,
    error,
    claimFreeTree,
  } = useClaimFreeTree();

  const {
    balance,
    hasClaimed: hasClaimedGas,
    canClaim: canClaimGas,
    claim: claimGas,
    isClaiming: isClaimingGas,
    claimError,
    refetchBalance,
  } = useFaucet();

  const [step, setStep] = useState<ClaimStep>('ready');
  const [showGasPrompt, setShowGasPrompt] = useState(false);

  const MIN_GAS_FOR_MINT = 0.001;
  const hasEnoughGas = balance >= MIN_GAS_FOR_MINT;

  const handleClaimTree = useCallback(async () => {
    setStep('claiming-tree');
    setShowGasPrompt(false);
    await claimFreeTree();
  }, [claimFreeTree]);

  useEffect(() => {
    if (isSuccess && onSuccess) {
      const timer = setTimeout(onSuccess, 1500);
      return () => clearTimeout(timer);
    }
  }, [isSuccess, onSuccess]);

  useEffect(() => {
    if (step === 'gas-received' && hasEnoughGas) {
      const timer = setTimeout(() => {
        handleClaimTree();
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [step, hasEnoughGas, handleClaimTree]);

  const handleClaimClick = async () => {
    if (!hasEnoughGas && canClaimGas) {
      setShowGasPrompt(true);
      setStep('need-gas');
    } else if (!hasEnoughGas && hasClaimedGas) {
      setShowGasPrompt(true);
      setStep('need-gas');
    } else {
      handleClaimTree();
    }
  };

  const handleClaimGas = async () => {
    try {
      setStep('claiming-gas');
      await claimGas();
      setStep('gas-received');
      setTimeout(() => {
        refetchBalance();
      }, 2000);
    } catch (err) {
      console.error('Failed to claim gas:', err);
      setStep('need-gas');
    }
  };

  if (hasClaimed && !isSuccess) {
    return null;
  }

  if (isSuccess) {
    return (
      <div className="bg-linear-to-br from-green-500 to-emerald-600 rounded-2xl shadow-xl p-6 text-white text-center">
        <div className="flex justify-center mb-4">
          <CelebrationIcon size={64} className="animate-bounce" />
        </div>
        <h3 className="text-2xl font-bold mb-2">Welcome to LumaRoots!</h3>
        <p className="text-green-100">
          Your free starter tree has been planted! Start watering daily to earn ROOTS.
        </p>
      </div>
    );
  }

  return (
    <div className="relative bg-linear-to-br from-green-500 via-emerald-500 to-teal-500 rounded-2xl shadow-xl p-6 text-white overflow-visible">
      {showGasPrompt && (
        <GasClaimPrompt
          step={step}
          balance={balance}
          canClaimGas={canClaimGas}
          claimError={claimError}
          onClaimGas={handleClaimGas}
          onCancel={() => setShowGasPrompt(false)}
        />
      )}
      
      <div className="flex flex-col md:flex-row items-center gap-6">
        <div className="shrink-0">
          <div className="w-32 h-32 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
            <SeedlingIcon size={72} className="animate-bounce text-white" />
          </div>
        </div>

        <div className="flex-1 text-center md:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/20 rounded-full text-sm font-semibold mb-3">
            <Gift className="w-4 h-4" />
            Free Starter Tree
          </div>
          <h3 className="text-2xl md:text-3xl font-bold mb-2">
            Start Your Forest Journey!
          </h3>
          <p className="text-white/90 mb-4">
            Claim your free virtual tree and begin growing your forest. 
            Water daily to earn ROOTS and expand your collection!
          </p>

          <div className="flex flex-wrap gap-3 mb-4 justify-center md:justify-start">
            <div className="flex items-center gap-1 bg-white/10 px-3 py-1 rounded-full text-sm">
              <Droplets className="w-4 h-4" />
              Daily Watering
            </div>
            <div className="flex items-center gap-1 bg-white/10 px-3 py-1 rounded-full text-sm">
              <Star className="w-4 h-4" />
              Earn ROOTS
            </div>
            <div className="flex items-center gap-1 bg-white/10 px-3 py-1 rounded-full text-sm">
              <TreeDeciduous className="w-4 h-4" />
              Grow Forest
            </div>
          </div>

          {!authenticated ? (
            <button
              onClick={login}
              className="w-full md:w-auto px-8 py-3 bg-white text-green-600 rounded-xl font-bold hover:bg-white/90 transition-all hover:scale-105 shadow-lg"
            >
              Login to Claim
            </button>
          ) : isLoading ? (
            <div className="w-full md:w-auto px-8 py-3 bg-white/50 text-white rounded-xl font-bold flex items-center justify-center gap-2">
              <Loader2 className="w-5 h-5 animate-spin" />
              Loading...
            </div>
          ) : (
            <button
              onClick={handleClaimClick}
              disabled={isClaiming || isConfirming || isClaimingGas}
              className="w-full md:w-auto px-8 py-3 bg-white text-green-600 rounded-xl font-bold hover:bg-white/90 transition-all hover:scale-105 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2"
            >
              {isClaiming || step === 'claiming-tree' ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Planting...
                </>
              ) : isConfirming ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Confirming...
                </>
              ) : (
                <>
                  <TreeDeciduous className="w-5 h-5" />
                  Claim Free Tree
                </>
              )}
            </button>
          )}

          {error && (
            <div className="mt-3 p-2 bg-red-500/20 border border-red-300/30 rounded-lg text-sm">
              {error.message}
            </div>
          )}

          {authenticated && !isLoading && (
            <div className="mt-3 flex items-center justify-center md:justify-start gap-2 text-xs text-white/60">
              <Fuel className="w-3 h-3" />
              {hasEnoughGas ? (
                <span className="text-green-200">Ready to claim</span>
              ) : canClaimGas ? (
                <span className="text-amber-200">Free gas available - claim with one click!</span>
              ) : (
                <span className="text-amber-200">Low gas balance</span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
