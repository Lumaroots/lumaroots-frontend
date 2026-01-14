import { useState, useEffect, useCallback } from 'react';
import { useWaitForTransactionReceipt } from 'wagmi';
import { usePrivy } from '@privy-io/react-auth';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from '@/components/ui/Button';
import { Confetti } from '@/components/ui/Confetti';
import { usePurchaseTree } from '@/hooks/usePurchaseTreeUnified';
import { formatEther } from 'viem';
import { overlayVariants, modalVariants } from '@/lib/animations';
import { TreeIcon, CelebrationIcon, GlobeIcon, HeartIcon, SeedlingIcon, WalletFoxIcon, WarningIcon, CloseIcon, CheckIcon, LockIcon } from '@/components/ui/Icons';

interface DonationModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedSpeciesId: number;
  selectedSpeciesName: string;
  selectedProjectId?: number;
  selectedProjectName?: string;
  donationAmount: string; // Price in EUR (e.g., "15.00") - TOTAL for all trees
  treeQuantity?: number; // Number of trees to purchase (default: 1)
  onSuccess?: () => void; // Callback when purchase is successful (to refresh NFTs)
  onNavigateToGarden?: () => void; // Navigate to garden tab after success
}

type PlantingStep = 'idle' | 'calculating' | 'confirming' | 'pending' | 'success' | 'error';

