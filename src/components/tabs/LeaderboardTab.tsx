import { useState } from "react";
import { useLeaderboard, type LeaderboardMetric } from "@/hooks/useLeaderboard";
import { useWallets } from "@privy-io/react-auth";
import { Skeleton } from "@/components/ui/Skeleton";
import { Tooltip } from "@/components/ui";
import { motion } from "motion/react";
import { staggerContainer, staggerItem, scaleIn } from "@/lib/animations";
import { shareRank } from "@/services/share.service";
import {
  TrophyIcon,
  TreeIcon,
  WindIcon,
  StarIcon,
  GoldMedalIcon,
  SilverMedalIcon,
  BronzeMedalIcon,
  SeedlingIcon,
  WarningIcon,
  RefreshIcon,
  ChartIcon,
  WaterDropIcon,
} from "@/components/ui/Icons";

// Medal icon based on rank
function MedalDisplay({ rank }: { rank: number }) {
  switch (rank) {
    case 1:
      return <GoldMedalIcon size={20} />;
    case 2:
      return <SilverMedalIcon size={20} />;
    case 3:
      return <BronzeMedalIcon size={20} />;
    default:
      return <span className="text-sm font-bold">#{rank}</span>;
  }
}

// Metric button component
function MetricButton({
  label,
  icon,
  isActive,
  onClick,
}: {
  label: string;
  icon: React.ReactNode;
  isActive: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 rounded-xl font-medium text-sm transition-all flex items-center gap-2 ${
        isActive
          ? "bg-green-600 text-white shadow-lg"
          : "bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-green-400"
      }`}
    >
      {icon} {label}
    </button>
  );
}

// Leaderboard entry row
function LeaderboardRow({
  entry,
  isCurrentUser,
  metric,
}: {
  entry: {
    rank?: number;
    address: string;
    shortAddress: string;
    treesPlanted: number;
    totalCO2: number;
    waterStreak: number;
    points: number;
  };
  isCurrentUser: boolean;
  metric: LeaderboardMetric;
}) {
  const rank = entry.rank || 0;
  const isTop3 = rank <= 3;

  // Get primary value based on metric
  const getPrimaryValue = () => {
    switch (metric) {
      case "trees":
        return <span className="flex items-center gap-1">{entry.treesPlanted} <TreeIcon size={18} /></span>;
      case "co2":
        return `${entry.totalCO2} kg`;
      case "points":
      default:
        return `${entry.points.toLocaleString()} ROOTS`;
    }
  };

  return (
    <div
      className={`flex items-center gap-4 p-4 rounded-xl transition-all ${
        isCurrentUser
          ? "bg-green-50 dark:bg-green-900/20 border-2 border-green-500"
          : isTop3
          ? "bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-200 dark:border-yellow-800"
          : "bg-gray-50 dark:bg-gray-700/50 border border-gray-100 dark:border-gray-700"
      }`}
    >
      {/* Rank */}
      <div
        className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg ${
          isTop3
            ? "bg-linear-to-br from-yellow-400 to-orange-500 text-white shadow-lg"
            : "bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300"
        }`}
      >
        <MedalDisplay rank={rank} />
      </div>

      {/* User Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-gray-900 dark:text-white truncate">
            {entry.shortAddress}
          </span>
          {isCurrentUser && (
            <span className="px-2 py-0.5 bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300 text-xs rounded-full font-medium">
              You
            </span>
          )}
        </div>
        <div className="text-sm text-gray-500 dark:text-gray-400 flex gap-3 mt-1">
          <span className="flex items-center gap-1"><TreeIcon size={14} /> {entry.treesPlanted}</span>
          <span className="flex items-center gap-1"><WindIcon size={14} /> {entry.totalCO2}kg</span>
          {/* Streak hidden - backend data not reliable */}
        </div>
      </div>

      {/* Primary Metric */}
      <div className="text-right">
        <div className="text-xl font-bold text-green-600 dark:text-green-400">
          {getPrimaryValue()}
        </div>
      </div>
    </div>
  );
}

// Loading skeleton
function LeaderboardSkeleton() {
  return (
    <div className="space-y-3">
      {[1, 2, 3, 4, 5].map((i) => (
        <div
          key={i}
          className="flex items-center gap-4 p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700"
        >
          <Skeleton className="w-12 h-12 rounded-xl" />
          <div className="flex-1">
            <Skeleton className="h-5 w-32 mb-2" />
            <Skeleton className="h-4 w-48" />
          </div>
          <Skeleton className="h-8 w-24" />
        </div>
      ))}
    </div>
  );
}

