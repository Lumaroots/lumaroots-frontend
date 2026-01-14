import { useState } from "react";
import { useUserForest } from "../../hooks/useUserForest";
import { useRedeemPoints } from "../../hooks/useRedeemPoints";
import { TreeIcon, SeedlingIcon, SparkleIcon, ErrorCircleIcon, LightbulbIcon } from "../ui/Icons";

interface PointsShopProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function PointsShop({ isOpen, onClose, onSuccess }: PointsShopProps) {
  const { forest, pointsSettings, refetch } = useUserForest();
  const { isRedeeming, isConfirming, isSuccess, error, redeemPointsForTree, reset } = useRedeemPoints();
  const [selectedTrees, setSelectedTrees] = useState(1);

  const userPoints = forest?.points ?? 0;
  const costPerTree = pointsSettings?.pointsPerVirtualTree ?? 500;
  const totalCost = selectedTrees * costPerTree;
  const canAfford = userPoints >= totalCost;
  const maxAffordable = Math.floor(userPoints / costPerTree);

  // Handle successful redemption
  if (isSuccess) {
    setTimeout(() => {
      reset();
      refetch();
      onSuccess?.();
    }, 2000);
  }

  if (!isOpen) return null;

  const handleRedeem = async () => {
    if (!canAfford || selectedTrees < 1) return;
    await redeemPointsForTree(selectedTrees);
  };

  return (
    <div 
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50"
      onClick={onClose}
    >
      <div 
        data-tutorial="shop-items"
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-md w-full overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-linear-to-r from-amber-500 to-orange-500 p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">🏪 Points Shop</h2>
              <p className="text-amber-100">Redeem points for virtual trees</p>
            </div>
            <button 
              onClick={onClose}
              className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
            >
              ✕
            </button>
          </div>
          
          {/* Points Balance */}
          <div className="mt-4 p-3 bg-white/20 rounded-xl backdrop-blur-sm">
            <div className="text-sm text-amber-100">Your Points Balance</div>
            <div className="text-3xl font-bold flex items-center justify-center gap-2">
              <SparkleIcon size={28} /> {userPoints.toLocaleString()}
            </div>
          </div>
        </div>

        {/* Success State */}
        {isSuccess ? (
          <div className="p-8 text-center">
            <div className="mb-4 flex justify-center animate-bounce"><TreeIcon size={72} /></div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Trees Added!
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              {selectedTrees} new virtual tree{selectedTrees > 1 ? 's' : ''} added to your forest!
            </p>
          </div>
        ) : (
          <>
            {/* Shop Content */}
            <div className="p-6 space-y-6">
              {/* Virtual Tree Card */}
              <div className="border-2 border-green-200 dark:border-green-800 rounded-xl p-4 bg-green-50 dark:bg-green-900/20">
                <div className="flex items-center gap-4">
                  <SeedlingIcon size={48} />
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-900 dark:text-white">Virtual Tree</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Grow your forest & earn more points per water
                    </p>
                    <div className="mt-1 text-lg font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                      <SparkleIcon size={18} /> {costPerTree} points each
                    </div>
                  </div>
                </div>
              </div>

              {/* Quantity Selector */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  How many trees?
                </label>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setSelectedTrees(Math.max(1, selectedTrees - 1))}
                    className="w-12 h-12 rounded-xl bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-xl font-bold transition-colors"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    min="1"
                    max={maxAffordable || 1}
                    value={selectedTrees}
                    onChange={(e) => setSelectedTrees(Math.max(1, parseInt(e.target.value) || 1))}
                    className="flex-1 text-center text-2xl font-bold py-2 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                  <button
                    onClick={() => setSelectedTrees(selectedTrees + 1)}
                    disabled={selectedTrees >= maxAffordable}
                    className="w-12 h-12 rounded-xl bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-xl font-bold transition-colors disabled:opacity-50"
                  >
                    +
                  </button>
                </div>
                
                {/* Quick Select */}
                {maxAffordable > 1 && (
                  <div className="flex gap-2 mt-2">
                    {[1, 5, 10].filter(n => n <= maxAffordable).map(n => (
                      <button
                        key={n}
                        onClick={() => setSelectedTrees(n)}
                        className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                          selectedTrees === n
                            ? 'bg-green-500 text-white'
                            : 'bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300'
                        }`}
                      >
                        {n}
                      </button>
                    ))}
                    {maxAffordable > 10 && (
                      <button
                        onClick={() => setSelectedTrees(maxAffordable)}
                        className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                          selectedTrees === maxAffordable
                            ? 'bg-green-500 text-white'
                            : 'bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300'
                        }`}
                      >
                        Max ({maxAffordable})
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Cost Summary */}
              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 dark:text-gray-400">Total Cost:</span>
                  <span className={`text-xl font-bold flex items-center gap-1 ${canAfford ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                    <SparkleIcon size={18} /> {totalCost.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-center mt-1">
                  <span className="text-gray-600 dark:text-gray-400">Remaining:</span>
                  <span className="text-gray-900 dark:text-white font-medium flex items-center gap-1">
                    <SparkleIcon size={14} /> {Math.max(0, userPoints - totalCost).toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-700 dark:text-red-300 text-sm flex items-center gap-2">
                  <ErrorCircleIcon size={18} /> {error.message}
                </div>
              )}

              {/* Not enough points warning */}
              {!canAfford && userPoints > 0 && (
                <div className="p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl text-amber-700 dark:text-amber-300 text-sm flex items-center gap-2">
                  <LightbulbIcon size={18} /> You need {(totalCost - userPoints).toLocaleString()} more points. Keep watering daily!
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-6 pt-0">
              <button
                onClick={handleRedeem}
                disabled={!canAfford || isRedeeming || isConfirming || selectedTrees < 1}
                className="w-full py-4 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold text-lg transition-all hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 shadow-lg flex items-center justify-center gap-2"
              >
                {isRedeeming ? (
                  <><SeedlingIcon size={20} /> Planting...</>
                ) : isConfirming ? (
                  "Confirming..."
                ) : !canAfford ? (
                  "Not Enough Points"
                ) : (
                  <><TreeIcon size={20} /> Redeem {selectedTrees} Tree{selectedTrees > 1 ? 's' : ''}</>
                )}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
