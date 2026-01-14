import { useAccount } from "wagmi";
import { useUserPurchases } from "@/hooks/useUserPurchases";
import { formatEther } from "viem";
import { SeedlingIcon } from "@/components/ui/Icons";

interface NFTGalleryProps {
  showHeader?: boolean;
  maxItems?: number;
}

export function NFTGallery({ showHeader = true, maxItems }: NFTGalleryProps) {
  const { isConnected } = useAccount();
  const { purchases, isLoading, purchaseCount } = useUserPurchases();

  if (!isConnected) {
    return (
      <div className="text-center py-12 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
        <p className="text-gray-500 dark:text-gray-400">
          Connect your wallet to view your tree purchases
        </p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-green-500 border-t-transparent mx-auto mb-4"></div>
        <p className="text-gray-500 dark:text-gray-400">Loading your trees...</p>
      </div>
    );
  }

  const displayPurchases = maxItems ? purchases.slice(0, maxItems) : purchases;

  return (
    <div className="space-y-6">
      {showHeader && (
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Your Tree Collection
          </h2>
          <span className="text-sm text-gray-500 dark:text-gray-400">
            {purchaseCount} tree{purchaseCount !== 1 ? "s" : ""} planted
          </span>
        </div>
      )}

      {purchases.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
          <div className="mb-4 flex justify-center"><SeedlingIcon size={56} /></div>
          <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">
            No Trees Yet
          </h3>
          <p className="text-gray-500 dark:text-gray-400">
            Start your green journey by planting your first tree!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayPurchases.map((purchase) => (
            <div
              key={purchase.purchaseId.toString()}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow"
            >
              {/* Card Header with gradient */}
              <div className="bg-linear-to-r from-green-500 to-emerald-600 p-4 text-white">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-xs opacity-80">Purchase #{purchase.purchaseId.toString()}</p>
                    <p className="font-bold text-lg">Tree Certificate</p>
                  </div>
                  {purchase.nftMinted && (
                    <span className="bg-white/20 text-white text-xs px-2 py-1 rounded-full">
                      NFT Minted
                    </span>
                  )}
                </div>
              </div>

              {/* Card Body */}
              <div className="p-4 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500 dark:text-gray-400">Species ID:</span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {purchase.speciesId.toString()}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500 dark:text-gray-400">Project ID:</span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {purchase.projectId.toString()}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500 dark:text-gray-400">Amount Paid:</span>
                  <span className="font-medium text-green-600 dark:text-green-400">
                    {formatEther(purchase.amountPaid)} MNT
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500 dark:text-gray-400">Date:</span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {new Date(Number(purchase.timestamp) * 1000).toLocaleDateString()}
                  </span>
                </div>

                {/* Status */}
                <div className="pt-3 border-t border-gray-100 dark:border-gray-700">
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-2 h-2 rounded-full ${
                        purchase.nftMinted ? "bg-green-500" : "bg-yellow-500 animate-pulse"
                      }`}
                    />
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {purchase.nftMinted
                        ? "NFT Certificate Ready"
                        : "Processing..."}
                    </span>
                  </div>
                </div>

                {/* Token ID if minted */}
                {purchase.nftMinted && (
                  <div className="pt-2">
                    <a
                      href={`https://sepolia.mantlescan.xyz/token/${import.meta.env.VITE_LUMAROOTS_ADDRESS || '0x8b1C78E172569115032327AaA6815d71b7a7360B'}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-500 hover:text-blue-600 text-sm underline"
                    >
                      View NFT on MantleScan
                    </a>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {maxItems && purchases.length > maxItems && (
        <div className="text-center">
          <button className="text-green-600 hover:text-green-700 font-medium">
            View All {purchaseCount} Trees
          </button>
        </div>
      )}
    </div>
  );
}
