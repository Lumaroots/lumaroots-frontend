import "./App.css";
import { PrivyProvider, usePrivy, useWallets } from "@privy-io/react-auth";
import { WagmiProvider, useConnect, useDisconnect } from "wagmi";
import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { LumaRootsGame } from "./components/LumaRootsGameSimple";
import { config, mantleSepolia } from "./config/wagmi/config";
import { useEffect, useRef, useCallback } from "react";
import { TutorialProvider } from "./context";
import { AudioProvider } from "./context/AudioContext";
import { TutorialOverlay } from "./components/tutorial";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 0, // Always consider data stale
      gcTime: 0, // Don't cache (was cacheTime in older versions)
      refetchOnWindowFocus: true,
      retry: 1,
    },
  },
});

// Component to handle network switching and data clearing
function NetworkHandler({ children }: { children: React.ReactNode }) {
  const { authenticated, ready, user } = usePrivy();
  const { wallets } = useWallets();
  const { connectors, connect } = useConnect();
  const { disconnect } = useDisconnect();
  const qc = useQueryClient();
  
  // Track previous user ID and wallet address to detect changes
  const prevUserIdRef = useRef<string | null>(null);
  const prevAddressRef = useRef<string | null>(null);
  
  const currentUserId = user?.id || null;
  const currentAddress = wallets[0]?.address?.toLowerCase() || null;

  // Clear all data helper
  const clearAllData = useCallback(() => {
    qc.invalidateQueries();
    qc.clear();
    qc.removeQueries();
  }, [qc]);

  // Detect USER change (different Google account, etc.)
  useEffect(() => {
    if (ready && authenticated && currentUserId) {
      if (prevUserIdRef.current !== null && prevUserIdRef.current !== currentUserId) {
        // User changed - this is a different account!
        clearAllData();
        disconnect(); // Disconnect old wagmi connections
      }
      prevUserIdRef.current = currentUserId;
    }
  }, [ready, authenticated, currentUserId, clearAllData, disconnect]);

  // Clear all queries when wallet changes
  useEffect(() => {
    if (prevAddressRef.current !== null && prevAddressRef.current !== currentAddress) {
      clearAllData();
    }
    prevAddressRef.current = currentAddress;
  }, [currentAddress, clearAllData]);

  // Clear queries on logout
  useEffect(() => {
    if (ready && !authenticated) {
      clearAllData();
      prevUserIdRef.current = null;
      prevAddressRef.current = null;
    }
  }, [ready, authenticated, clearAllData]);

  // Auto-connect wagmi when user has external wallet
  useEffect(() => {
    const autoConnect = async () => {
      if (!authenticated || !ready) return;

      // Check if user has external wallet (MetaMask, etc.)
      const externalWallet = wallets.find(w => w.walletClientType !== 'privy');
      
      if (externalWallet) {
        // Find injected connector
        const injectedConnector = connectors.find(c => c.id === 'injected');
        if (injectedConnector) {
          try {
            await connect({ connector: injectedConnector });
          } catch (err) {
          }
        }
      }
    };

    autoConnect();
  }, [authenticated, ready, wallets, connectors, connect]);

  // Handle network switching for external wallets
  useEffect(() => {
    const switchToMantle = async () => {
      if (authenticated && ready && window.ethereum) {
        const externalWallet = wallets.find(w => w.walletClientType !== 'privy');
        if (!externalWallet) return;

        try {
          const chainId = await window.ethereum.request({ method: 'eth_chainId' });
          if (chainId?.toLowerCase() !== '0x138b') {
            try {
              await window.ethereum.request({
                method: 'wallet_switchEthereumChain',
                params: [{ chainId: '0x138b' }],
              });
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            } catch (switchError: any) {
              if (switchError.code === 4902) {
                await window.ethereum.request({
                  method: 'wallet_addEthereumChain',
                  params: [{
                    chainId: '0x138b',
                    chainName: 'Mantle Sepolia Testnet',
                    nativeCurrency: { name: 'MNT', symbol: 'MNT', decimals: 18 },
                    rpcUrls: ['https://rpc.sepolia.mantle.xyz'],
                    blockExplorerUrls: ['https://sepolia.mantlescan.xyz'],
                  }],
                });
              }
            }
          }
        } catch (err) {
          console.error('Failed to switch network:', err);
        }
      }
    };

    switchToMantle();
  }, [authenticated, ready, wallets]);

  return <>{children}</>;
}

function AppContent() {
  return (
    <AudioProvider>
      <TutorialProvider>
        <NetworkHandler>
          <LumaRootsGame />
          <TutorialOverlay />
        </NetworkHandler>
      </TutorialProvider>
    </AudioProvider>
  );
}

function App() {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <PrivyProvider
          appId={import.meta.env.VITE_PRIVY_APP_ID}
          config={{
            loginMethods: ["wallet", "google", "email"],
            defaultChain: mantleSepolia,
            supportedChains: [mantleSepolia],
            embeddedWallets: {
              ethereum: {
                createOnLogin: "users-without-wallets",
              },
            },
            externalWallets: {},
            appearance: {
              walletList: ["metamask", "coinbase_wallet", "detected_ethereum_wallets"],
              showWalletLoginFirst: false,
            },
          }}
        >
          <AppContent />
        </PrivyProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}

export default App;
