import { usePrivy, useWallets } from "@privy-io/react-auth";
import { useAccount, useBalance, useChainId, useDisconnect } from "wagmi";
import { useQueryClient } from "@tanstack/react-query";
import { 
  ThemeToggle, 
  Tooltip, 
  TopUpModal, 
  FAQModal, 
  HowToPlayModal,
  // AudioToggle, // Hidden - no music file yet
  TreeIcon,
  HelpIcon,
  TutorialIcon,
  BookIcon,
  SecureIcon,
  WalletFoxIcon,
  CoinIcon,
  WarningIcon,
  GameIcon,
} from "@/components/ui";
import { Button } from "@/components/ui/Button";
import { GasClaimButton } from "@/components/ui/GasClaimButton";
import { ACTIVE_NETWORK, isSupportedNetwork } from "@/config/networks";
import { formatEther } from "viem";
import { useAddMantleNetwork } from "@/hooks/useAddMantleNetwork";
import { useState, useCallback, useRef, useEffect } from "react";
import { useTutorial } from "@/context";
import MantleLogo from '@/assets/mantle-mnt-logo.svg';

export function Header() {
  const { login, logout, authenticated, user } = usePrivy();
  const { wallets } = useWallets();
  const { address: wagmiAddress, isConnected: wagmiConnected } = useAccount();
  const { disconnect } = useDisconnect();
  const queryClient = useQueryClient();
  const chainId = useChainId();
  const { switchToMantle } = useAddMantleNetwork();
  const { startTutorial, isActive: isTutorialActive } = useTutorial();
  const [showWalletInfo, setShowWalletInfo] = useState(false);
  const [showTopUpModal, setShowTopUpModal] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [showHelpMenu, setShowHelpMenu] = useState(false);
  const [showFAQModal, setShowFAQModal] = useState(false);
  const [showHowToPlay, setShowHowToPlay] = useState(false);
  const helpMenuRef = useRef<HTMLDivElement>(null);
  const helpMenuMobileRef = useRef<HTMLDivElement>(null);

  // Close help menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      const isOutsideDesktop = helpMenuRef.current && !helpMenuRef.current.contains(target);
      const isOutsideMobile = helpMenuMobileRef.current && !helpMenuMobileRef.current.contains(target);
      
      // Close if clicking outside both menus
      if (isOutsideDesktop && isOutsideMobile) {
        setShowHelpMenu(false);
      }
      // If only one ref exists, check that one
      if (!helpMenuRef.current && isOutsideMobile) {
        setShowHelpMenu(false);
      }
      if (!helpMenuMobileRef.current && isOutsideDesktop) {
        setShowHelpMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Get wallet address - prefer Privy embedded wallet, fallback to wagmi
  const embeddedWallet = wallets.find(w => w.walletClientType === 'privy');
  const externalWallet = wallets.find(w => w.walletClientType !== 'privy');
  
  // Use embedded wallet address if available, otherwise use wagmi address
  const address = embeddedWallet?.address || externalWallet?.address || wagmiAddress;
  const isConnected = authenticated && (wallets.length > 0 || wagmiConnected);
  const hasEmbeddedWallet = !!embeddedWallet;

  // Get MNT balance on active network
  const { data: balance } = useBalance({
    address: address as `0x${string}` | undefined,
    chainId: ACTIVE_NETWORK.id,
    query: {
      enabled: !!address,
    },
  });

  // Only show wrong network for external wallets
  const isWrongNetwork = !hasEmbeddedWallet && wagmiConnected && !isSupportedNetwork(chainId);

  const handleSwitchNetwork = async () => {
    await switchToMantle();
  };

  const handleCopyAddress = async () => {
    if (address) {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Complete logout handler - clear ALL data
  const handleLogout = useCallback(async () => {
    setIsLoggingOut(true);
    setShowWalletInfo(false);
    
    try {
      // 1. Clear React Query cache
      queryClient.clear();
      queryClient.removeQueries();
      
      // 2. Disconnect wagmi
      disconnect();
      
      // 3. Clear localStorage items related to app (except tutorial data)
      const keysToRemove: string[] = [];
      // Tutorial keys to preserve across logout
      const tutorialKeyPrefixes = ['lumaroots_tutorial', 'lumaroots_tab_tutorial'];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key) {
          // Skip tutorial-related keys - they should persist across logout
          const isTutorialKey = tutorialKeyPrefixes.some(prefix => key.startsWith(prefix));
          if (isTutorialKey) {
            continue;
          }
          
          if (
            key.startsWith('wagmi') || 
            key.startsWith('privy') ||
            key.startsWith('lumaroots') ||
            key.startsWith('rk-') ||
            key.includes('wallet') ||
            key.includes('Web3')
          ) {
            keysToRemove.push(key);
          }
        }
      }
      keysToRemove.forEach(key => localStorage.removeItem(key));
      
      // 4. Clear sessionStorage
      sessionStorage.clear();
      
      // 5. Call Privy logout
      await logout();
      
      
      // 6. Force page reload to ensure clean state
      setTimeout(() => {
        window.location.reload();
      }, 500);
      
    } catch (error) {
      console.error('[Header] Logout error:', error);
      // Force reload even on error
      window.location.reload();
    } finally {
      setIsLoggingOut(false);
    }
  }, [queryClient, disconnect, logout]);

  // Get user display info
  const userDisplayName = user?.google?.name || user?.email?.address || null;
  const balanceValue = balance ? Number(formatEther(balance.value)) : 0;
  const needsTopUp = hasEmbeddedWallet && balanceValue < 0.01;

  return (
    <>
      {/* Testnet Banner - Always visible when on testnet */}
      {ACTIVE_NETWORK.isTestnet && (
        <div className="w-full bg-amber-500 text-black text-center py-1 text-xs font-medium sticky top-0 z-9999 flex items-center justify-center gap-1">
          <WarningIcon size={14} /> You're on <strong>{ACTIVE_NETWORK.name}</strong> - Tokens have no real value
        </div>
      )}
      
      <header className={`w-full sticky ${ACTIVE_NETWORK.isTestnet ? 'top-6' : 'top-0'} z-9999 bg-white/90 dark:bg-gray-900/90 backdrop-blur-lg shadow-sm border-b border-gray-200/50 dark:border-gray-700/50`}>
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
          {/* Mobile: 2 row layout */}
          <div className="flex flex-col sm:hidden py-2 gap-2">
            {/* Row 1: Logo + Help + Audio + Theme */}
            <div className="flex items-center justify-between">
              <a href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity" data-tutorial="app-logo">
                <TreeIcon size={24} className="drop-shadow-sm" />
                <span className="font-bold text-lg text-gray-800 dark:text-white">
                  LumaRoots
                </span>
              </a>
              <div className="flex items-center gap-1">
                {/* Help Menu */}
                <div className="relative" ref={helpMenuMobileRef}>
                  <button
                    onClick={() => setShowHelpMenu(!showHelpMenu)}
                    className="p-2 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-all"
                    aria-label="Help Menu"
                  >
                    <HelpIcon size={22} />
                  </button>
                  
                  {/* Help Dropdown Menu for Mobile */}
                  {showHelpMenu && (
                    <div className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden z-50">
                      <button
                        onClick={() => {
                          startTutorial();
                          setShowHelpMenu(false);
                        }}
                        disabled={isTutorialActive}
                        className="w-full flex items-center gap-3 px-4 py-3 text-left text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <TutorialIcon size={20} />
                        <div>
                          <div className="font-medium">Start Tutorial</div>
                          <div className="text-xs text-gray-500">Learn how to use LumaRoots</div>
                        </div>
                      </button>
                      <div className="border-t border-gray-200 dark:border-gray-700" />
                      <button
                        onClick={() => {
                          setShowHowToPlay(true);
                          setShowHelpMenu(false);
                        }}
                        className="w-full flex items-center gap-3 px-4 py-3 text-left text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                      >
                        <GameIcon size={20} />
                        <div>
                          <div className="font-medium">How to Play</div>
                          <div className="text-xs text-gray-500">Game mechanics explained</div>
                        </div>
                      </button>
                      <div className="border-t border-gray-200 dark:border-gray-700" />
                      <button
                        onClick={() => {
                          setShowFAQModal(true);
                          setShowHelpMenu(false);
                        }}
                        className="w-full flex items-center gap-3 px-4 py-3 text-left text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                      >
                        <BookIcon size={20} />
                        <div>
                          <div className="font-medium">FAQ & Help</div>
                          <div className="text-xs text-gray-500">Common questions answered</div>
                        </div>
                      </button>
                    </div>
                  )}
                </div>
                {/* AudioToggle hidden - no music file yet */}
                {/* <AudioToggle /> */}
                <ThemeToggle />
              </div>
            </div>
            {/* Row 2: Network + Profile + Logout (only when authenticated) */}
            {authenticated && isConnected && (
              <div className="flex items-center justify-between">
                {/* Network Badge */}
                <div
                  className={`flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-medium ${
                    isWrongNetwork
                      ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'
                      : 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${
                    isWrongNetwork ? 'bg-red-500 animate-pulse' : 'bg-green-500'
                  }`}></span>
                  <span>
                    {isWrongNetwork ? 'Wrong Network' : ACTIVE_NETWORK.displayName}
                  </span>
                  {ACTIVE_NETWORK.isTestnet && !isWrongNetwork && (
                    <span className="px-1 py-0.5 bg-amber-500/20 text-amber-600 dark:text-amber-400 rounded text-[9px] font-bold uppercase">
                      Test
                    </span>
                  )}
                </div>
                
                {/* Profile + Logout */}
                <div className="flex items-center gap-2 relative">
                  <button
                    onClick={() => setShowWalletInfo(!showWalletInfo)}
                    className="flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                    aria-label="Show wallet information"
                  >
                    <div className="w-6 h-6 bg-linear-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center text-white font-bold text-xs">
                      {userDisplayName ? userDisplayName.charAt(0).toUpperCase() : '👤'}
                    </div>
                    {hasEmbeddedWallet ? (
                      <SecureIcon size={12} className="opacity-70" />
                    ) : (
                      <WalletFoxIcon size={12} className="opacity-70" />
                    )}
                  </button>
                  
                  {/* Mobile Wallet Info Dropdown */}
                  {showWalletInfo && (
                    <div className="absolute top-full right-0 mt-2 w-72 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 p-4 z-50">
                      <div className="space-y-3">
                        {/* User Info */}
                        {userDisplayName && (
                          <div className="flex items-center gap-2 pb-2 border-b border-gray-100 dark:border-gray-700">
                            <div className="w-8 h-8 bg-linear-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center text-white font-bold text-sm">
                              {userDisplayName.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-900 dark:text-white">{userDisplayName}</p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                {hasEmbeddedWallet ? 'Privy Embedded Wallet' : 'External Wallet'}
                              </p>
                            </div>
                          </div>
                        )}

                        {/* Wallet Address */}
                        <div>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Wallet Address</p>
                          <div className="flex items-center gap-2">
                            <code className="flex-1 text-xs bg-gray-100 dark:bg-gray-700 px-2 py-1.5 rounded font-mono text-gray-800 dark:text-gray-200 truncate">
                              {address}
                            </code>
                            <button
                              onClick={handleCopyAddress}
                              className="px-2 py-1.5 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded text-xs font-medium transition-colors"
                              aria-label="Copy wallet address"
                            >
                              {copied ? '✓' : '📋'}
                            </button>
                          </div>
                        </div>

                        {/* Balance */}
                        <div>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                            Balance ({ACTIVE_NETWORK.displayName}{ACTIVE_NETWORK.isTestnet ? ' Testnet' : ''})
                          </p>
                          <div className="flex items-center justify-between">
                            <p className="text-lg font-bold text-gray-900 dark:text-white">
                              {balanceValue.toFixed(4)} <span className="text-sm font-normal text-gray-500">{ACTIVE_NETWORK.nativeCurrency.symbol}</span>
                            </p>
                            <button
                              onClick={() => {
                                setShowWalletInfo(false);
                                setShowTopUpModal(true);
                              }}
                              className="px-3 py-1.5 bg-green-500 hover:bg-green-600 text-white rounded-lg text-xs font-medium transition-colors flex items-center gap-1"
                            >
                              <CoinIcon size={14} /> Top Up
                            </button>
                          </div>
                          {needsTopUp && (
                            <p className="text-xs text-yellow-600 dark:text-yellow-400 mt-1 flex items-center gap-1">
                              <WarningIcon size={12} /> Low balance - top up to make donations
                            </p>
                          )}
                        </div>

                        {/* Gas Claim Button */}
                        <GasClaimButton showBalance={false} />

                        {/* Network Switch for external wallets */}
                        {isWrongNetwork && (
                          <button
                            onClick={handleSwitchNetwork}
                            className="w-full px-3 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-xs font-medium transition-colors"
                          >
                            Switch to {ACTIVE_NETWORK.displayName}
                          </button>
                        )}

                        {/* View on Explorer */}
                        {address && (
                          <a
                            href={`${ACTIVE_NETWORK.blockExplorer.url}/address/${address}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block text-center text-xs text-blue-500 hover:text-blue-600 dark:text-blue-400"
                          >
                            View on {ACTIVE_NETWORK.blockExplorer.name} ↗
                          </a>
                        )}
                      </div>
                    </div>
                  )}
                  
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                    className="text-xs px-2 py-1"
                  >
                    {isLoggingOut ? '...' : 'Logout'}
                  </Button>
                </div>
              </div>
            )}
            {/* Row 2 for unauthenticated: Get Started button */}
            {(!authenticated || !isConnected) && (
              <div className="flex justify-end">
                <Button variant="primary" size="sm" onClick={login}>
                  Get Started
                </Button>
              </div>
            )}
          </div>

          {/* Desktop: Single row layout */}
          <div className="hidden sm:flex items-center justify-between h-16">
            {/* Logo */}
            <a href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity" data-tutorial="app-logo">
              <TreeIcon size={28} className="drop-shadow-sm" />
              <span className="font-bold text-xl text-gray-800 dark:text-white">
                LumaRoots
              </span>
            </a>

            {/* Actions */}
          <div className="flex items-center gap-2">
            {/* Help Menu (Tutorial + FAQ) */}
            <div className="relative" ref={helpMenuRef}>
              <button
                onClick={() => setShowHelpMenu(!showHelpMenu)}
                data-tutorial="tutorial-button"
                className="p-2 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-all hover:scale-110 active:scale-95"
                aria-label="Help Menu"
                title="Help & Tutorial"
              >
                <HelpIcon size={22} />
              </button>
              
              {/* Dropdown Menu */}
              {showHelpMenu && (
                <div className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden z-50">
                  <button
                    onClick={() => {
                      startTutorial();
                      setShowHelpMenu(false);
                    }}
                    disabled={isTutorialActive}
                    className="w-full flex items-center gap-3 px-4 py-3 text-left text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <TutorialIcon size={20} />
                    <div>
                      <div className="font-medium">Start Tutorial</div>
                      <div className="text-xs text-gray-500">Learn how to use LumaRoots</div>
                    </div>
                  </button>
                  <div className="border-t border-gray-200 dark:border-gray-700" />
                  <button
                    onClick={() => {
                      setShowHowToPlay(true);
                      setShowHelpMenu(false);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3 text-left text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  >
                    <GameIcon size={20} />
                    <div>
                      <div className="font-medium">How to Play</div>
                      <div className="text-xs text-gray-500">Game mechanics explained</div>
                    </div>
                  </button>
                  <div className="border-t border-gray-200 dark:border-gray-700" />
                  <button
                    onClick={() => {
                      setShowFAQModal(true);
                      setShowHelpMenu(false);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3 text-left text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  >
                    <BookIcon size={20} />
                    <div>
                      <div className="font-medium">FAQ & Help</div>
                      <div className="text-xs text-gray-500">Common questions answered</div>
                    </div>
                  </button>
                </div>
              )}
            </div>
            
            {/* AudioToggle hidden - no music file yet */}
            {/* <div data-tutorial="audio-toggle">
              <AudioToggle />
            </div> */}

            <div data-tutorial="theme-toggle">
              <ThemeToggle />
            </div>
            
            {authenticated && isConnected ? (
              <div className="flex items-center gap-2 relative">
                {/* Network Badge - Hidden on mobile, show only dot */}
                <Tooltip content={isWrongNetwork ? 'Please switch to Mantle network' : `Connected to ${ACTIVE_NETWORK.displayName}`} position="bottom">
                  <div
                    className={`flex items-center gap-1.5 px-1.5 sm:px-2.5 py-1 rounded-lg text-xs font-medium ${
                      isWrongNetwork
                        ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'
                        : 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400'
                    }`}
                  >
                    {/* Network indicator dot */}
                    <span className={`w-2 h-2 rounded-full ${
                      isWrongNetwork ? 'bg-red-500 animate-pulse' : 'bg-green-500'
                    }`}></span>
                    {/* Network name - hidden on mobile */}
                    <span className="hidden sm:inline">
                      {isWrongNetwork ? 'Wrong Network' : ACTIVE_NETWORK.displayName}
                    </span>
                    {/* Testnet indicator - hidden on mobile */}
                    {ACTIVE_NETWORK.isTestnet && !isWrongNetwork && (
                      <span className="hidden sm:inline px-1 py-0.5 bg-amber-500/20 text-amber-600 dark:text-amber-400 rounded text-[9px] font-bold uppercase">
                        Test
                      </span>
                    )}
                  </div>
                </Tooltip>

                {/* Balance Badge with Top Up Button */}
                {balance && (
                  <div className={`hidden sm:flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-medium ${
                    needsTopUp 
                      ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400'
                      : 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                  }`}>
                    <img src={MantleLogo} alt="MNT" className="w-4 h-4" />
                    <span>{balanceValue.toFixed(4)}</span>
                    <span>MNT</span>
                    <Tooltip content="Top up your wallet" position="bottom">
                      <button
                        onClick={() => setShowTopUpModal(true)}
                        className="ml-1 px-1.5 py-0.5 bg-green-500 hover:bg-green-600 text-white rounded text-[10px] font-bold transition-colors"
                        aria-label="Top up wallet"
                      >
                        +
                      </button>
                    </Tooltip>
                  </div>
                )}

                {/* User Avatar/Name - Clickable for wallet info */}
                <Tooltip content="Click for wallet details" position="bottom">
                  <button
                    onClick={() => setShowWalletInfo(!showWalletInfo)}
                    className="flex items-center gap-2 px-2 py-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                    aria-label="Show wallet information"
                  >
                    {/* Avatar */}
                    <div className="w-7 h-7 bg-linear-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center text-white font-bold text-xs">
                      {userDisplayName ? userDisplayName.charAt(0).toUpperCase() : '👤'}
                    </div>
                    {/* Name - hidden on mobile */}
                    {userDisplayName && (
                      <span className="text-sm text-gray-700 dark:text-gray-300 hidden md:block max-w-24 truncate">
                        {userDisplayName}
                      </span>
                    )}
                    {/* Wallet type icon */}
                    {hasEmbeddedWallet ? (
                      <span title="Social Login"><SecureIcon size={12} className="opacity-70" /></span>
                    ) : (
                      <span title="External Wallet"><WalletFoxIcon size={12} className="opacity-70" /></span>
                    )}
                  </button>
                </Tooltip>

                {/* Wallet Info Dropdown */}
                {showWalletInfo && (
                  <div className="absolute top-full right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 p-4 z-50">
                    <div className="space-y-3">
                      {/* User Info */}
                      {userDisplayName && (
                        <div className="flex items-center gap-2 pb-2 border-b border-gray-100 dark:border-gray-700">
                          <div className="w-8 h-8 bg-linear-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center text-white font-bold text-sm">
                            {userDisplayName.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900 dark:text-white">{userDisplayName}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              {hasEmbeddedWallet ? 'Privy Embedded Wallet' : 'External Wallet'}
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Wallet Address */}
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Wallet Address</p>
                        <div className="flex items-center gap-2">
                          <code className="flex-1 text-xs bg-gray-100 dark:bg-gray-700 px-2 py-1.5 rounded font-mono text-gray-800 dark:text-gray-200 truncate">
                            {address}
                          </code>
                          <Tooltip content={copied ? 'Copied!' : 'Copy Address'} position="top">
                            <button
                              onClick={handleCopyAddress}
                              className="px-2 py-1.5 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded text-xs font-medium transition-colors"
                              aria-label="Copy wallet address"
                            >
                              {copied ? '✓' : '📋'}
                            </button>
                          </Tooltip>
                        </div>
                      </div>

                      {/* Balance */}
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                          Balance ({ACTIVE_NETWORK.displayName}{ACTIVE_NETWORK.isTestnet ? ' Testnet' : ''})
                        </p>
                        <div className="flex items-center justify-between">
                          <p className="text-lg font-bold text-gray-900 dark:text-white">
                            {balanceValue.toFixed(4)} <span className="text-sm font-normal text-gray-500">{ACTIVE_NETWORK.nativeCurrency.symbol}</span>
                          </p>
                          <button
                            onClick={() => {
                              setShowWalletInfo(false);
                              setShowTopUpModal(true);
                            }}
                            className="px-3 py-1.5 bg-green-500 hover:bg-green-600 text-white rounded-lg text-xs font-medium transition-colors flex items-center gap-1"
                          >
                            <CoinIcon size={14} /> Top Up
                          </button>
                        </div>
                        {needsTopUp && (
                          <p className="text-xs text-yellow-600 dark:text-yellow-400 mt-1 flex items-center gap-1">
                            <WarningIcon size={12} /> Low balance - top up to make donations
                          </p>
                        )}
                      </div>

                      {/* Gas Claim Button - One-click gas for new users */}
                      <GasClaimButton showBalance={false} />

                      {/* Network Switch for external wallets */}
                      {isWrongNetwork && (
                        <button
                          onClick={handleSwitchNetwork}
                          className="w-full px-3 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-xs font-medium transition-colors"
                        >
                          Switch to {ACTIVE_NETWORK.displayName}
                        </button>
                      )}

                      {/* View on Explorer */}
                      {address && (
                        <a
                          href={`${ACTIVE_NETWORK.blockExplorer.url}/address/${address}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block text-center text-xs text-blue-500 hover:text-blue-600 dark:text-blue-400"
                        >
                          View on {ACTIVE_NETWORK.blockExplorer.name} ↗
                        </a>
                      )}
                    </div>
                  </div>
                )}

                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                >
                  {isLoggingOut ? 'Logging out...' : 'Logout'}
                </Button>
              </div>
            ) : (
              <Tooltip content="Sign up or login to start planting trees" position="bottom">
                <div data-tutorial="wallet-connect">
                  <Button variant="primary" size="sm" onClick={login}>
                    Get Started
                  </Button>
                </div>
              </Tooltip>
            )}
          </div>
        </div>
      </div>

      {/* Click outside to close dropdown */}
      {showWalletInfo && (
        <div 
          className="fixed inset-0 z-40" 
          onClick={() => setShowWalletInfo(false)}
        />
      )}

      {/* Top Up Modal */}
      {address && (
        <TopUpModal
          isOpen={showTopUpModal}
          onClose={() => setShowTopUpModal(false)}
          address={address}
          currentBalance={balanceValue}
        />
      )}
    </header>

    {/* FAQ Modal - Outside header to avoid sticky positioning issues */}
    <FAQModal
      isOpen={showFAQModal}
      onClose={() => setShowFAQModal(false)}
    />
    
    {/* How to Play Modal */}
    <HowToPlayModal
      isOpen={showHowToPlay}
      onClose={() => setShowHowToPlay(false)}
    />
    </>
  );
}