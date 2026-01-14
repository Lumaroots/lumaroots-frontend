/* eslint-disable @typescript-eslint/no-explicit-any */
import { http, createConfig } from 'wagmi'

// Define Mantle Sepolia chain
export const mantleSepolia = {
  id: 5003,
  name: 'Mantle Sepolia Testnet',
  nativeCurrency: {
    decimals: 18,
    name: 'MNT',
    symbol: 'MNT',
  },
  rpcUrls: {
    default: {
      http: ['https://rpc.sepolia.mantle.xyz'],
    },
  },
  blockExplorers: {
    default: {
      name: 'Mantle Sepolia Explorer',
      url: 'https://sepolia.mantlescan.xyz',
    },
  },
  testnet: true,
} as const

// Type cast needed due to viem version conflict between @privy-io/react-auth and wagmi
export const config = createConfig({
  chains: [mantleSepolia] as any,
  connectors: [],
  transports: {
    [mantleSepolia.id]: http('https://rpc.sepolia.mantle.xyz'),
  },
} as any)
