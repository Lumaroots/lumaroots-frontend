import { useState, useEffect } from 'react';
import { useUserForest } from '@/hooks/useUserForest';
import { useRedeemPoints } from '@/hooks/useRedeemPoints';
import { usePremiumShop } from '@/hooks/usePremiumShop';
import { fetchShopItems, type ShopItem as PremiumShopItem } from '@/config/shop';
import { 
  SeedlingIcon, TreeIcon, SparkleIcon, LightningIcon, MedalIcon, 
  DiamondIcon, CartIcon, LockIcon, LightbulbIcon, ShopIcon,
  RainbowIcon, ConstructionIcon, HourglassIcon, CloseIcon, CheckCircleIcon,
  ErrorCircleIcon, LeafIcon, FlameIcon, InfoIcon
} from '@/components/ui/Icons';
import MantleLogo from '@/assets/mantle-mnt-logo.svg';

// Shop item types
type ShopItemType = 'tree' | 'skin' | 'badge' | 'boost' | 'special';

interface ShopItem {
  id: string;
  name: string;
  description: string;
  icon: 'seedling' | 'leaf' | 'tree' | 'sparkle' | 'medal' | 'lightning' | 'diamond' | 'rainbow';
  cost: number;
  type: ShopItemType;
  quantity?: number;
  available: boolean;
  comingSoon?: boolean;
}

// Icon map for shop items
const ShopItemIcon = ({ icon, size = 32 }: { icon: ShopItem['icon']; size?: number }) => {
  switch (icon) {
    case 'seedling': return <SeedlingIcon size={size} />;
    case 'leaf': return <LeafIcon size={size} />;
    case 'tree': return <TreeIcon size={size} />;
    case 'sparkle': return <SparkleIcon size={size} />;
    case 'medal': return <MedalIcon size={size} />;
    case 'lightning': return <LightningIcon size={size} />;
    case 'diamond': return <DiamondIcon size={size} />;
    case 'rainbow': return <RainbowIcon size={size} />;
    default: return <SeedlingIcon size={size} />;
  }
};

// Shop items configuration
const SHOP_ITEMS: ShopItem[] = [
  // Trees (available now)
  {
    id: 'tree-1',
    name: '1 Virtual Tree',
    description: 'Add 1 tree to your forest',
    icon: 'seedling',
    cost: 10,
    type: 'tree',
    quantity: 1,
    available: true,
  },
  {
    id: 'tree-3',
    name: '3 Virtual Trees',
    description: 'Bundle pack - grow faster!',
    icon: 'leaf',
    cost: 30,
    type: 'tree',
    quantity: 3,
    available: true,
  },
  {
    id: 'tree-5',
    name: '5 Virtual Trees',
    description: 'Best value pack!',
    icon: 'tree',
    cost: 50,
    type: 'tree',
    quantity: 5,
    available: true,
  },
  // Coming Soon Items
  {
    id: 'skin-golden',
    name: 'Golden Tree Skin',
    description: 'Make your trees shine gold',
    icon: 'sparkle',
    cost: 1000,
    type: 'skin',
    available: false,
    comingSoon: true,
  },
  {
    id: 'badge-pioneer',
    name: 'Pioneer Badge',
    description: 'Early adopter exclusive badge',
    icon: 'medal',
    cost: 2000,
    type: 'badge',
    available: false,
    comingSoon: true,
  },
  {
    id: 'boost-water',
    name: '2x Water Boost',
    description: 'Double ROOTS for 24 hours',
    icon: 'lightning',
    cost: 800,
    type: 'boost',
    available: false,
    comingSoon: true,
  },
  {
    id: 'special-nft',
    name: 'Rare NFT Tree',
    description: 'Limited edition collectible',
    icon: 'diamond',
    cost: 5000,
    type: 'special',
    available: false,
    comingSoon: true,
  },
  {
    id: 'skin-rainbow',
    name: 'Rainbow Forest',
    description: 'Colorful tree animations',
    icon: 'rainbow',
    cost: 1500,
    type: 'skin',
    available: false,
    comingSoon: true,
  },
];

