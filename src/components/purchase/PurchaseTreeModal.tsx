import { useState, useEffect, useCallback } from "react";
import { useAccount, useWaitForTransactionReceipt } from "wagmi";
import { usePrivy } from "@privy-io/react-auth";
import { Button } from "@/components/ui/Button";
import { usePurchaseTree } from "@/hooks/usePurchaseTree";
import { formatEther } from "viem";
import { TreeIcon, PineTreeIcon } from "@/components/ui/Icons";

interface PurchaseTreeModalProps {
  isOpen: boolean;
  onClose: () => void;
  speciesId: number;
  speciesName: string;
  projectId: number;
  projectName: string;
  priceEUR: number;
  treeQuantity: number;
}

type PurchaseStep = "idle" | "calculating" | "confirming" | "pending" | "processing" | "success" | "error";

export function PurchaseTreeModal({
  isOpen,
  onClose,
  speciesId,
  speciesName,
  projectId,
  projectName,
  priceEUR,
  treeQuantity,
}: PurchaseTreeModalProps) {
  const { login } = usePrivy();
  const { address, isConnected } = useAccount();
  
  const [step, setStep] = useState<PurchaseStep>("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [estimatedMnt, setEstimatedMnt] = useState<bigint>(0n);

  const {
    purchaseTree,
    getRequiredMnt,
    isPending,
    isProcessingBackend,
    purchaseResult,
    error,
    txHash,
    reset,
  } = usePurchaseTree();

  const totalPriceEUR = priceEUR * treeQuantity;
  const totalPriceEURCents = Math.round(totalPriceEUR * 100);

  useEffect(() => {
    const fetchEstimate = async () => {
      try {
        const mnt = await getRequiredMnt(totalPriceEURCents);
        setEstimatedMnt(mnt);
      } catch (err) {
        console.error("Failed to get MNT estimate:", err);
        setEstimatedMnt(BigInt(totalPriceEURCents) * 2n * 10n ** 16n);
      }
    };
    if (isOpen) {
      fetchEstimate();
    }
  }, [totalPriceEURCents, getRequiredMnt, isOpen]);

  const { isSuccess: isConfirmed } = useWaitForTransactionReceipt({
    hash: txHash as `0x${string}` | undefined,
  });

  useEffect(() => {
    if (txHash) setStep("pending");
  }, [txHash]);

  useEffect(() => {
    if (isPending) setStep("confirming");
  }, [isPending]);

  useEffect(() => {
    if (isConfirmed && !isProcessingBackend && !purchaseResult) {
      // Transaction confirmed, now waiting for backend processing
      setStep("processing");
    }
  }, [isConfirmed, isProcessingBackend, purchaseResult]);

  useEffect(() => {
    if (isProcessingBackend) {
      setStep("processing");
    }
  }, [isProcessingBackend]);

  useEffect(() => {
    if (purchaseResult) {
      if (purchaseResult.status === 'success') {
        setStep("success");
      } else if (purchaseResult.status === 'error') {
        setErrorMessage(purchaseResult.error || "Backend processing failed");
        setStep("error");
      }
    }
  }, [purchaseResult]);

  useEffect(() => {
    if (error) {
      setErrorMessage(error.message || "Transaction failed");
      setStep("error");
    }
  }, [error]);

  const handlePurchase = useCallback(async () => {
    if (!isConnected || !address) {
      login();
      return;
    }
    try {
      setStep("calculating");
      setErrorMessage("");
      await purchaseTree({
        speciesId,
        projectId,
        priceEUR: totalPriceEURCents,
        quantity: treeQuantity,
        speciesName, // NEW: Send species name for NFT metadata
      });
    } catch (err) {
      console.error("Purchase failed:", err);
      setErrorMessage(err instanceof Error ? err.message : "Purchase failed");
      setStep("error");
    }
  }, [isConnected, address, login, purchaseTree, speciesId, speciesName, projectId, totalPriceEURCents, treeQuantity]);

  const handleClose = useCallback(() => {
    setStep("idle");
    setErrorMessage("");
    reset();
    onClose();
  }, [reset, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-900 rounded-xl p-6 max-w-md w-full shadow-xl">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-green-700 dark:text-green-400">
            Plant Real Trees
          </h2>
          <button
            onClick={handleClose}
            className="text-gray-500 hover:text-gray-700 text-2xl"
            disabled={step === "confirming" || step === "pending"}
          >
            x
          </button>
        </div>

        {step === "idle" && (
          <div className="space-y-4">
            <div className="bg-green-50 dark:bg-green-900/30 rounded-lg p-4 space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Species:</span>
                <span className="font-semibold text-gray-900 dark:text-white">{speciesName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Project:</span>
                <span className="font-semibold text-gray-900 dark:text-white">{projectName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Quantity:</span>
                <span className="font-semibold text-gray-900 dark:text-white">{treeQuantity} tree(s)</span>
              </div>
              <hr className="border-green-200 dark:border-green-700" />
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Price (EUR):</span>
                <span className="font-semibold text-gray-900 dark:text-white">EUR {totalPriceEUR.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-lg">
                <span className="text-green-600 dark:text-green-400 font-medium">Total (MNT):</span>
                <span className="font-bold text-green-700 dark:text-green-300">
                  ~{Number(formatEther(estimatedMnt)).toFixed(4)} MNT
                </span>
              </div>
            </div>
            <div className="bg-blue-50 dark:bg-blue-900/30 rounded-lg p-3 text-sm">
              <p className="text-blue-700 dark:text-blue-300">
                After your transaction confirms, our backend will automatically plant your tree via Tree-Nation and mint your NFT certificate!
              </p>
            </div>
            {isConnected ? (
              <Button onClick={handlePurchase} className="w-full py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg">
                Plant {treeQuantity} Tree{treeQuantity > 1 ? "s" : ""} Now
              </Button>
            ) : (
              <Button onClick={() => login()} className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg">
                Get Started to Continue
              </Button>
            )}
          </div>
        )}

        {step === "calculating" && (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-green-500 border-t-transparent mx-auto mb-4"></div>
            <p className="text-gray-600 dark:text-gray-400">Preparing transaction...</p>
          </div>
        )}

        {step === "confirming" && (
          <div className="text-center py-8">
            <div className="animate-pulse text-5xl mb-4">Wallet</div>
            <p className="text-gray-700 dark:text-gray-300 font-medium mb-2">Confirm in your wallet</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">Please check your wallet to confirm the transaction</p>
          </div>
        )}

        {step === "pending" && (
          <div className="text-center py-8">
            <div className="animate-bounce text-5xl mb-4">⏳</div>
            <p className="text-gray-700 dark:text-gray-300 font-medium mb-2">Transaction pending...</p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Waiting for blockchain confirmation</p>
            {txHash && (
              <a href={`https://sepolia.mantlescan.xyz/tx/${txHash}`} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:text-blue-600 text-sm underline">
                View on Mantle Explorer
              </a>
            )}
          </div>
        )}

        {step === "processing" && (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-green-500 border-t-transparent mx-auto mb-4"></div>
            <p className="text-gray-700 dark:text-gray-300 font-medium mb-2">Planting your tree...</p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
              Transaction confirmed! Now contacting Tree-Nation and preparing your NFT certificate.
            </p>
            {txHash && (
              <a href={`https://sepolia.mantlescan.xyz/tx/${txHash}`} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:text-blue-600 text-sm underline">
                View Transaction
              </a>
            )}
          </div>
        )}

        {step === "success" && (
          <div className="text-center py-8">
            <div className="mb-4 flex justify-center gap-1">
              {treeQuantity > 1 ? (
                <>
                  <TreeIcon size={48} />
                  <TreeIcon size={48} />
                  <TreeIcon size={48} />
                </>
              ) : (
                <TreeIcon size={56} />
              )}
            </div>
            <h3 className="text-xl font-bold text-green-600 dark:text-green-400 mb-2">
              {treeQuantity > 1 ? `${treeQuantity} Trees` : "Tree"} Planted Successfully!
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Your {treeQuantity} tree{treeQuantity > 1 ? "s" : ""} {treeQuantity > 1 ? "have" : "has"} been planted via Tree-Nation!
            </p>
            {purchaseResult?.certificateUrls && purchaseResult.certificateUrls.length > 0 && (
              <div className="mb-4 space-y-2">
                {purchaseResult.certificateUrls.map((url, index) => (
                  <a 
                    key={index}
                    href={url} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="inline-flex items-center gap-2 bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300 px-4 py-2 rounded-lg hover:bg-green-200 dark:hover:bg-green-900/70 transition-colors mr-2"
                  >
                    <PineTreeIcon size={18} /> Certificate #{index + 1}
                  </a>
                ))}
              </div>
            )}
            {purchaseResult?.nftTokenIds && purchaseResult.nftTokenIds.length > 0 && (
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                {purchaseResult.nftTokenIds.length} NFT Certificate{purchaseResult.nftTokenIds.length > 1 ? "s" : ""} minted to your wallet!
                <br />
                <span className="text-xs">IDs: {purchaseResult.nftTokenIds.join(", ")}</span>
              </p>
            )}
            {txHash && (
              <a href={`https://sepolia.mantlescan.xyz/tx/${txHash}`} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:text-blue-600 text-sm underline block mb-4">
                View Transaction
              </a>
            )}
            <Button onClick={handleClose} className="w-full py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg">
              Done
            </Button>
          </div>
        )}

        {step === "error" && (
          <div className="text-center py-8">
            <div className="text-5xl mb-4">Error</div>
            <h3 className="text-xl font-bold text-red-600 dark:text-red-400 mb-2">Transaction Failed</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4 text-sm">{errorMessage || "Something went wrong. Please try again."}</p>
            <div className="space-y-2">
              <Button onClick={() => { setStep("idle"); setErrorMessage(""); reset(); }} className="w-full py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg">
                Try Again
              </Button>
              <Button onClick={handleClose} variant="outline" className="w-full py-3">
                Cancel
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