// Current User Rank Card with Share button
function CurrentUserRankCard({ 
  entry, 
  totalPlayers,
  walletAddress,
}: { 
  entry: {
    rank?: number;
    points: number;
    treesPlanted: number;
    totalCO2: number;
    waterStreak: number;
  };
  totalPlayers: number;
  walletAddress: string;
}) {
  const [isSharing, setIsSharing] = useState(false);
  
  const handleShare = async () => {
    if (!walletAddress) return;
    
    setIsSharing(true);
    try {
      await shareRank({
        walletAddress,
        rank: entry.rank || 0,
        points: entry.points,
        treesPlanted: entry.treesPlanted,
        co2Offset: entry.totalCO2,
        streak: entry.waterStreak,
        totalPlayers,
      });
    } finally {
      setIsSharing(false);
    }
  };
  
  return (
    <motion.div 
      data-tutorial="leaderboard-your-rank" 
      className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-5 border border-green-200 dark:border-green-800"
      variants={scaleIn}
      initial="hidden"
      animate="visible"
    >
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">
          Your Ranking
        </h3>
        <button
          onClick={handleShare}
          disabled={isSharing}
          className="flex items-center gap-2 px-3 py-1.5 bg-black hover:bg-gray-800 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
        >
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
          {isSharing ? 'Generating...' : 'Share Rank'}
        </button>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="text-center">
          <div className="text-3xl font-bold text-green-600 dark:text-green-400">
            #{entry.rank}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">
            Rank
          </div>
        </div>
        <div className="text-center">
          <div className="text-3xl font-bold text-gray-900 dark:text-white">
            {entry.points.toLocaleString()}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">
            ROOTS
          </div>
        </div>
        <div className="text-center">
          <div className="text-3xl font-bold text-gray-900 dark:text-white">
            {entry.treesPlanted}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">
            Trees
          </div>
        </div>
        <div className="text-center">
          <div className="text-3xl font-bold text-gray-900 dark:text-white">
            {entry.totalCO2}kg
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">
            CO2
          </div>
        </div>
        {/* Streak hidden - backend data not reliable */}
      </div>
    </motion.div>
  );
}

export function LeaderboardTab() {
  const { wallets } = useWallets();
  const currentUserAddress = wallets[0]?.address?.toLowerCase();
  
  // Enable fetching when component mounts (lazy loading via default enabled)
  const { entries, season, isLoading, error, sortBy, setSortBy, refetch } =
    useLeaderboard(true);

  // Find current user's rank
  const currentUserEntry = entries.find(
    (e) => e.address.toLowerCase() === currentUserAddress
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <TrophyIcon size={28} /> Leaderboard
          </h2>
          {season && (
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {season.name} {season.is_active && <span className="text-green-500">● Active</span>}
            </p>
          )}
        </div>
        <Tooltip content="Refresh leaderboard data" position="bottom">
          <button
            onClick={() => refetch(currentUserAddress)}
            disabled={isLoading}
            className="px-4 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-xl text-sm font-medium transition-colors disabled:opacity-50 flex items-center gap-2"
            aria-label="Refresh leaderboard"
          >
            {isLoading ? "Loading..." : <><RefreshIcon size={16} /> Refresh</>}
          </button>
        </Tooltip>
      </div>

      {/* Metric Selector */}
      <div data-tutorial="leaderboard-filters" className="flex flex-wrap gap-2">
        <MetricButton
          label="ROOTS"
          icon={<StarIcon size={16} />}
          isActive={sortBy === "points"}
          onClick={() => setSortBy("points")}
        />
        <MetricButton
          label="Trees"
          icon={<TreeIcon size={16} />}
          isActive={sortBy === "trees"}
          onClick={() => setSortBy("trees")}
        />
        <MetricButton
          label="CO2 Offset"
          icon={<WindIcon size={16} />}
          isActive={sortBy === "co2"}
          onClick={() => setSortBy("co2")}
        />
        {/* Streak filter hidden - backend data not reliable */}
      </div>

      {/* Current User Stats Card */}
      {currentUserEntry && (
        <CurrentUserRankCard 
          entry={currentUserEntry}
          totalPlayers={entries.length}
          walletAddress={currentUserAddress || ''}
        />
      )}

      {/* Leaderboard List */}
      {isLoading ? (
        <LeaderboardSkeleton />
      ) : error ? (
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-red-200 dark:border-red-800">
          <div className="mb-4 flex justify-center"><WarningIcon size={56} /></div>
          <p className="text-red-600 dark:text-red-400 mb-4">
            Failed to load leaderboard
          </p>
          <button
            onClick={() => refetch()}
            className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-xl font-medium"
          >
            Try Again
          </button>
        </div>
      ) : entries.length === 0 ? (
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700">
          <div className="mb-4 flex justify-center"><SeedlingIcon size={56} /></div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            No entries yet
          </h3>
          <p className="text-gray-500 dark:text-gray-400 mb-4">
            Be the first to plant a tree and appear on the leaderboard!
          </p>
          <a
            href="#donate"
            className="inline-flex items-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-medium"
          >
            Plant a Tree <TreeIcon size={20} />
          </a>
        </div>
      ) : (
        <motion.div 
          data-tutorial="leaderboard-ranking" 
          className="space-y-3"
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
        >
          {entries.map((entry) => (
            <motion.div key={entry.address} variants={staggerItem}>
              <LeaderboardRow
                entry={entry}
                isCurrentUser={
                  entry.address.toLowerCase() === currentUserAddress
                }
                metric={sortBy}
              />
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* ROOTS Formula Explanation */}
      <div className="bg-linear-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl p-5 border border-green-200 dark:border-green-800">
        <h3 className="text-sm font-semibold text-green-800 dark:text-green-300 mb-2 flex items-center gap-2">
          <ChartIcon size={18} /> How ROOTS are Calculated
        </h3>
        <div className="text-sm text-green-700 dark:text-green-400 space-y-1">
          <p className="flex items-center gap-2">
            <TreeIcon size={16} /> <strong>Trees:</strong> 100 ROOTS per tree planted
          </p>
          <p className="flex items-center gap-2">
            <WindIcon size={16} /> <strong>CO2:</strong> 1 ROOTS per kg of CO2 offset
          </p>
          <p className="flex items-center gap-2">
            <WaterDropIcon size={16} /> <strong>Waters:</strong> 5 ROOTS per total water action
          </p>
        </div>
      </div>
    </div>
  );
}
