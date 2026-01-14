/**
 * Network Configuration
 * 
 * Centralized config for all supported networks.
 * Easy to switch between testnet/mainnet or add multi-chain support.
 */

export interface NetworkConfig {
  id: number;
  name: string;
  displayName: string; // Short name for UI
  nativeCurrency: {
    name: string;
    symbol: string;
    decimals: number;
  };
  rpcUrl: string;
  blockExplorer: {
    name: string;
    url: string;
  };
  isTestnet: boolean;
  faucetUrl?: string; // Only for testnets
  chainlistUrl?: string;
  // Contract addresses for this network
  contracts: {
    lumaRoots: `0x${string}`;
    lumaRootsImplementation?: `0x${string}`;
    priceFeed?: `0x${string}`;
  };
}

// ============================================
// NETWORK DEFINITIONS
// ============================================

export const mantleSepolia: NetworkConfig = {
  id: 5003,
  name: 'Mantle Sepolia Testnet',
  displayName: 'Mantle', // Clean name for UI
  nativeCurrency: {
    name: 'Mantle',
    symbol: 'MNT',
    decimals: 18,
  },
  rpcUrl: 'https://rpc.sepolia.mantle.xyz',
  blockExplorer: {
    name: 'Mantle Explorer',
    url: 'https://sepolia.mantlescan.xyz',
  },
  isTestnet: true,
  faucetUrl: 'https://faucet.sepolia.mantle.xyz/',
  chainlistUrl: 'https://chainlist.org/chain/5003',
  contracts: {
    lumaRoots: '0xCc6DD86FcFbfbBB8FAC43683eb1eE2a3a1d038B9',
    lumaRootsImplementation: '0x7Ae2c5D5d539650e7efd45DEeACFFB8FC049529c',
    priceFeed: '0x0285e31736575A9608d58994BF8a6F7D21BE750e',
  },
};

export const mantleMainnet: NetworkConfig = {
  id: 5000,
  name: 'Mantle',
  displayName: 'Mantle',
  nativeCurrency: {
    name: 'Mantle',
    symbol: 'MNT',
    decimals: 18,
  },
  rpcUrl: 'https://rpc.mantle.xyz',
  blockExplorer: {
    name: 'Mantle Explorer',
    url: 'https://mantlescan.xyz',
  },
  isTestnet: false,
  chainlistUrl: 'https://chainlist.org/chain/5000',
  contracts: {
    // TODO: Deploy to mainnet and update these
    lumaRoots: '0x0000000000000000000000000000000000000000',
  },
};

// ============================================
// ACTIVE NETWORK CONFIGURATION
// ============================================

// Change this to switch networks globally
// In production, this could be controlled by env var
const ACTIVE_NETWORK_ID = import.meta.env.VITE_NETWORK_ID 
  ? parseInt(import.meta.env.VITE_NETWORK_ID) 
  : 5003; // Default to Mantle Sepolia

// All supported networks
export const SUPPORTED_NETWORKS: Record<number, NetworkConfig> = {
  [mantleSepolia.id]: mantleSepolia,
  [mantleMainnet.id]: mantleMainnet,
};

// Get the currently active network
export const ACTIVE_NETWORK: NetworkConfig = 
  SUPPORTED_NETWORKS[ACTIVE_NETWORK_ID] || mantleSepolia;

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Get network config by chain ID
 */
export function getNetworkById(chainId: number): NetworkConfig | undefined {
  return SUPPORTED_NETWORKS[chainId];
}

/**
 * Check if a chain ID is supported
 */
export function isSupportedNetwork(chainId: number): boolean {
  return chainId in SUPPORTED_NETWORKS;
}

/**
 * Get block explorer URL for an address
 */
export function getAddressExplorerUrl(address: string, chainId?: number): string {
  const network = chainId ? getNetworkById(chainId) : ACTIVE_NETWORK;
  return `${network?.blockExplorer.url || ACTIVE_NETWORK.blockExplorer.url}/address/${address}`;
}

/**
 * Get block explorer URL for a transaction
 */
export function getTxExplorerUrl(txHash: string, chainId?: number): string {
  const network = chainId ? getNetworkById(chainId) : ACTIVE_NETWORK;
  return `${network?.blockExplorer.url || ACTIVE_NETWORK.blockExplorer.url}/tx/${txHash}`;
}

/**
 * Get the LumaRoots contract address for active network
 */
export function getLumaRootsAddress(): `0x${string}` {
  return ACTIVE_NETWORK.contracts.lumaRoots;
}

/**
 * Check if current network is testnet
 */
export function isTestnet(): boolean {
  return ACTIVE_NETWORK.isTestnet;
}
