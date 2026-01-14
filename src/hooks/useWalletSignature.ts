import { usePrivy, useWallets } from '@privy-io/react-auth';
import { useState } from 'react';

export interface SignedData {
  message: string;
  signature: string;
  walletAddress: string;
}

export function useWalletSignature() {
  const { signMessage } = usePrivy();
  const { wallets } = useWallets();
  const [isSigning, setIsSigning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Sign a message for backend verification
   * Supports both embedded (Privy) and external (MetaMask, etc.) wallets
   * @param action - Action description (e.g., "Plant tree", "Donate")
   * @returns Signed data with message, signature, and wallet address
   */
  const signForAction = async (action: string): Promise<SignedData> => {
    setError(null);

    // Get active wallet
    const wallet = wallets[0];
    if (!wallet?.address) {
      const error = 'Wallet not connected. Please connect your wallet first.';
      setError(error);
      throw new Error(error);
    }

    const isEmbeddedWallet = wallet.walletClientType === 'privy';
    const walletAddress = wallet.address;

    try {
      setIsSigning(true);

      // Generate message with exact format expected by backend
      const timestamp = Date.now();
      const message = `${action} for LumaRoots\nWallet: ${walletAddress}\nTimestamp: ${timestamp}`;


      let signature: string;

      if (isEmbeddedWallet) {
        // Use Privy signMessage for embedded wallet
        const signResult = await signMessage({ message });
        if (!signResult || !signResult.signature) {
          throw new Error('Signature request was rejected or failed');
        }
        signature = signResult.signature;
      } else {
        // Use provider's personal_sign for external wallets (MetaMask, etc.)
        const provider = await wallet.getEthereumProvider();
        signature = await provider.request({
          method: 'personal_sign',
          params: [message, walletAddress],
        }) as string;

        if (!signature) {
          throw new Error('Signature request was rejected or failed');
        }
      }


      return {
        message,
        signature,
        walletAddress,
      };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to sign message';
      
      // Handle user rejection gracefully
      if (errorMessage.includes('rejected') || errorMessage.includes('denied') || errorMessage.includes('User rejected')) {
        setError('Signature request was cancelled. Please try again.');
      } else {
        setError(errorMessage);
      }

      // Signature failed
      throw err;
    } finally {
      setIsSigning(false);
    }
  };

  /**
   * Clear error state
   */
  const clearError = () => setError(null);

  return {
    signForAction,
    isSigning,
    error,
    clearError,
  };
}
