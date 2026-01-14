import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useWallets } from '@privy-io/react-auth';
import { useBalance } from 'wagmi';
import { formatUnits } from 'viem';
import { getFaucetStatusAPI, claimFaucetAPI, type FaucetClaimStatus } from '@/lib/api';
import { useWalletSignature } from './useWalletSignature';
import { mantleSepolia } from '@/config/wagmi/config';

// Minimum balance threshold to show "Claim Gas" button (in MNT)
const LOW_BALANCE_THRESHOLD = 0.01;

export function useFaucet() {
  const { wallets } = useWallets();
  const walletAddress = wallets[0]?.address;
  const { signForAction, isSigning } = useWalletSignature();
  const queryClient = useQueryClient();

  // Get wallet MNT balance
  const { 
    data: balanceData, 
    isLoading: isLoadingBalance,
    refetch: refetchBalance 
  } = useBalance({
    address: walletAddress as `0x${string}` | undefined,
    chainId: mantleSepolia.id,
  });

  // Check faucet claim status
  const { 
    data: faucetStatus, 
    isLoading: isLoadingStatus,
    refetch: refetchStatus 
  } = useQuery({
    queryKey: ['faucet-status', walletAddress],
    queryFn: async (): Promise<FaucetClaimStatus | null> => {
      if (!walletAddress) return null;
      const response = await getFaucetStatusAPI(walletAddress);
      if (response.success && response.data) {
        return response.data;
      }
      return null;
    },
    enabled: !!walletAddress,
    staleTime: 30 * 1000, // 30 seconds
  });

  // Claim faucet mutation
  const claimMutation = useMutation({
    mutationFn: async () => {
      if (!walletAddress) {
        throw new Error('Wallet not connected');
      }

      // Sign message for verification
      const signedData = await signForAction('claim-faucet');
      if (!signedData) {
        throw new Error('Failed to sign message');
      }

      // Call API
      const response = await claimFaucetAPI(signedData);
      if (!response.success) {
        throw new Error(response.error || 'Failed to claim gas');
      }

      return response.data;
    },
    onSuccess: () => {
      // Invalidate queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['faucet-status', walletAddress] });
      // Refetch balance after a short delay (wait for transaction confirmation)
      setTimeout(() => {
        refetchBalance();
      }, 3000);
    },
  });

  // Calculate states
  const balanceFormatted = balanceData 
    ? formatUnits(balanceData.value, balanceData.decimals) 
    : '0';
  const balance = parseFloat(balanceFormatted);
  const hasLowBalance = balance < LOW_BALANCE_THRESHOLD;
  const hasClaimed = faucetStatus?.claimed ?? false;
  const canClaim = !hasClaimed && hasLowBalance && !!walletAddress;
  const claimAmount = faucetStatus?.claimAmount || '10';

  return {
    // Balance info
    balance,
    balanceFormatted,
    symbol: balanceData?.symbol || 'MNT',
    hasLowBalance,
    isLoadingBalance,
    
    // Faucet status
    hasClaimed,
    claimedAt: faucetStatus?.claimedAt,
    claimTxHash: faucetStatus?.txHash,
    claimAmount,
    canClaim,
    isLoadingStatus,
    
    // Claim action
    claim: claimMutation.mutateAsync,
    isClaiming: claimMutation.isPending || isSigning,
    claimError: claimMutation.error?.message,
    lastClaimResult: claimMutation.data,
    
    // Utilities
    refetchBalance,
    refetchStatus,
    walletAddress,
  };
}