export function DonationModal({ 
  isOpen, 
  onClose, 
  selectedSpeciesId, 
  selectedSpeciesName,
  selectedProjectId = 1,
  selectedProjectName = "Tree-Nation Project",
  donationAmount,
  treeQuantity = 1,
  onSuccess,
  onNavigateToGarden,
}: DonationModalProps) {
  const { login } = usePrivy();
  
  const [plantingStep, setPlantingStep] = useState<PlantingStep>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [estimatedMnt, setEstimatedMnt] = useState<bigint>(0n);

  const {
    purchaseTree,
    getRequiredMnt,
    isPending,
    error,
    txHash,
    reset,
    walletType,
    isReady,
  } = usePurchaseTree();

  // Convert donation amount to EUR cents
  const priceEURCents = Math.round(parseFloat(donationAmount) * 100);

  // Calculate MNT estimate
  useEffect(() => {
    const fetchEstimate = async () => {
      try {
        const mnt = await getRequiredMnt(priceEURCents);
        setEstimatedMnt(mnt);
      } catch (err) {
        console.error('Failed to get MNT estimate:', err);
        // Fallback: 1 EUR = 2 MNT
        setEstimatedMnt(BigInt(priceEURCents) * 2n * 10n ** 16n);
      }
    };
    if (isOpen && priceEURCents > 0) {
      fetchEstimate();
    }
  }, [priceEURCents, getRequiredMnt, isOpen]);

  // Transaction receipt
  const { isSuccess: isConfirmed } = useWaitForTransactionReceipt({
    hash: txHash as `0x${string}` | undefined,
  });

  // Track transaction states
  useEffect(() => {
    if (txHash) setPlantingStep('pending');
  }, [txHash]);

  useEffect(() => {
    if (isPending) setPlantingStep('confirming');
  }, [isPending]);

  useEffect(() => {
    if (isConfirmed) {
      setPlantingStep('success');
      // Dispatch custom event so GardenTab can refetch NFTs
      // Backend typically takes 5-15 seconds to process purchase
      const dispatchRefetch = () => {
        window.dispatchEvent(new CustomEvent('purchaseSuccess'));
      };
      // First refetch after 5 seconds
      setTimeout(dispatchRefetch, 5000);
      // Second refetch after 15 seconds (in case backend was slow)
      setTimeout(dispatchRefetch, 15000);
      // Also call onSuccess callback if provided
      if (onSuccess) {
        setTimeout(() => onSuccess(), 5000);
        setTimeout(() => onSuccess(), 15000);
      }
    }
  }, [isConfirmed, onSuccess]);

  useEffect(() => {
      if (error) {
      setErrorMessage(error.message || 'Transaction failed');
      setPlantingStep('error');
    }
  }, [error]);

  // Handle donation - now works with both embedded and external wallets
  const handleDonate = useCallback(async () => {
    // If no wallet, prompt login
    if (!isReady) {
      login();
      return;
    }

    try {
      setPlantingStep('calculating');
      setErrorMessage('');

      // The purchaseTree function handles network switching internally for embedded wallets
      const hash = await purchaseTree({
        speciesId: selectedSpeciesId,
        projectId: selectedProjectId,
        priceEUR: priceEURCents,
        quantity: treeQuantity,
        speciesName: selectedSpeciesName,
      });

      if (hash) {
        // Transaction submitted successfully
      }
    } catch (err) {
      console.error('Purchase failed:', err);
      setErrorMessage(err instanceof Error ? err.message : 'Purchase failed');
      setPlantingStep('error');
    }
  }, [isReady, login, purchaseTree, selectedSpeciesId, selectedSpeciesName, selectedProjectId, priceEURCents, treeQuantity]);

  // Reset and close
  const handleClose = useCallback(() => {
    setPlantingStep('idle');
    setErrorMessage('');
    reset();
    onClose();
  }, [reset, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          variants={overlayVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
        >
          <motion.div 
            className="bg-white dark:bg-gray-900 rounded-lg p-6 max-w-md w-full max-h-[90vh] overflow-y-auto"
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
        
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-green-800 dark:text-green-400">Plant Real Tree</h2>
          <button 
            onClick={handleClose}
            className="text-gray-500 hover:text-gray-700"
            disabled={plantingStep === 'confirming' || plantingStep === 'pending'}
          >
            <CloseIcon size={24} />
          </button>
        </div>

        {/* Idle State */}
        {plantingStep === 'idle' && (
          <>
            <div className="mb-6 space-y-3">
              <h3 className="font-semibold mb-2">Donation Details</h3>
              <div className="bg-green-50 dark:bg-green-900/30 rounded-lg p-4 space-y-2">
                <p className="text-gray-600 dark:text-gray-400">
                  Species: <span className="font-medium text-gray-900 dark:text-white">{selectedSpeciesName}</span>
                </p>
                <p className="text-gray-600 dark:text-gray-400">
                  Project: <span className="font-medium text-gray-900 dark:text-white">{selectedProjectName}</span>
                </p>
                <hr className="border-green-200 dark:border-green-700" />
                <p className="text-gray-600 dark:text-gray-400">
                  Amount: <span className="font-medium text-gray-900 dark:text-white">EUR {donationAmount}</span>
                </p>
                <p className="text-green-600 dark:text-green-400 font-medium">
                  Total: ~{Number(formatEther(estimatedMnt)).toFixed(4)} MNT
                </p>
            </div>
            </div>

            {/* Wallet Type Info */}
            {isReady && walletType && (
              <div className="mb-4 p-3 bg-purple-50 dark:bg-purple-900/30 border border-purple-200 dark:border-purple-700 rounded-lg">
                <p className="text-sm text-purple-700 dark:text-purple-300 flex items-center gap-2">
                  <LockIcon size={16} /> Using {walletType === 'embedded' ? 'Privy Embedded Wallet' : 'External Wallet (MetaMask)'}
                </p>
              </div>
            )}

            <div className="mb-6">
              <h3 className="font-semibold mb-2">What happens next?</h3>
              <ol className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                <li>1. Your donation will be processed on Mantle blockchain</li>
                <li>2. Backend plants a real tree through Tree-Nation</li>
                <li>3. You receive an NFT certificate of your tree</li>
              </ol>
            </div>

            {isReady ? (
              <Button
                onClick={handleDonate}
                className="w-full bg-green-600 hover:bg-green-700 text-white py-3 flex items-center justify-center gap-2"
              >
                <TreeIcon size={20} /> Donate & Plant Tree
              </Button>
            ) : (
              <Button
                onClick={() => login()}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 flex items-center justify-center gap-2"
              >
                <WalletFoxIcon size={20} /> Connect Wallet to Continue
              </Button>
            )}
          </>
        )}

        {/* Calculating State */}
        {plantingStep === 'calculating' && (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-green-500 border-t-transparent mx-auto mb-4"></div>
            <p className="text-gray-600 dark:text-gray-400">Preparing transaction...</p>
          </div>
        )}

        {/* Confirming State */}
        {plantingStep === 'confirming' && (
          <div className="text-center py-8">
            <div className="text-4xl mb-4"><WalletFoxIcon size={48} className="mx-auto" /></div>
            <h3 className="font-semibold mb-2">Confirm in Wallet</h3>
            <p className="text-gray-600 dark:text-gray-400">Please confirm the transaction in your wallet...</p>
          </div>
        )}

        {/* Pending State */}
        {plantingStep === 'pending' && (
          <div className="text-center py-8">
            <div className="text-4xl mb-4 animate-bounce">...</div>
            <h3 className="font-semibold mb-2">Transaction Pending</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">Waiting for blockchain confirmation...</p>
            {txHash && (
              <a 
                href={`https://sepolia.mantlescan.xyz/tx/${txHash}`}
                target="_blank" 
                rel="noopener noreferrer"
                className="text-blue-500 hover:text-blue-600 text-sm underline"
              >
                View on Mantle Explorer
              </a>
            )}
          </div>
        )}

        {/* Success State */}
        {plantingStep === 'success' && (
          <>
            <Confetti isActive={true} />
            <div className="text-center py-8">
              <div className="text-6xl mb-4 flex justify-center"><CelebrationIcon size={64} /></div>
              <h3 className="font-bold text-2xl text-green-600 dark:text-green-400 mb-2">Tree Planted Successfully!</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-2 flex items-center justify-center gap-1 flex-wrap">
                Thank you for making a difference! <GlobeIcon size={18} /><HeartIcon size={18} />
              </p>
              <p className="text-sm text-amber-600 dark:text-amber-400 mb-4 flex items-center justify-center gap-1">
                <span>⏳</span> Your NFT certificate will be ready in 1-2 minutes. Refresh the page if not visible.
              </p>
              {txHash && (
                <a 
                  href={`https://sepolia.mantlescan.xyz/tx/${txHash}`}
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-blue-500 hover:text-blue-600 text-sm underline block mb-6"
                >
                  View Transaction
                </a>
              )}
              
              {/* Action Buttons */}
              <div className="space-y-3">
                {/* Primary: View Garden/Certificates */}
                {onNavigateToGarden && (
                  <Button
                    onClick={() => {
                      // Navigate to garden with page reload to ensure fresh data
                      window.location.href = '/app#garden';
                    }}
                    className="w-full bg-green-600 hover:bg-green-700 text-white flex items-center justify-center gap-2"
                  >
                    <TreeIcon size={20} /> View My Garden
                  </Button>
                )}
                
                {/* Secondary: Stay to donate more */}
                <Button
                  onClick={handleClose}
                  className={`w-full flex items-center justify-center gap-2 ${onNavigateToGarden 
                    ? 'bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300' 
                    : 'bg-green-600 hover:bg-green-700 text-white'
                  }`}
                >
                  {onNavigateToGarden ? <><SeedlingIcon size={20} /> Plant Another Tree</> : <><CheckIcon size={20} /> Done</>}
                </Button>
              </div>
            </div>
          </>
        )}

        {/* Error State */}
        {plantingStep === 'error' && (
          <div className="text-center py-8">
            <div className="text-4xl mb-4 flex justify-center"><WarningIcon size={48} /></div>
            <h3 className="font-semibold text-red-600 dark:text-red-400 mb-2">Something Went Wrong</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4 text-sm">{errorMessage}</p>
            <div className="flex gap-2">
              <Button
                onClick={() => {
                  setPlantingStep('idle');
                  setErrorMessage('');
                  reset();
                }}
                className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700"
              >
                Try Again
              </Button>
              <Button
                onClick={handleClose}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white"
              >
                Close
              </Button>
            </div>
          </div>
        )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
