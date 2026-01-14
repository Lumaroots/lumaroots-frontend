import { useCallback } from "react";

// Mantle Sepolia network params for MetaMask
const MANTLE_SEPOLIA_PARAMS = {
  chainId: "0x138b", // 5003 in hex (lowercase for compatibility)
  chainName: "Mantle Sepolia Testnet",
  nativeCurrency: {
    name: "MNT",
    symbol: "MNT",
    decimals: 18,
  },
  rpcUrls: ["https://rpc.sepolia.mantle.xyz"],
  blockExplorerUrls: ["https://sepolia.mantlescan.xyz"],
};

export function useAddMantleNetwork() {
  const addNetwork = useCallback(async () => {
    if (!window.ethereum) {
      throw new Error("MetaMask not installed");
    }

    try {
      // Try to switch to Mantle Sepolia
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: MANTLE_SEPOLIA_PARAMS.chainId }],
      });
    } catch (switchError: unknown) {
      // Chain not added yet, add it
      const error = switchError as { code?: number };
      if (error.code === 4902) {
        await window.ethereum.request({
          method: "wallet_addEthereumChain",
          params: [MANTLE_SEPOLIA_PARAMS],
        });
      } else {
        throw switchError;
      }
    }
  }, []);

  const switchToMantle = useCallback(async (): Promise<boolean> => {
    if (!window.ethereum) {
      console.error("MetaMask not installed");
      return false;
    }

    try {
      // First try to switch
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: MANTLE_SEPOLIA_PARAMS.chainId }],
      });
      
      // Verify the switch was successful
      const currentChainId = await window.ethereum.request({ method: 'eth_chainId' });
      return currentChainId?.toLowerCase() === MANTLE_SEPOLIA_PARAMS.chainId.toLowerCase();
    } catch (switchError: unknown) {
      const error = switchError as { code?: number };
      if (error.code === 4902) {
        // Network not added, add it first
        try {
          await window.ethereum.request({
            method: "wallet_addEthereumChain",
            params: [MANTLE_SEPOLIA_PARAMS],
          });
          // Verify after adding
          const currentChainId = await window.ethereum.request({ method: 'eth_chainId' });
          return currentChainId?.toLowerCase() === MANTLE_SEPOLIA_PARAMS.chainId.toLowerCase();
        } catch (addError) {
          console.error("Failed to add network:", addError);
          return false;
        }
      }
      console.error("Failed to switch network:", switchError);
      return false;
    }
  }, []);

  return { addNetwork, switchToMantle, targetChainId: MANTLE_SEPOLIA_PARAMS.chainId };
}
