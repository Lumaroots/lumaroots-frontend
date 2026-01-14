import { useState, useMemo, useEffect, type ReactNode } from 'react';
import { usePrivy, useWallets } from '@privy-io/react-auth';
import { useNFTCertificates } from '../../hooks/useNFTCertificates';
import { useWaterPlant } from '../../hooks/useWaterPlant';
import { useUserForest } from '../../hooks/useUserForest';
import { useClaimFreeTree } from '../../hooks/useClaimFreeTree';
import { Toast } from '../ui/Toast';
import { HowToPlayModal } from '../ui/HowToPlayModal';
import { ClaimFreeTreeCard } from '../game/ClaimFreeTreeCard';
import { ShopModal, ShopCard } from '../game/ShopCard';
import { shareGardenStats } from '../../services/share.service';
import { 
  SeedlingIcon, LeafIcon, TreeIcon, PineTreeIcon, 
  StarIcon, HeartIcon, FlameIcon, GlobeIcon, TrophyIcon,
  WaterDropIcon, GameIcon, GiftIcon, WarningIcon, CheckIcon, 
  CelebrationIcon, ArrowRightIcon, HomeIcon, ShopIcon, ChartIcon, PlusIcon,
  RefreshIcon, CloseIcon, HelpIcon
} from '../ui/Icons';

// Water Success Modal Component
interface WaterSuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  pointsEarned: number;
  totalPoints: number;
  streak: number;
  treesCount: number;
}

function WaterSuccessModal({ isOpen, onClose, pointsEarned, totalPoints, streak, treesCount }: WaterSuccessModalProps) {
  if (!isOpen) return null;
  
  return (
    <div 
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50"
      onClick={onClose}
    >
      <div 
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-sm w-full overflow-hidden animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Success Header */}
        <div className="bg-linear-to-r from-green-500 to-emerald-600 p-6 text-white text-center relative">
          <button 
            onClick={onClose}
            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
          >
            <CloseIcon size={16} />
          </button>
          <div className="w-20 h-20 mx-auto mb-3 bg-white/20 rounded-full flex items-center justify-center animate-bounce">
            <WaterDropIcon size={48} className="text-white" />
          </div>
          <h2 className="text-2xl font-bold">Watering Complete!</h2>
          <p className="text-green-100 mt-1">Your trees are growing stronger</p>
        </div>
        
        {/* Points Earned */}
        <div className="p-6 space-y-4">
          {/* Main Points Display */}
          <div className="bg-linear-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl p-4 text-center border border-green-200 dark:border-green-800">
            <div className="text-sm text-green-600 dark:text-green-400 mb-1">ROOTS Earned</div>
            <div className="text-4xl font-bold text-green-600 flex items-center justify-center gap-2">
              <LeafIcon size={32} className="text-green-500" />
              +{pointsEarned}
            </div>
          </div>
          
          {/* Stats Grid */}
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3">
              <div className="text-lg font-bold text-gray-900 dark:text-white">{totalPoints.toLocaleString()}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400">Total ROOTS</div>
            </div>
            <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3">
              <div className="text-lg font-bold text-orange-500 flex items-center justify-center gap-1">
                <FlameIcon size={16} /> {streak}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400">Day Streak</div>
            </div>
            <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3">
              <div className="text-lg font-bold text-green-600 dark:text-green-400">{treesCount}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400">Trees</div>
            </div>
          </div>

          {/* Points Update Notice */}
          <div className="bg-amber-50 dark:bg-amber-900/20 rounded-lg p-3 text-center border border-amber-200 dark:border-amber-800">
            <div className="text-xs text-amber-600 dark:text-amber-400">
              ⏳ Points may take a moment to update on-chain. Refresh if needed.
            </div>
          </div>
          
          {/* Streak Bonus Info */}
          {streak > 1 && (
            <div className="bg-orange-50 dark:bg-orange-900/20 rounded-lg p-3 text-center border border-orange-200 dark:border-orange-800">
              <div className="text-sm text-orange-600 dark:text-orange-400">
                🔥 {streak} day streak! Keep watering daily for bonus ROOTS!
              </div>
            </div>
          )}
          
          {/* Close Button */}
          <button
            onClick={onClose}
            className="w-full py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-semibold transition-colors"
          >
            Awesome!
          </button>
        </div>
      </div>
    </div>
  );
}