// ============ SHOP MODAL ============
interface ShopModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPurchaseSuccess?: () => void;
}

export function ShopModal({ isOpen, onClose, onPurchaseSuccess }: ShopModalProps) {
  const { forest, refetch: refetchForest } = useUserForest();
  const { redeemPointsForTree, isRedeeming, isConfirming } = useRedeemPoints();
  
  const [selectedItem, setSelectedItem] = useState<ShopItem | null>(null);
  const [purchaseError, setPurchaseError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'premium' | 'trees' | 'decorations' | 'boosts'>('premium');
  const [premiumQuantity, setPremiumQuantity] = useState(1);
  const [showRootsInfo, setShowRootsInfo] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [premiumItems, setPremiumItems] = useState<PremiumShopItem[]>([]);

  // Fetch premium shop items from API (for display only - contract validates actual price)
  useEffect(() => {
    if (isOpen) {
      fetchShopItems().then(items => {
        setPremiumItems(items);
      });
    }
  }, [isOpen]);

  // Get Mantle Tree item from API or use fallback
  const mantleTreeItem = premiumItems.find(item => item.id === 1) || {
    id: 1,
    type: 'virtual_tree' as const,
    name: 'Mantle Tree',
    description: 'Plant a virtual Mantle Tree in your digital garden.',
    price: '1',
    priceWei: '1000000000000000000',
    rarity: 'common' as const,
    maxPerDay: 5,
    available: true,
  };

  // Premium shop hook
  const { 
    purchaseItem: purchasePremiumItem, 
    isPurchasing: isPremiumPurchasing,
    isConfirming: isPremiumConfirming,
    getRemainingPurchases,
    mntBalance,
    hasEnoughBalance,
    error: premiumError,
    isSuccess: premiumSuccess,
  } = usePremiumShop();

  const userPoints = forest?.points ?? 0;
  
  // Show processing when redeeming or confirming (but not after success)
  const isProcessing = (isRedeeming || isConfirming) && !showSuccess;

  if (!isOpen) return null;

  const getItemsForTab = () => {
    switch (activeTab) {
      case 'trees':
        return SHOP_ITEMS.filter(item => item.type === 'tree');
      case 'decorations':
        return SHOP_ITEMS.filter(item => item.type === 'skin' || item.type === 'badge' || item.type === 'special');
      case 'boosts':
        return SHOP_ITEMS.filter(item => item.type === 'boost');
      default:
        return [];
    }
  };
  const handlePurchase = async (item: ShopItem) => {
    if (!item.available || item.comingSoon) return;
    if (userPoints < item.cost) {
      setPurchaseError('Not enough ROOTS!');
      setTimeout(() => setPurchaseError(null), 3000);
      return;
    }

    if (item.type === 'tree' && item.quantity) {
      setSelectedItem(item);
      setPurchaseError(null);
      setShowSuccess(false);
      
      try {
        await redeemPointsForTree(item.quantity);
        // Transaction complete - show success
        setShowSuccess(true);
        refetchForest();
        onPurchaseSuccess?.();
        
        // Hide success after 5 seconds
        setTimeout(() => {
          setShowSuccess(false);
          setSelectedItem(null);
        }, 5000);
      } catch (err) {
        console.error('Purchase error:', err);
        setPurchaseError('Transaction failed. Please try again.');
        setSelectedItem(null);
        setTimeout(() => setPurchaseError(null), 3000);
      }
    }
  };

  const canAfford = (cost: number) => userPoints >= cost;

  return (
    <div 
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-10000"
      onClick={onClose}
    >
      <div 
        className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-3xl max-h-[85vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header - Green Theme */}
        <div className="bg-linear-to-r from-green-600 to-emerald-600 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <ShopIcon size={32} className="text-white" />
              <div>
                <h2 className="text-xl font-bold text-white">ROOTS Shop</h2>
                <p className="text-green-100 text-sm">Spend your hard-earned ROOTS!</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="bg-white/20 backdrop-blur rounded-xl px-4 py-2 relative">
                <div className="text-green-100 text-xs flex items-center gap-1">
                  Your Balance
                  <button
                    onClick={() => setShowRootsInfo(!showRootsInfo)}
                    className="w-4 h-4 rounded-full bg-white/30 hover:bg-white/50 flex items-center justify-center transition-colors"
                    aria-label="What is ROOTS?"
                  >
                    <InfoIcon size={10} className="text-white" />
                  </button>
                </div>
                <div className="text-white font-bold text-lg flex items-center gap-1">
                  <LeafIcon size={18} className="text-green-300" /> {userPoints.toLocaleString()} ROOTS
                </div>
                
                {/* ROOTS Info Tooltip */}
                {showRootsInfo && (
                  <div className="absolute top-full right-0 mt-2 w-72 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 p-4 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 bg-green-100 dark:bg-green-900/50 rounded-full flex items-center justify-center shrink-0">
                        <LeafIcon size={24} className="text-green-600 dark:text-green-400" />
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-900 dark:text-white text-sm">What is ROOTS?</h4>
                        <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                          ROOTS is LumaRoots' on-chain reward token stored securely on Mantle blockchain.
                        </p>
                      </div>
                    </div>
                    <div className="mt-3 space-y-2 text-xs text-gray-600 dark:text-gray-400">
                      <div className="flex items-center gap-2">
                        <span className="text-green-500">💧</span>
                        <span>Earn <strong>10 ROOTS</strong> per daily water</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-orange-500">🔥</span>
                        <span>Bonus <strong>+5 ROOTS</strong> per streak day (max 7)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-emerald-500">🌳</span>
                        <span>Redeem <strong>10 ROOTS</strong> for 1 Virtual Tree</span>
                      </div>
                    </div>
                    <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                      <p className="text-[10px] text-gray-500 dark:text-gray-500 flex items-center gap-1">
                        <span className="text-green-500">✓</span> Stored on-chain • Cannot be manipulated
                      </p>
                    </div>
                    <button
                      onClick={() => setShowRootsInfo(false)}
                      className="absolute top-2 right-2 w-6 h-6 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center justify-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                    >
                      <CloseIcon size={12} />
                    </button>
                  </div>
                )}
              </div>
              <button
                onClick={onClose}
                className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white text-xl transition-all"
              >
                <CloseIcon size={20} />
              </button>
            </div>
          </div>
        </div>

        {/* Tabs - Green Theme */}
        <div className="flex border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 overflow-x-auto">
          {(['premium', 'trees', 'decorations', 'boosts'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 min-w-20 px-4 py-3 text-sm font-semibold transition-all flex items-center justify-center gap-1.5 ${
                activeTab === tab
                  ? 'text-green-600 dark:text-green-400 border-b-2 border-green-600 dark:border-green-400 bg-white dark:bg-gray-900'
                  : 'text-gray-500 dark:text-gray-400 hover:text-green-500 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              {tab === 'premium' && <><FlameIcon size={16} /> Premium</>}
              {tab === 'trees' && <><TreeIcon size={16} /> Trees</>}
              {tab === 'decorations' && <><SparkleIcon size={16} /> Decorations</>}
              {tab === 'boosts' && <><LightningIcon size={16} /> Boosts</>}
            </button>
          ))}
        </div>

        {/* Messages */}
        {purchaseError && (
          <div className="mx-6 mt-4 p-3 bg-red-100 dark:bg-red-900/30 border border-red-300 dark:border-red-700 rounded-lg text-red-700 dark:text-red-300 text-sm text-center flex items-center justify-center gap-2">
            <ErrorCircleIcon size={18} /> {purchaseError}
          </div>
        )}
        {showSuccess && (
          <div className="mx-6 mt-4 p-3 bg-green-100 dark:bg-green-900/30 border border-green-300 dark:border-green-700 rounded-lg text-sm text-center">
            <div className="text-green-700 dark:text-green-300 flex items-center justify-center gap-2 animate-pulse">
              <CheckCircleIcon size={18} /> Purchase successful! Trees added to your forest!
            </div>
            <div className="text-amber-600 dark:text-amber-400 text-xs mt-1">
              ⏳ Virtual tree will be ready in 30s-1 min. Refresh if not visible.
            </div>
          </div>
        )}
        {isProcessing && (
          <div className="mx-6 mt-4 p-3 bg-blue-100 dark:bg-blue-900/30 border border-blue-300 dark:border-blue-700 rounded-lg text-blue-700 dark:text-blue-300 text-sm text-center flex items-center justify-center gap-2">
            <div className="animate-spin h-4 w-4 border-2 border-blue-500 border-t-transparent rounded-full"></div>
            {isConfirming ? 'Confirming on blockchain...' : 'Processing transaction...'}
          </div>
        )}
        {premiumError && (
          <div className="mx-6 mt-4 p-3 bg-red-100 dark:bg-red-900/30 border border-red-300 dark:border-red-700 rounded-lg text-red-700 dark:text-red-300 text-sm text-center flex items-center justify-center gap-2">
            <ErrorCircleIcon size={18} /> {premiumError.message}
          </div>
        )}
        {premiumSuccess && (
          <div className="mx-6 mt-4 p-3 bg-green-100 dark:bg-green-900/30 border border-green-300 dark:border-green-700 rounded-lg text-sm text-center">
            <div className="text-green-700 dark:text-green-300 flex items-center justify-center gap-2 animate-pulse">
              <CheckCircleIcon size={18} /> Premium item purchased! Your garden is growing!
            </div>
            <div className="text-amber-600 dark:text-amber-400 text-xs mt-1">
              ⏳ Virtual tree will be ready in 30s-1 min. Refresh if not visible.
            </div>
          </div>
        )}

        {/* Items Grid - Points Items */}
        {activeTab !== 'premium' && (
        <div className="p-6 overflow-y-auto max-h-[50vh]">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {getItemsForTab().map((item) => (
              <div
                key={item.id}
                className={`relative bg-gray-50 dark:bg-gray-800 rounded-xl border-2 p-4 transition-all ${
                  item.comingSoon
                    ? 'border-gray-200 dark:border-gray-700 opacity-75'
                    : canAfford(item.cost)
                    ? 'border-green-300 dark:border-green-700 hover:border-green-500 hover:shadow-lg hover:scale-105 cursor-pointer'
                    : 'border-gray-200 dark:border-gray-700 opacity-60'
                }`}
                onClick={() => !item.comingSoon && canAfford(item.cost) && handlePurchase(item)}
              >
                {/* Badges */}
                {item.comingSoon && (
                  <div className="absolute -top-2 -right-2 bg-linear-to-r from-amber-500 to-orange-500 text-white text-xs font-bold px-2 py-1 rounded-full shadow-lg">
                    Soon™
                  </div>
                )}
                {item.id === 'tree-5' && !item.comingSoon && (
                  <div className="absolute -top-2 -right-2 bg-linear-to-r from-green-500 to-emerald-500 text-white text-xs font-bold px-2 py-1 rounded-full shadow-lg">
                    Best Value
                  </div>
                )}

                {/* Item Content */}
                <div className="flex justify-center mb-2">
                  {item.type === 'tree' && item.quantity 
                    ? Array(Math.min(item.quantity, 3)).fill(0).map((_, i) => (
                        <ShopItemIcon key={i} icon={item.icon} size={28} />
                      ))
                    : <ShopItemIcon icon={item.icon} size={36} />}
                </div>
                <div className="font-semibold text-gray-900 dark:text-white text-center text-sm mb-1">
                  {item.name}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400 text-center mb-3 line-clamp-2">
                  {item.description}
                </div>
                <div className={`text-center font-bold flex items-center justify-center gap-1 ${
                  canAfford(item.cost) && !item.comingSoon
                    ? 'text-green-600 dark:text-green-400'
                    : 'text-gray-400 dark:text-gray-500'
                }`}>
                  <LeafIcon size={16} className="text-green-500" /> {item.cost.toLocaleString()}
                </div>

                {/* Buy Button - Green Theme */}
                <button
                  disabled={item.comingSoon || !canAfford(item.cost) || isProcessing}
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePurchase(item);
                  }}
                  className={`w-full mt-3 px-3 py-2 rounded-lg text-sm font-semibold transition-all flex items-center justify-center gap-1.5 ${
                    item.comingSoon
                      ? 'bg-gray-100 dark:bg-gray-700 text-gray-400 cursor-not-allowed'
                      : canAfford(item.cost)
                      ? isProcessing && selectedItem?.id === item.id
                        ? 'bg-green-400 text-white cursor-wait'
                        : 'bg-green-600 hover:bg-green-700 text-white shadow-md hover:shadow-lg'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  {item.comingSoon
                    ? <><LockIcon size={14} /> Coming Soon</>
                    : isProcessing && selectedItem?.id === item.id
                    ? <><HourglassIcon size={14} /> Processing...</>
                    : canAfford(item.cost)
                    ? <><CartIcon size={14} /> Buy Now</>
                    : `Need ${(item.cost - userPoints).toLocaleString()} more`}
                </button>
              </div>
            ))}
          </div>

          {/* Empty state */}
          {getItemsForTab().every(item => item.comingSoon) && (
            <div className="text-center py-8">
              <div className="flex justify-center mb-3"><ConstructionIcon size={48} /></div>
              <p className="text-gray-600 dark:text-gray-400 font-medium">New items coming soon!</p>
              <p className="text-gray-500 text-sm mt-1">Keep earning ROOTS to be ready!</p>
            </div>
          )}
        </div>
        )}

        {/* Premium Tab Content */}
        {activeTab === 'premium' && (
          <div className="p-6 overflow-y-auto max-h-[50vh]">
            {/* Balance Info */}
            <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-200 dark:border-green-800">
              <div className="flex items-center justify-between">
                <div className="text-sm text-green-700 dark:text-green-300 flex items-center gap-2">
                  <img src={MantleLogo} alt="MNT" className="w-5 h-5" />
                  Your MNT Balance
                </div>
                <div className="font-bold text-green-600 dark:text-green-400 flex items-center gap-1">
                  <img src={MantleLogo} alt="MNT" className="w-4 h-4" />
                  {mntBalance ? `${parseFloat(mntBalance).toFixed(4)}` : 'Loading...'}
                </div>
              </div>
            </div>

            {/* Mantle Tree Card */}
            <div className="bg-linear-to-br from-green-50 to-emerald-50 dark:from-green-900/30 dark:to-emerald-900/30 rounded-xl border-2 border-green-300 dark:border-green-700 p-6">
              <div className="flex items-start gap-4">
                {/* Icon */}
                <div className="w-20 h-20 bg-linear-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg">
                  <TreeIcon size={48} className="text-white" />
                </div>

                {/* Info */}
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">{mantleTreeItem.name}</h3>
                    <span className="px-2 py-0.5 bg-green-500 text-white text-xs font-bold rounded-full">PREMIUM</span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                    {mantleTreeItem.description}
                  </p>
                  <div className="text-2xl font-bold text-green-600 dark:text-green-400 flex items-center gap-2">
                    <img src={MantleLogo} alt="MNT" className="w-6 h-6" />
                    {mantleTreeItem.price} MNT
                  </div>
                </div>
              </div>

              {/* Quantity Selector */}
              {(() => {
                const remaining = getRemainingPurchases(mantleTreeItem);
                const maxQuantity = Math.max(1, remaining);
                
                return (
              <div className="mt-4 pt-4 border-t border-green-200 dark:border-green-700">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Quantity (max {remaining}/day)</span>
                  <span className="text-sm text-green-600 dark:text-green-400">
                    {remaining} remaining today
                  </span>
                </div>
                {remaining > 0 ? (
                <>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setPremiumQuantity(Math.max(1, premiumQuantity - 1))}
                    disabled={premiumQuantity <= 1}
                    className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/50 hover:bg-green-200 dark:hover:bg-green-800 text-green-700 dark:text-green-300 font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    min="1"
                    max={maxQuantity}
                    value={Math.min(premiumQuantity, maxQuantity)}
                    onChange={(e) => setPremiumQuantity(Math.min(maxQuantity, Math.max(1, parseInt(e.target.value) || 1)))}
                    className="flex-1 text-center text-xl font-bold py-2 rounded-lg border-2 border-green-200 dark:border-green-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                  />
                  <button
                    onClick={() => setPremiumQuantity(Math.min(maxQuantity, premiumQuantity + 1))}
                    disabled={premiumQuantity >= maxQuantity}
                    className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/50 hover:bg-green-200 dark:hover:bg-green-800 text-green-700 dark:text-green-300 font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    +
                  </button>
                </div>

                {/* Total */}
                <div className="mt-3 p-3 bg-white/50 dark:bg-gray-800/50 rounded-lg">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 dark:text-gray-400">Total:</span>
                    <span className="text-xl font-bold text-green-600 dark:text-green-400 flex items-center gap-2">
                      <img src={MantleLogo} alt="MNT" className="w-5 h-5" />
                      {(parseFloat(mantleTreeItem.price) * Math.min(premiumQuantity, maxQuantity)).toFixed(4)} MNT
                    </span>
                  </div>
                </div>

                {/* Purchase Button */}
                <button
                  onClick={() => {
                    purchasePremiumItem(mantleTreeItem, Math.min(premiumQuantity, maxQuantity));
                  }}
                  disabled={isPremiumPurchasing || isPremiumConfirming || !hasEnoughBalance(mantleTreeItem, Math.min(premiumQuantity, maxQuantity))}
                  className="w-full mt-4 py-4 bg-linear-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 disabled:from-gray-400 disabled:to-gray-500 text-white rounded-xl font-bold text-lg transition-all shadow-lg hover:shadow-xl disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isPremiumPurchasing ? (
                    <><HourglassIcon size={20} /> Processing...</>
                  ) : isPremiumConfirming ? (
                    <><HourglassIcon size={20} /> Confirming...</>
                  ) : !hasEnoughBalance(mantleTreeItem, Math.min(premiumQuantity, maxQuantity)) ? (
                    'Insufficient MNT Balance'
                  ) : (
                    <><img src={MantleLogo} alt="MNT" className="w-5 h-5" /> Buy with MNT</>
                  )}
                </button>
                </>
                ) : (
                  <div className="text-center py-4 text-gray-500 dark:text-gray-400">
                    You've reached your daily limit. Come back tomorrow!
                  </div>
                )}
              </div>
                );
              })()}
            </div>

            {/* Coming Soon Section */}
            <div className="mt-6">
              <h4 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-3">COMING SOON</h4>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { name: 'Golden Mantle Tree', price: '0.005 MNT', icon: '🌟' },
                  { name: 'Forest Boost', price: '0.002 MNT', icon: '⚡' },
                ].map((item, i) => (
                  <div key={i} className="bg-gray-100 dark:bg-gray-800 rounded-xl p-4 opacity-60">
                    <div className="text-2xl mb-2">{item.icon}</div>
                    <div className="font-medium text-gray-700 dark:text-gray-300 text-sm">{item.name}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-500 flex items-center gap-1">
                      <img src={MantleLogo} alt="MNT" className="w-3 h-3" />
                      {item.price}
                    </div>
                    <div className="mt-2 px-2 py-1 bg-gray-200 dark:bg-gray-700 rounded text-xs text-gray-500 dark:text-gray-400 text-center">
                      Coming Soon
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="px-6 py-4 bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
              <LightbulbIcon size={16} className="text-green-500" />
              <span>Earn ROOTS by watering your forest daily!</span>
            </div>
            <div className="text-green-600 dark:text-green-400 font-medium">
              +{forest?.totalTrees ? forest.totalTrees * 10 : 10} ROOTS/water
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============ SHOP BUTTON (Prominent Card) ============
interface ShopButtonProps {
  onClick: () => void;
  points: number;
}

export function ShopButton({ onClick, points }: ShopButtonProps) {
  const [showInfo, setShowInfo] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={onClick}
        className="w-full bg-linear-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white rounded-xl shadow-lg p-4 transition-all hover:scale-[1.02] hover:shadow-xl"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <ShopIcon size={28} className="text-white" />
            </div>
            <div className="text-left">
              <div className="font-bold text-lg">ROOTS Shop</div>
              <div className="text-green-100 text-sm">Buy trees, skins & more!</div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold flex items-center gap-1">
              <LeafIcon size={22} className="text-green-300" /> {points.toLocaleString()}
            </div>
            <div className="text-green-100 text-sm flex items-center gap-1 justify-end">
              Your ROOTS
              <span
                onClick={(e) => {
                  e.stopPropagation();
                  setShowInfo(!showInfo);
                }}
                className="w-4 h-4 rounded-full bg-white/30 hover:bg-white/50 flex items-center justify-center cursor-pointer transition-colors"
              >
                <InfoIcon size={10} />
              </span>
            </div>
          </div>
        </div>
      </button>
      
      {/* ROOTS Info Popup - appears below the button */}
      {showInfo && (
        <div 
          className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 p-4 z-50 animate-in fade-in slide-in-from-top-2 duration-200"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-start gap-3">
            <div className="w-12 h-12 bg-linear-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center shrink-0 shadow-lg">
              <LeafIcon size={28} className="text-white" />
            </div>
            <div className="flex-1">
              <h4 className="font-bold text-gray-900 dark:text-white">What is ROOTS?</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                ROOTS is LumaRoots' on-chain reward token stored on Mantle blockchain.
              </p>
            </div>
            <button
              onClick={() => setShowInfo(false)}
              className="w-6 h-6 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center justify-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors shrink-0"
            >
              <CloseIcon size={14} />
            </button>
          </div>
          
          <div className="mt-4 grid grid-cols-1 gap-2">
            <div className="flex items-center gap-3 p-2 bg-green-50 dark:bg-green-900/30 rounded-lg">
              <span className="text-xl">💧</span>
              <div className="text-sm">
                <span className="text-gray-900 dark:text-white font-semibold">+10 ROOTS</span>
                <span className="text-gray-500 dark:text-gray-400"> per daily water</span>
              </div>
            </div>
            <div className="flex items-center gap-3 p-2 bg-orange-50 dark:bg-orange-900/30 rounded-lg">
              <span className="text-xl">🔥</span>
              <div className="text-sm">
                <span className="text-gray-900 dark:text-white font-semibold">+5 ROOTS</span>
                <span className="text-gray-500 dark:text-gray-400"> per streak day (max 7 days)</span>
              </div>
            </div>
            <div className="flex items-center gap-3 p-2 bg-emerald-50 dark:bg-emerald-900/30 rounded-lg">
              <span className="text-xl">🌳</span>
              <div className="text-sm">
                <span className="text-gray-900 dark:text-white font-semibold">10 ROOTS</span>
                <span className="text-gray-500 dark:text-gray-400"> = 1 Virtual Tree</span>
              </div>
            </div>
          </div>
          
          <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700 flex items-center gap-2 text-xs text-gray-500 dark:text-gray-500">
            <CheckCircleIcon size={14} className="text-green-500" />
            <span>Stored securely on-chain • Cannot be manipulated</span>
          </div>
        </div>
      )}
    </div>
  );
}

// ============ COMBINED SHOP CARD (Button + Modal) ============
interface ShopCardProps {
  onPurchaseSuccess?: () => void;
}

export function ShopCard({ onPurchaseSuccess }: ShopCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { forest } = useUserForest();
  
  return (
    <>
      <ShopButton onClick={() => setIsOpen(true)} points={forest?.points ?? 0} />
      <ShopModal 
        isOpen={isOpen} 
        onClose={() => setIsOpen(false)} 
        onPurchaseSuccess={onPurchaseSuccess}
      />
    </>
  );
}
