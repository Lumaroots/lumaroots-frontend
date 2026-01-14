import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { QRCodeSVG } from "qrcode.react";
import { motion, AnimatePresence } from "motion/react";
import { ACTIVE_NETWORK } from "@/config/networks";
import { overlayVariants, modalVariants } from "@/lib/animations";

interface TopUpModalProps {
  isOpen: boolean;
  onClose: () => void;
  address: string;
  currentBalance: number;
}

export function TopUpModal({ isOpen, onClose, address, currentBalance }: TopUpModalProps) {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'guide' | 'advanced'>('guide');

  // Close on Escape key
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.addEventListener("keydown", handleEsc);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleEsc);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  const handleCopyAddress = async () => {
    await navigator.clipboard.writeText(address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const modalContent = (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-9999 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
            variants={overlayVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          />

          {/* Modal */}
          <motion.div 
            className="relative w-full max-w-lg bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-h-[90vh] overflow-y-auto"
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
        {/* Header */}
        <div className="sticky top-0 bg-white dark:bg-gray-900 px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              💰 Top Up Wallet
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Add MNT to your wallet to make donations
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
            aria-label="Close modal"
          >
            <svg className="w-5 h-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Current Balance */}
        <div className="px-6 py-4 bg-linear-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600 dark:text-gray-400">Current Balance</span>
            <span className={`text-lg font-bold ${
              currentBalance < 0.01 
                ? 'text-red-500' 
                : currentBalance < 0.1 
                ? 'text-yellow-500' 
                : 'text-green-600 dark:text-green-400'
            }`}>
              {currentBalance.toFixed(4)} MNT
            </span>
          </div>
          {currentBalance < 0.01 && (
            <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
              <span>⚠️</span> Balance too low. Top up to make donations.
            </p>
          )}
        </div>

        {/* Tab Navigation */}
        <div className="px-6 pt-4">
          <div className="flex gap-2 p-1 bg-gray-100 dark:bg-gray-800 rounded-lg">
            <button
              onClick={() => setActiveTab('guide')}
              className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'guide'
                  ? 'bg-white dark:bg-gray-700 text-green-600 dark:text-green-400 shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              📖 Beginner Guide
            </button>
            <button
              onClick={() => setActiveTab('advanced')}
              className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'advanced'
                  ? 'bg-white dark:bg-gray-700 text-green-600 dark:text-green-400 shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              ⚡ Quick Send
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="px-6 py-4">
          {activeTab === 'guide' ? (
            <BeginnerGuide 
              address={address}
              copied={copied}
              onCopy={handleCopyAddress}
            />
          ) : (
            <QuickSend 
              address={address}
              copied={copied}
              onCopy={handleCopyAddress}
            />
          )}
        </div>

        {/* Footer Warning */}
        <div className="px-6 py-4 bg-amber-50 dark:bg-amber-900/20 border-t border-amber-100 dark:border-amber-800">
          <div className="flex gap-3">
            <span className="text-xl">⚠️</span>
            <div>
              <p className="font-medium text-amber-800 dark:text-amber-200 text-sm">
                Important: Network Check!
              </p>
              <p className="text-xs text-amber-700 dark:text-amber-300 mt-1">
                Make sure you're sending {ACTIVE_NETWORK.nativeCurrency.symbol} on the{' '}
                <strong>{ACTIVE_NETWORK.name}</strong>. 
                Sending from the wrong network will result in lost funds!
              </p>
            </div>
          </div>
        </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );

  return createPortal(modalContent, document.body);
}

// Beginner Guide Tab
function BeginnerGuide({ address, copied, onCopy }: {
  address: string;
  copied: boolean;
  onCopy: () => void;
}) {
  return (
    <div className="space-y-6">
      {/* Step 1: Get tokens */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center text-xs font-bold text-green-600 dark:text-green-400">1</span>
          <h3 className="font-semibold text-gray-900 dark:text-white">
            Get {ACTIVE_NETWORK.nativeCurrency.symbol} tokens {ACTIVE_NETWORK.isTestnet ? '(Free for testing!)' : ''}
          </h3>
        </div>
        <div className="ml-8 space-y-2">
          {ACTIVE_NETWORK.isTestnet && ACTIVE_NETWORK.faucetUrl ? (
            <>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Since this is a testnet, you can get free {ACTIVE_NETWORK.nativeCurrency.symbol} from faucets:
              </p>
              <div className="flex flex-col gap-2">
                <a
                  href={ACTIVE_NETWORK.faucetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-3 bg-blue-50 dark:bg-blue-900/30 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors group"
                >
                  <span className="text-2xl">🚰</span>
                  <div className="flex-1">
                    <p className="font-medium text-blue-700 dark:text-blue-300 group-hover:underline">
                      {ACTIVE_NETWORK.displayName} Faucet
                    </p>
                    <p className="text-xs text-blue-600 dark:text-blue-400">
                      Official faucet - Get free testnet {ACTIVE_NETWORK.nativeCurrency.symbol}
                    </p>
                  </div>
                  <span className="text-blue-500">↗</span>
                </a>
              </div>
            </>
          ) : (
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Purchase {ACTIVE_NETWORK.nativeCurrency.symbol} from an exchange and send it to your wallet address below.
            </p>
          )}
        </div>
      </div>

      {/* Step 2: Copy Address */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center text-xs font-bold text-green-600 dark:text-green-400">2</span>
          <h3 className="font-semibold text-gray-900 dark:text-white">Copy your wallet address</h3>
        </div>
        <div className="ml-8">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
            This is your unique wallet address. {ACTIVE_NETWORK.isTestnet ? 'Paste it in the faucet' : 'Send tokens here'} to receive {ACTIVE_NETWORK.nativeCurrency.symbol}:
          </p>
          <div className="flex items-center gap-2">
            <code className="flex-1 bg-gray-100 dark:bg-gray-800 px-3 py-2 rounded-lg text-sm font-mono text-gray-800 dark:text-gray-200 truncate">
              {address}
            </code>
            <button
              onClick={onCopy}
              className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                copied
                  ? 'bg-green-500 text-white'
                  : 'bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-400 hover:bg-green-200 dark:hover:bg-green-800'
              }`}
            >
              {copied ? '✓ Copied!' : '📋 Copy'}
            </button>
          </div>
        </div>
      </div>

      {/* Step 3: Wait */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center text-xs font-bold text-green-600 dark:text-green-400">3</span>
          <h3 className="font-semibold text-gray-900 dark:text-white">Wait for confirmation</h3>
        </div>
        <div className="ml-8">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            After claiming from the faucet, your balance will update automatically within 30 seconds. 
            You'll then be ready to donate and plant trees! 🌳
          </p>
        </div>
      </div>

      {/* Pro Tip */}
      {ACTIVE_NETWORK.isTestnet && (
        <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
          <p className="text-sm text-purple-700 dark:text-purple-300">
            <strong>💡 Pro Tip:</strong> Minimum donation is 0.001 {ACTIVE_NETWORK.nativeCurrency.symbol}. Getting 10 {ACTIVE_NETWORK.nativeCurrency.symbol} from the faucet 
            is enough for ~10,000 donations!
          </p>
        </div>
      )}
    </div>
  );
}

// Quick Send Tab (for advanced users)
function QuickSend({ address, copied, onCopy }: {
  address: string;
  copied: boolean;
  onCopy: () => void;
}) {
  return (
    <div className="space-y-6">
      {/* QR Code */}
      <div className="flex flex-col items-center">
        <div className="bg-white p-4 rounded-xl shadow-inner">
          <QRCodeSVG 
            value={address} 
            size={180}
            level="H"
            includeMargin={true}
          />
        </div>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-3">
          Scan with your mobile wallet
        </p>
      </div>

      {/* Address Box */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
          Wallet Address
        </label>
        <div className="flex items-center gap-2">
          <div className="flex-1 bg-gray-100 dark:bg-gray-800 px-4 py-3 rounded-lg">
            <code className="text-sm font-mono text-gray-800 dark:text-gray-200 break-all">
              {address}
            </code>
          </div>
        </div>
        <button
          onClick={onCopy}
          className={`w-full py-3 rounded-lg font-medium text-sm transition-all ${
            copied
              ? 'bg-green-500 text-white'
              : 'bg-green-600 hover:bg-green-700 text-white'
          }`}
        >
          {copied ? '✓ Address Copied!' : '📋 Copy Address'}
        </button>
      </div>

      {/* Network Info */}
      <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg space-y-3">
        <h4 className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
          <span>🔗</span> Network Details
        </h4>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <p className="text-gray-500 dark:text-gray-400">Network</p>
            <p className="font-medium text-gray-900 dark:text-white">{ACTIVE_NETWORK.name}</p>
          </div>
          <div>
            <p className="text-gray-500 dark:text-gray-400">Chain ID</p>
            <p className="font-medium text-gray-900 dark:text-white">{ACTIVE_NETWORK.id}</p>
          </div>
          <div>
            <p className="text-gray-500 dark:text-gray-400">Currency</p>
            <p className="font-medium text-gray-900 dark:text-white">{ACTIVE_NETWORK.nativeCurrency.symbol}</p>
          </div>
          <div>
            <p className="text-gray-500 dark:text-gray-400">RPC URL</p>
            <p className="font-medium text-gray-900 dark:text-white text-xs truncate">{ACTIVE_NETWORK.rpcUrl.replace('https://', '')}</p>
          </div>
        </div>
      </div>

      {/* Send from another wallet */}
      {ACTIVE_NETWORK.chainlistUrl && (
        <div className="text-center">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Sending from MetaMask or another wallet?
          </p>
          <a
            href={ACTIVE_NETWORK.chainlistUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-blue-500 hover:text-blue-600 hover:underline"
          >
            Add {ACTIVE_NETWORK.displayName} to your wallet →
          </a>
        </div>
      )}
    </div>
  );
}