// Tree type for categorization
type TreeType = 'virtual' | 'premium' | 'real';

// Tree interface untuk display
interface Tree {
  id: string;
  speciesName: string;
  isMantleTree: boolean;
  isPremium?: boolean; // Premium virtual tree (MNT purchase)
  treeType: TreeType;
  growthStage: number;
  plantedAt: string;
  lastWateredAt: string;
  waterCount: number;
  realTreeLocation?: string;
  nftTokenId?: number;
}

// Tree icon component based on growth stage
const TreeGrowthIcon = ({ tree, size = 48 }: { tree: Tree; size?: number }) => {
  const icons: ReactNode[] = tree.isMantleTree
    // Virtual Mantle tree stages
    ? [
        <SeedlingIcon key="s" size={size} />,
        <LeafIcon key="l" size={size} />,
        <TreeIcon key="t" size={size} />,
        <PineTreeIcon key="p" size={size} />,
        <HeartIcon key="h" size={size} />,
      ]
    // Real tree stages
    : [
        <SeedlingIcon key="s" size={size} />,
        <LeafIcon key="l" size={size} />,
        <TreeIcon key="t" size={size} />,
        <PineTreeIcon key="p" size={size} />,
        <PineTreeIcon key="p2" size={size} />,
      ];
  return icons[tree.growthStage] || icons[0];
};

// Growth stage icons for watering station display  
const GrowthStageIcons = [SeedlingIcon, LeafIcon, TreeIcon, PineTreeIcon, PineTreeIcon];

// Get growth stage icon by index
const GrowthStageIcon = ({ stage, size = 24 }: { stage: number; size?: number }) => {
  const IconComponent = GrowthStageIcons[Math.min(stage, GrowthStageIcons.length - 1)];
  return <IconComponent size={size} />;
};

// Tree stage name
const getTreeStageName = (stage: number) => {
  return ['Seed', 'Sprout', 'Sapling', 'Tree', 'Big Tree'][stage] || 'Seed';
};

// Calculate growth stage based on water count
const calculateGrowthStage = (waterCount: number): number => {
  if (waterCount >= 50) return 4; // Big Tree
  if (waterCount >= 30) return 3; // Tree
  if (waterCount >= 15) return 2; // Sapling
  if (waterCount >= 5) return 1;  // Sprout
  return 0; // Seed
};

// Calculate points with tree multiplier
const calculatePoints = (waterCount: number, treeCount: number): number => {
  const basePointsPerWater = 10;
  const pointsPerTree = 50;
  const multiplier = Math.max(1, treeCount); // At least 1x multiplier
  return (waterCount * basePointsPerWater * multiplier) + (treeCount * pointsPerTree);
};

// Calculate points earned per water action
const getPointsPerWater = (treeCount: number): number => {
  const basePointsPerWater = 10;
  const multiplier = Math.max(1, treeCount);
  return basePointsPerWater * multiplier;
};

// Share Stats Button Component
function ShareStatsButton({ userData }: { 
  userData: { 
    totalTrees: number;
    virtualTrees: number;
    totalRealTrees: number;
    totalPoints: number;
    streak: number;
    level: number;
  } 
}) {
  const { wallets } = useWallets();
  const [isSharing, setIsSharing] = useState(false);
  
  const handleShare = async () => {
    if (!wallets[0]?.address) return;
    
    setIsSharing(true);
    try {
      await shareGardenStats({
        walletAddress: wallets[0].address,
        totalTrees: userData.totalTrees,
        virtualTrees: userData.virtualTrees,
        realTrees: userData.totalRealTrees,
        totalPoints: userData.totalPoints,
        streak: userData.streak,
        level: userData.level,
        co2Offset: userData.totalRealTrees * 21, // Estimated CO2 offset per tree
      });
    } finally {
      setIsSharing(false);
    }
  };
  
  return (
    <button
      onClick={handleShare}
      disabled={isSharing}
      className="w-full bg-linear-to-r from-gray-900 to-gray-800 dark:from-gray-800 dark:to-gray-700 hover:from-gray-800 hover:to-gray-700 text-white rounded-xl shadow-lg p-3 transition-all hover:scale-[1.01] hover:shadow-xl disabled:opacity-50 flex items-center justify-center gap-2"
    >
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
      <span className="font-semibold">{isSharing ? 'Generating...' : 'Share My Garden Stats'}</span>
    </button>
  );
}

