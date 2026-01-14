import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import type { TreeSpecies } from './Step2SpeciesSelection';
import { convertEURtoMNT, formatMNT, formatEUR, formatUSD } from '@/services/priceConversion';
import { GlobeIcon, TrophyIcon, TreeIcon, InfoIcon, ExchangeIcon, PackageIcon } from '@/components/ui/Icons';

interface Step3DonationAmountProps {
  selectedSpecies: TreeSpecies;
  isAuthenticated: boolean;
  onPlantTree: (amount: string, quantity: number) => void;
  onLogin: () => void;
}

export function Step3DonationAmount({
  selectedSpecies,
  isAuthenticated,
  onPlantTree,
  onLogin,
}: Step3DonationAmountProps) {
  // For hackathon/demo: limit planting to 1 tree to avoid exhausting project credits
  // (reason explained in UI). Change to true to re-enable multiple planting.
  const ALLOW_MULTIPLE_PLANTING = false;

  const [treeQuantity, setTreeQuantity] = useState(1);

  // Convert EUR price to MNT
  const pricePerTree = convertEURtoMNT(selectedSpecies.price);
  const totalPrices = {
    eur: pricePerTree.eur * treeQuantity,
    usd: pricePerTree.usd * treeQuantity,
    mnt: pricePerTree.mnt * treeQuantity,
  };
  const totalCO2 = selectedSpecies.life_time_CO2 * treeQuantity;

  const handlePlantTree = () => {
    // Pass EUR amount (original price) and quantity to parent - will be converted to MNT in modal
    onPlantTree(totalPrices.eur.toString(), treeQuantity);
  };

  const quickQuantities = [1, 5, 10, 25, 50, 100];

  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h3 className="text-lg sm:text-xl font-semibold text-gray-800 dark:text-white mb-3 sm:mb-4">
          How Many Trees?
        </h3>
        <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mb-4 sm:mb-6">
          Choose how many <strong>{selectedSpecies.name}</strong> trees you'd like to plant
        </p>

        {/* Quick Select Buttons */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 sm:gap-3 mb-4 sm:mb-6">
          {quickQuantities.map((qty) => {
            const qtyPrice = convertEURtoMNT(selectedSpecies.price * qty);
            const disabledByStock = qty > selectedSpecies.stock;
            const disabledByPolicy = !ALLOW_MULTIPLE_PLANTING && qty > 1;
            return (
              <button
                key={qty}
                onClick={() => {
                  // If multiple planting disabled, force 1
                  setTreeQuantity(!ALLOW_MULTIPLE_PLANTING ? 1 : qty);
                }}
                disabled={disabledByStock || disabledByPolicy}
                className={`p-2 sm:p-4 rounded-lg border-2 transition-all hover:shadow-md disabled:opacity-40 disabled:cursor-not-allowed ${
                  treeQuantity === qty
                    ? 'border-primary bg-accent shadow-md'
                    : 'border-border hover:border-primary/50 bg-card'
                }`}
              >
                <div className="text-center">
                  <span className="font-bold text-foreground text-base sm:text-lg">{qty}</span>
                  <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5 sm:mt-1 truncate">
                    {formatMNT(qtyPrice.mnt)} MNT
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Custom Quantity Input */}
        <div className="space-y-2">
          <label className="text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">
            Or enter custom quantity:
          </label>
          <div className="flex items-center gap-2 sm:gap-4">
            <button
              onClick={() => setTreeQuantity(Math.max(1, treeQuantity - 1))}
              className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg border-2 border-border hover:border-primary hover:bg-accent font-bold text-lg sm:text-xl transition-all"
              disabled={!ALLOW_MULTIPLE_PLANTING}
            >
              −
            </button>
            <input
              type="number"
              value={treeQuantity}
              onChange={(e) => {
                // Respect demo policy: if multiple planting disabled, always keep 1
                if (!ALLOW_MULTIPLE_PLANTING) return;
                const value = parseInt(e.target.value) || 1;
                setTreeQuantity(Math.min(Math.max(1, value), selectedSpecies.stock));
              }}
              className="flex-1 p-2 sm:p-3 text-center text-xl sm:text-2xl font-bold border-2 border-border rounded-lg focus:ring-2 focus:ring-ring focus:border-primary bg-background"
              min="1"
              max={selectedSpecies.stock}
              readOnly={!ALLOW_MULTIPLE_PLANTING}
            />
            <button
              onClick={() => setTreeQuantity(Math.min(selectedSpecies.stock, treeQuantity + 1))}
              className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg border-2 border-border hover:border-primary hover:bg-accent font-bold text-lg sm:text-xl transition-all"
              disabled={!ALLOW_MULTIPLE_PLANTING}
            >
              +
            </button>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Maximum: {selectedSpecies.stock.toLocaleString()} trees available
          </p>
        </div>

        {/* Demo policy note: explain single-plant limitation - placed here for better UX */}
        {!ALLOW_MULTIPLE_PLANTING && (
          <div className="mt-3 sm:mt-4 bg-yellow-50 dark:bg-yellow-900/30 rounded-md p-3 border border-yellow-200 dark:border-yellow-800">
            <p className="text-[11px] sm:text-xs text-yellow-900 dark:text-yellow-200">
              <strong>Note</strong>: On the testnet, planting is currently limited to <strong>one tree</strong> per transaction. This temporary limitation helps manage demo credit usage and keep the testnet running smoothly. Once we move to the full Tree-Nation integration with real credits, multi-tree planting will be available again
            </p>
          </div>
        )}
      </div>

      {/* Impact Preview */}
      <div className="bg-accent rounded-lg p-4 sm:p-6 border border-border">
        <h4 className="font-semibold text-primary mb-2 sm:mb-3 text-base sm:text-lg flex items-center gap-2">
          Your Impact <GlobeIcon size={18} />
        </h4>
        <div className="space-y-3">
          {/* Summary Box */}
          <div className="bg-card border-2 border-primary/20 rounded-lg p-3 sm:p-4">
            <div className="text-center mb-2 sm:mb-3">
              <p className="text-2xl sm:text-3xl font-bold text-primary">
                {treeQuantity} {treeQuantity === 1 ? 'Tree' : 'Trees'}
              </p>
              <p className="text-2xl sm:text-3xl font-bold text-foreground mt-1 sm:mt-2">
                {formatMNT(totalPrices.mnt)} MNT
              </p>
            </div>
            
            {/* Price Breakdown - UX Enhancement */}
            <div className="bg-muted/50 rounded-md p-2 sm:p-3 mb-2 sm:mb-3">
              <p className="text-[10px] sm:text-xs text-muted-foreground mb-1.5 sm:mb-2 font-medium flex items-center gap-1">
                <ExchangeIcon size={14} /> Price Conversion
              </p>
              <div className="space-y-1 text-[10px] sm:text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Tree-Nation Price:</span>
                  <span className="font-semibold text-foreground">€{formatEUR(totalPrices.eur)}</span>
                </div>
                <div className="flex justify-between items-center text-muted-foreground">
                  <span>→ USD (rate 1.16):</span>
                  <span>${formatUSD(totalPrices.usd)}</span>
                </div>
                <div className="flex justify-between items-center text-muted-foreground">
                  <span>→ MNT (1:1 testnet):</span>
                  <span>{formatMNT(totalPrices.mnt)} MNT</span>
                </div>
              </div>
              <p className="text-[9px] sm:text-[10px] text-muted-foreground/70 mt-1.5 sm:mt-2 italic flex items-center gap-1">
                <InfoIcon size={12} /> EUR is the original price from Tree-Nation
              </p>
            </div>

            <div className="border-t border-border pt-2 sm:pt-3 space-y-1.5 sm:space-y-2 text-xs sm:text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Species:</span>
                <span className="font-semibold text-foreground truncate ml-2">{selectedSpecies.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Price per tree:</span>
                <span className="font-semibold text-foreground">
                  €{formatEUR(pricePerTree.eur)} → {formatMNT(pricePerTree.mnt)} MNT
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total CO₂ Impact:</span>
                <span className="font-semibold text-primary">{totalCO2.toLocaleString()} kg</span>
              </div>
            </div>
          </div>

          {/* Additional Info */}
          <div className="space-y-1.5 sm:space-y-2 text-xs sm:text-sm text-gray-700 dark:text-gray-300">
            <div className="flex items-start gap-2">
              <TrophyIcon size={18} className="text-yellow-600 shrink-0 mt-0.5" />
              <div>
                <strong>NFT Certificate:</strong> Included with proof of planting
              </div>
            </div>
            <div className="flex items-start gap-2">
              <PackageIcon size={18} className="text-purple-600 shrink-0 mt-0.5" />
              <div>
                <strong>Availability:</strong> {selectedSpecies.stock.toLocaleString()} trees in stock
              </div>
            </div>
          </div>
        </div>
      </div>

     {/* How it Works */}
      <div className="bg-muted rounded-lg p-4 sm:p-6 border border-border">
        <h4 className="font-semibold text-foreground mb-2 sm:mb-3 text-sm sm:text-base">How it Works</h4>
        <ol className="text-xs sm:text-sm text-muted-foreground space-y-1.5 sm:space-y-2">
          <li className="flex gap-2">
            <span className="font-bold text-primary">1.</span>
            <span>Complete payment in MNT on Mantle blockchain</span>
          </li>
          <li className="flex gap-2">
            <span className="font-bold text-primary">2.</span>
            <span>We plant your tree through Tree-Nation partnership</span>
          </li>
          <li className="flex gap-2">
            <span className="font-bold text-primary">3.</span>
            <span>Receive NFT certificate with tree location & details</span>
          </li>
          <li className="flex gap-2">
            <span className="font-bold text-primary">4.</span>
            <span>Track your tree's growth and environmental impact</span>
          </li>
        </ol>
        
        {/* Pricing Note */}
        <div className="mt-3 sm:mt-4 pt-3 sm:pt-4 border-t border-border">
          <p className="text-[10px] sm:text-xs text-muted-foreground/80">
            <strong className="text-muted-foreground">💡 About Pricing:</strong> Tree prices are set by Tree-Nation in EUR. 
            We convert EUR → USD → MNT for blockchain payment. Testnet uses 1:1 USD/MNT rate.
          </p>
        </div>
      </div>
      {/* Action Button */}
      <div className="pt-2 sm:pt-4">
        {!isAuthenticated ? (
          <Button
            onClick={onLogin}
            variant="primary"
            className="w-full text-base sm:text-lg py-3 sm:py-4 font-semibold shadow-lg"
          >
            Get Started to Plant Tree
          </Button>
        ) : (
          <Button
            onClick={handlePlantTree}
            disabled={treeQuantity < 1 || treeQuantity > selectedSpecies.stock}
            variant="primary"
            className="w-full text-sm sm:text-lg py-3 sm:py-4 font-semibold shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <TreeIcon size={20} /> Plant {treeQuantity} {treeQuantity === 1 ? 'Tree' : 'Trees'} - {formatMNT(totalPrices.mnt)} MNT
          </Button>
        )}
      </div>

 
    </div>
  );
}