export function GardenTab() {
  const { authenticated } = usePrivy();
  const { certificates, isLoading, error, refetch } = useNFTCertificates();
  
  // User forest data from new contract
  const { 
    forest, 
    pointsSettings, 
    waterPointsPreview,
    refetch: refetchForest 
  } = useUserForest();
  
  // Claim free tree hook
  const { hasClaimed, refetch: refetchClaim } = useClaimFreeTree();
  
  // On-chain watering hook
  const {
    plantData,
    waterStatus,
    growthStage: onChainGrowthStage,
    waterPlant: doWaterPlant,
    isWatering: isWateringOnChain,
    isConfirming,
    isSuccess: waterSuccess,
    error: waterError,
    formatTimeRemaining,
    refetch: refetchWater,
  } = useWaterPlant();
  
  const [selectedTree, setSelectedTree] = useState<Tree | null>(null);
  const [showWaterSuccessModal, setShowWaterSuccessModal] = useState(false);
  const [waterPointsEarned, setWaterPointsEarned] = useState(0);
  const [showErrorToast, setShowErrorToast] = useState(false);
  const [showPointsShop, setShowPointsShop] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showHowToPlay, setShowHowToPlay] = useState(false);

  // Check if user needs to claim free tree
  const needsToClaimFreeTree = authenticated && !hasClaimed && forest?.totalTrees === 0;

  // Handle refresh all data
  const handleRefreshAll = async () => {
    setIsRefreshing(true);
    await Promise.all([
      refetch(),
      refetchForest(),
      refetchWater(),
    ]);
    setTimeout(() => setIsRefreshing(false), 500);
  };

  // Listen for purchaseSuccess event to auto-refresh NFTs
  useEffect(() => {
    const handlePurchaseSuccess = () => {
      refetch();
      refetchForest();
    };
    
    window.addEventListener('purchaseSuccess', handlePurchaseSuccess);
    return () => {
      window.removeEventListener('purchaseSuccess', handlePurchaseSuccess);
    };
  }, [refetch, refetchForest]);

  // Refresh all data when claim succeeds
  const handleClaimSuccess = () => {
    refetchForest();
    refetchClaim();
    refetchWater();
  };

  // Calculate points earned from watering
  const calculatePointsEarned = () => {
    const basePoints = pointsSettings?.pointsPerWater || 10;
    const treesCount = forest?.totalTrees || 1;
    const streakBonus = Math.min(waterStreak, pointsSettings?.maxStreakBonus || 7) * (pointsSettings?.streakBonusPoints || 5);
    return (basePoints * treesCount) + streakBonus;
  };

  // Show modal on water success
  const handleWaterSuccess = () => {
    setWaterPointsEarned(calculatePointsEarned());
    setShowWaterSuccessModal(true);
    refetchForest(); // Refresh points after watering
  };

  // Show toast on water error
  const handleWaterError = () => {
    setShowErrorToast(true);
  };

  // Use on-chain water count for growth calculation
  const totalWaterCount = plantData ? Number(plantData.totalWaterCount) : 0;
  const waterStreak = plantData ? Number(plantData.waterStreak) : 0;
  
  // Transform NFT certificates to Tree format - using on-chain water count
  const trees = useMemo((): Tree[] => {
    if (!certificates || certificates.length === 0) return [];
    
    return certificates.map((cert, index) => {
      // Get species name from metadata
      const rawSpeciesName = cert.metadata?.name || 
        cert.metadata?.attributes?.find(attr => attr.trait_type === 'Species')?.value as string ||
        'Tree';
      
      // Format as "Real Tree {SpeciesName} #{index}"
      const speciesName = `Real Tree ${rawSpeciesName} #${index + 1}`;
      
      // Get location from metadata attributes
      const realTreeLocation = 
        cert.metadata?.attributes?.find(attr => attr.trait_type === 'Country')?.value as string ||
        cert.metadata?.attributes?.find(attr => attr.trait_type === 'Location')?.value as string ||
        undefined;
      
      // Get planted date from metadata
      const plantedAt = cert.metadata?.properties?.planted_at ||
        cert.metadata?.attributes?.find(attr => attr.trait_type === 'Planted Date')?.value as string ||
        new Date().toISOString();
      
      // Use on-chain growth stage for all trees (shared per user)
      return {
        id: cert.tokenId.toString(),
        speciesName,
        isMantleTree: false, // Real NFT trees are not virtual
        treeType: 'real' as TreeType,
        growthStage: calculateGrowthStage(totalWaterCount),
        plantedAt,
        lastWateredAt: plantData ? new Date(Number(plantData.lastWaterTime) * 1000).toISOString() : plantedAt,
        waterCount: totalWaterCount,
        realTreeLocation,
        nftTokenId: Number(cert.tokenId),
      };
    });
  }, [certificates, totalWaterCount, plantData]);

  // Generate virtual trees from forest data
  // virtualTrees from contract includes both regular and premium
  // premiumTrees is tracked separately
  const virtualTrees = useMemo((): Tree[] => {
    const totalVirtual = forest?.virtualTrees ?? 0;
    const premiumCount = forest?.premiumTrees ?? 0;
    // Regular virtual = total virtual - premium (since premium adds to virtualTrees in contract)
    const regularCount = Math.max(0, totalVirtual - premiumCount);
    
    if (totalVirtual === 0) return [];
    
    const trees: Tree[] = [];
    
    // Add regular virtual trees (including starter tree)
    for (let i = 0; i < regularCount; i++) {
      trees.push({
        id: `virtual-${i + 1}`,
        speciesName: i === 0 ? 'Starter Tree' : `Virtual Tree #${i + 1}`,
        isMantleTree: true,
        isPremium: false,
        treeType: 'virtual' as TreeType,
        growthStage: calculateGrowthStage(totalWaterCount),
        plantedAt: new Date().toISOString(),
        lastWateredAt: plantData ? new Date(Number(plantData.lastWaterTime) * 1000).toISOString() : new Date().toISOString(),
        waterCount: totalWaterCount,
      });
    }
    
    // Add premium virtual trees (MNT purchases)
    for (let i = 0; i < premiumCount; i++) {
      trees.push({
        id: `premium-${i + 1}`,
        speciesName: `Premium Virtual Tree #${i + 1}`,
        isMantleTree: true,
        isPremium: true,
        treeType: 'premium' as TreeType,
        growthStage: calculateGrowthStage(totalWaterCount),
        plantedAt: new Date().toISOString(),
        lastWateredAt: plantData ? new Date(Number(plantData.lastWaterTime) * 1000).toISOString() : new Date().toISOString(),
        waterCount: totalWaterCount,
      });
    }
    
    return trees;
  }, [forest?.virtualTrees, forest?.premiumTrees, totalWaterCount, plantData]);

  // Combined trees (virtual + real)
  const allTrees = useMemo(() => [...virtualTrees, ...trees], [virtualTrees, trees]);

  // User stats from contract data
  const userData = useMemo(() => ({
    totalRealTrees: trees.length,
    virtualTrees: forest?.virtualTrees ?? 0,
    totalTrees: forest?.totalTrees ?? allTrees.length,
    totalPoints: forest?.points ?? calculatePoints(totalWaterCount, allTrees.length),
    pointsPerWater: waterPointsPreview?.totalPoints ?? getPointsPerWater(allTrees.length),
    pointsToNextTree: pointsSettings?.pointsPerVirtualTree ?? 500,
    level: Math.floor(totalWaterCount / 10) + 1,
    streak: waterStreak,
  }), [trees.length, forest, allTrees.length, totalWaterCount, waterStreak, waterPointsPreview, pointsSettings]);

  // Check if can water (using on-chain status)
  const canWaterNow = waterStatus?.canWater ?? false;
  const timeRemaining = waterStatus?.timeRemaining ?? BigInt(0);

  // Handle water action (on-chain)
  const handleWater = async () => {
    if (!authenticated || !canWaterNow) return;
    
    try {
      await doWaterPlant();
      // Show success toast
      handleWaterSuccess();
    } catch (err) {
      console.error('Water error:', err);
      // Show error toast
      handleWaterError();
    }
  };

  // Combined loading/confirming state
  const isWatering = isWateringOnChain || isConfirming;

  // Loading state
  if (isLoading) {
    return (
      <div className="p-4 md:p-6 space-y-6 max-w-6xl mx-auto">
        <div className="text-center py-12">
          <div className="mb-4 animate-bounce flex justify-center">
            <SeedlingIcon size={64} />
          </div>
          <h3 className="text-xl font-bold text-foreground mb-2">
            Loading your forest...
          </h3>
          <p className="text-muted-foreground">
            Fetching your trees from the blockchain
          </p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="p-4 md:p-6 space-y-6 max-w-6xl mx-auto">
        <div className="text-center py-12">
          <div className="mb-4 flex justify-center"><WarningIcon size={64} /></div>
          <h3 className="text-xl font-bold text-foreground mb-2">
            Error loading forest
          </h3>
          <p className="text-muted-foreground mb-4">
            {error.message}
          </p>
          <button
            onClick={refetch}
            className="px-6 py-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg font-semibold transition-all"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-6xl mx-auto">
      {/* Water Success Modal */}
      <WaterSuccessModal
        isOpen={showWaterSuccessModal}
        onClose={() => setShowWaterSuccessModal(false)}
        pointsEarned={waterPointsEarned}
        totalPoints={forest?.points || 0}
        streak={waterStreak}
        treesCount={forest?.totalTrees || 0}
      />
      
      {/* How to Play Modal */}
      <HowToPlayModal
        isOpen={showHowToPlay}
        onClose={() => setShowHowToPlay(false)}
      />
      
      {/* Error Toast */}
      <Toast
        isVisible={showErrorToast}
        message={waterError?.message || "Failed to water. Please try again."}
        type="error"
        duration={4000}
        onClose={() => setShowErrorToast(false)}
      />
      
      {/* Points Shop Modal */}
      <ShopModal 
        isOpen={showPointsShop} 
        onClose={() => setShowPointsShop(false)}
        onPurchaseSuccess={() => {
          refetchForest();
        }}
      />

      {/* Claim Free Tree Card - Show for new users */}
      {needsToClaimFreeTree && (
        <ClaimFreeTreeCard onSuccess={handleClaimSuccess} />
      )}
      
      {/* Header with Stats */}
      <div className="text-center space-y-2">
        <h1 className="text-3xl md:text-4xl font-bold text-primary flex items-center justify-center gap-2">
          <HomeIcon size={32} /> My Garden
        </h1>
        <p className="text-muted-foreground">
          Nurture your trees daily and watch them grow!
        </p>
      </div>

      {/* Points & Stats Cards */}
      <div data-tutorial="garden-stats" className="grid grid-cols-2 md:grid-cols-5 gap-3 md:gap-4">
        {/* Points - Clickable to open shop */}
        <button 
          onClick={() => setShowPointsShop(true)}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4 border border-gray-100 dark:border-gray-700 hover:border-amber-400 hover:shadow-xl transition-all text-left group"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-linear-to-br from-yellow-400 to-orange-500 flex items-center justify-center text-lg shadow group-hover:scale-110 transition-transform">
              <StarIcon size={20} />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">{userData.totalPoints.toLocaleString()}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">Points <ShopIcon size={14} /></div>
            </div>
          </div>
        </button>
        
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4 border border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-linear-to-br from-purple-400 to-pink-500 flex items-center justify-center text-lg shadow">
              <HeartIcon size={20} />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">{userData.virtualTrees}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400">Virtual</div>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4 border border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-linear-to-br from-green-400 to-emerald-500 flex items-center justify-center text-lg shadow">
              <TreeIcon size={20} />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">{userData.totalRealTrees}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400">Real Trees</div>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4 border border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-linear-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-lg shadow">
              <ChartIcon size={20} />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">{userData.level}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400">Level</div>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4 border border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-linear-to-br from-orange-400 to-red-500 flex items-center justify-center text-lg shadow">
              <FlameIcon size={20} />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">{userData.streak}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400">Streak</div>
            </div>
          </div>
        </div>
      </div>

      {/* How to Play Link */}
      <div className="flex justify-center">
        <button
          onClick={() => setShowHowToPlay(true)}
          className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300 transition-colors group"
        >
          <HelpIcon size={18} className="group-hover:scale-110 transition-transform" />
          <span>How does LumaRoots work?</span>
          <ArrowRightIcon size={16} className="group-hover:translate-x-1 transition-transform" />
        </button>
      </div>

      {/* Share Stats Button */}
      {authenticated && allTrees.length > 0 && (
        <ShareStatsButton userData={userData} />
      )}

      {/* Water Button - Single daily action (on-chain) */}
      {authenticated && allTrees.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-5 border border-gray-100 dark:border-gray-700">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            {/* Water Status */}
            <div className="text-center md:text-left">
              <div className="flex items-center gap-2 justify-center md:justify-start">
                <FlameIcon size={24} />
                <span className="text-xl font-bold text-gray-900 dark:text-white">{waterStreak} day streak</span>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 flex items-center gap-1">
                Total waters: {totalWaterCount} &bull; <GrowthStageIcon stage={onChainGrowthStage} size={18} /> Growth Stage: {onChainGrowthStage + 1}/5
              </p>
            </div>
            
            {/* Water Button */}
            {canWaterNow ? (
              <button
                onClick={handleWater}
                disabled={isWatering || !authenticated}
                className="w-full md:w-auto px-8 py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-105 shadow-lg flex items-center gap-2 justify-center"
              >
                {isWatering ? (
                  isConfirming ? <><span className="animate-pulse">⏳</span> Confirming...</> : <><WaterDropIcon size={20} /> Watering...</>
                ) : (
                  <><WaterDropIcon size={20} /> Water Your Forest (+{userData.pointsPerWater} pts)</>
                )}
              </button>
            ) : (
              <div className="w-full md:w-auto px-8 py-3 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-xl font-semibold text-center flex items-center gap-2 justify-center">
                <CheckIcon size={20} /> {formatTimeRemaining(timeRemaining)}
              </div>
            )}
          </div>
          
          {/* Success/Error Messages */}
          {waterSuccess && (
            <div className="mt-3 p-2 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-lg text-center text-sm flex items-center justify-center gap-2">
              <CelebrationIcon size={18} /> Forest watered successfully! Your trees are growing.
            </div>
          )}
          {waterError && (
            <div className="mt-3 p-2 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-lg text-center text-sm flex items-center justify-center gap-2">
              <WarningIcon size={18} /> {waterError.message}
            </div>
          )}
        </div>
      )}

      {/* Points Shop Card */}
      {authenticated && (
        <ShopCard 
          onPurchaseSuccess={() => {
            refetchForest();
            refetch();
          }}
        />
      )}

      {/* Quick Navigation Links */}
      {authenticated && allTrees.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {/* Link to 3D Forest */}
          <button
            onClick={() => window.location.hash = '#forest3d'}
            className="bg-linear-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-xl shadow-lg p-4 transition-all hover:scale-[1.02] hover:shadow-xl"
          >
            <div className="flex items-center justify-center gap-3">
              <PineTreeIcon size={28} />
              <div className="text-left">
                <div className="font-bold">Explore 3D Forest</div>
                <div className="text-emerald-100 text-sm">{allTrees.length} trees in immersive view</div>
              </div>
              <ArrowRightIcon size={24} />
            </div>
          </button>
          
          {/* Link to Certificates - Always show for navigation */}
          <button
            onClick={() => window.location.hash = '#certificates'}
            className="bg-linear-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white rounded-xl shadow-lg p-4 transition-all hover:scale-[1.02] hover:shadow-xl"
          >
            <div className="flex items-center justify-center gap-3">
              <TrophyIcon size={28} />
              <div className="text-left">
                <div className="font-bold">View NFT Certificates</div>
                <div className="text-amber-100 text-sm">{trees.length > 0 ? `${trees.length} real tree certificates` : 'Plant real trees to earn'}</div>
              </div>
              <ArrowRightIcon size={24} />
            </div>
          </button>
        </div>
      )}

      {/* Tree Grid */}
      <div data-tutorial="garden-trees" className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 md:p-8 border border-gray-100 dark:border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <TreeIcon size={24} /> My Trees
          </h2>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-500 dark:text-gray-400">{allTrees.length} total</span>
            <button
              onClick={handleRefreshAll}
              disabled={isRefreshing}
              className="p-2 rounded-lg bg-green-100 dark:bg-green-900/30 hover:bg-green-200 dark:hover:bg-green-900/50 text-green-600 dark:text-green-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              title="Refresh trees data"
            >
              <RefreshIcon size={18} className={isRefreshing ? 'animate-spin' : ''} />
            </button>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-6">
          {/* Tree Cards - Virtual + Real */}
          {allTrees.map((tree) => (
            <button
              key={tree.id}
              onClick={() => setSelectedTree(tree)}
              className="bg-gray-50 dark:bg-gray-700/50 hover:bg-green-50 dark:hover:bg-green-900/20 border border-gray-200 dark:border-gray-600 hover:border-green-400 dark:hover:border-green-600 rounded-xl p-3 md:p-4 transition-all hover:scale-105 hover:shadow-lg"
            >
              {/* Tree Icon */}
              <div className="mb-2 flex justify-center">
                <TreeGrowthIcon tree={tree} size={48} />
              </div>
              
              {/* Tree Name */}
              <div className="font-semibold text-gray-900 dark:text-white text-sm mb-0.5 truncate">
                {tree.speciesName}
              </div>
              
              {/* Stage */}
              <div className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                {getTreeStageName(tree.growthStage)}
              </div>
              
              {/* Badges */}
              <div className="flex flex-wrap gap-1 justify-center">
                {tree.isMantleTree ? (
                  <span className="px-1.5 py-0.5 bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300 text-[10px] rounded-full font-semibold flex items-center gap-0.5">
                    <GameIcon size={10} /> Mantle Tree
                  </span>
                ) : (
                  <>
                    <span className="px-1.5 py-0.5 bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300 text-[10px] rounded-full font-semibold flex items-center gap-0.5">
                      <TrophyIcon size={10} /> NFT #{tree.nftTokenId}
                    </span>
                    {tree.realTreeLocation && (
                      <span className="px-1.5 py-0.5 bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 text-[10px] rounded-full font-semibold flex items-center gap-0.5">
                        <GlobeIcon size={10} /> {tree.realTreeLocation}
                      </span>
                    )}
                  </>
                )}
                
                {!canWaterNow && (
                  <span className="px-1.5 py-0.5 bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 text-[10px] rounded-full flex items-center gap-0.5">
                    <CheckIcon size={10} /> Watered
                  </span>
                )}
              </div>
            </button>
          ))}

          {/* Add Tree Slot */}
          <button
            onClick={() => window.location.hash = '#donate'}
            className="bg-gray-50 dark:bg-gray-700/30 hover:bg-green-50 dark:hover:bg-green-900/20 border-2 border-dashed border-gray-300 dark:border-gray-600 hover:border-green-400 dark:hover:border-green-500 rounded-xl p-3 md:p-4 transition-all hover:scale-105 flex flex-col items-center justify-center min-h-[140px]"
          >
            <div className="mb-2"><PlusIcon size={40} /></div>
            <div className="font-semibold text-gray-700 dark:text-gray-200 text-sm">Plant New Tree</div>
            <div className="text-[10px] text-gray-500 dark:text-gray-400 mt-0.5">Donate to add</div>
          </button>
        </div>
      </div>

      {/* Tree Detail Modal */}
      {selectedTree && (
        <div 
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
          onClick={() => setSelectedTree(null)}
        >
          <div 
            className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl p-6 max-w-md w-full border border-gray-100 dark:border-gray-700"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Tree Icon */}
            <div className="text-8xl text-center mb-4 flex justify-center">
              <TreeGrowthIcon tree={selectedTree} size={96} />
            </div>
            
            {/* Tree Info */}
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white text-center mb-2">
              {selectedTree.speciesName}
            </h3>
            
            {/* Tree Type Badge */}
            <div className="flex justify-center mb-4">
              {selectedTree.isMantleTree ? (
                <span className="px-4 py-1.5 bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300 text-sm rounded-full font-semibold flex items-center gap-1">
                  <GameIcon size={16} /> Mantle Tree (Virtual)
                </span>
              ) : (
                <span className="px-4 py-1.5 bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300 text-sm rounded-full font-semibold flex items-center gap-1">
                  <GlobeIcon size={16} /> Real Tree
                </span>
              )}
            </div>
            
            <div className="space-y-3 text-sm">
              <div className="flex justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <span className="text-gray-500 dark:text-gray-400">Growth Stage:</span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {getTreeStageName(selectedTree.growthStage)}
                </span>
              </div>
              
              <div className="flex justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <span className="text-gray-500 dark:text-gray-400">Planted:</span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {new Date(selectedTree.plantedAt).toLocaleDateString()}
                </span>
              </div>
              
              <div className="flex justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <span className="text-gray-500 dark:text-gray-400">Water Count:</span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {selectedTree.waterCount} times
                </span>
              </div>
              
              {selectedTree.realTreeLocation && (
                <div className="flex justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  <span className="text-gray-500 dark:text-gray-400">Real Location:</span>
                  <span className="font-semibold text-green-600 dark:text-green-400 flex items-center gap-1">
                    <GlobeIcon size={16} /> {selectedTree.realTreeLocation}
                  </span>
                </div>
              )}
              
              {selectedTree.nftTokenId && (
                <div className="flex justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  <span className="text-gray-500 dark:text-gray-400">NFT Certificate:</span>
                  <span className="font-semibold text-green-600 dark:text-green-400">
                    #{selectedTree.nftTokenId}
                  </span>
                </div>
              )}
              
              {/* Global Watering Status */}
              <div className="flex justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <span className="text-gray-500 dark:text-gray-400 flex items-center gap-1"><FlameIcon size={16} /> Water Streak:</span>
                <span className="font-semibold text-orange-600 dark:text-orange-400">
                  {waterStreak} days
                </span>
              </div>
            </div>
            
            {/* Action Buttons */}
            <div data-tutorial="garden-water-btn" className="mt-6 space-y-2">
              {canWaterNow ? (
                <button
                  onClick={() => {
                    handleWater();
                    setSelectedTree(null);
                  }}
                  disabled={isWatering || !authenticated}
                  className="w-full px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-semibold disabled:opacity-50 transition-all shadow-lg flex items-center gap-2 justify-center"
                >
                  {isWatering ? <><WaterDropIcon size={20} /> Watering...</> : <><WaterDropIcon size={20} /> Water Forest (+10 pts)</>}
                </button>
              ) : (
                <div className="w-full px-6 py-3 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-xl font-semibold text-center flex items-center gap-2 justify-center">
                  <CheckIcon size={20} /> {formatTimeRemaining(timeRemaining)}
                </div>
              )}
              
              <button
                onClick={() => setSelectedTree(null)}
                className="w-full px-6 py-3 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-xl font-semibold transition-all"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Empty State (if no trees) */}
      {allTrees.length === 0 && !needsToClaimFreeTree && (
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700">
          <div className="mb-4 flex justify-center"><SeedlingIcon size={64} /></div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
            Your forest is empty
          </h3>
          <p className="text-gray-500 dark:text-gray-400 mb-6">
            Claim your free starter tree or plant a real tree!
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="px-8 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-semibold transition-all hover:scale-105 shadow-lg flex items-center gap-2 justify-center"
            >
              <GiftIcon size={20} /> Claim Free Tree
            </button>
            <button
              onClick={() => window.location.hash = '#donate'}
              className="px-8 py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-semibold transition-all hover:scale-105 shadow-lg flex items-center gap-2 justify-center"
            >
              <GlobeIcon size={20} /> Plant Real Tree
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
