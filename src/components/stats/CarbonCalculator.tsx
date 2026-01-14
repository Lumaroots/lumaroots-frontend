/**
 * Carbon Calculator
 * Displays user's personal carbon impact and offset equivalents
 * Features: CO2 absorbed, offset visualizations, impact comparison
 */

import { usePrivy } from '@privy-io/react-auth';
import { 
  useUserCarbonStats, 
  formatCO2, 
  getCarbonOffsetDescription 
} from '@/hooks/useUserCarbonStats';
import { 
  TreePine, 
  Leaf, 
  Droplets, 
  Flame, 
  Car, 
  Zap, 
  Smartphone,
  Trophy,
  Target,
  TrendingUp
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { SeedlingIcon } from '@/components/ui/Icons';

interface OffsetCardProps {
  icon: React.ReactNode;
  value: number;
  label: string;
  description: string;
  color: string;
}

function OffsetCard({ icon, value, label, description, color }: OffsetCardProps) {
  const displayValue = value >= 1 
    ? Math.round(value).toLocaleString() 
    : value > 0 
      ? `${Math.round(value * 100)}%` 
      : '0';

  return (
    <div className={cn(
      "relative overflow-hidden rounded-xl p-4 transition-all duration-300",
      "bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm",
      "border border-gray-200/50 dark:border-gray-700/50",
      "hover:shadow-md hover:scale-102"
    )}>
      <div className="flex items-start space-x-3">
        <div className={cn("p-2 rounded-lg shrink-0", color)}>
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-2xl font-bold text-gray-900 dark:text-white">
            {displayValue}
          </p>
          <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {label}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">
            {description}
          </p>
        </div>
      </div>
    </div>
  );
}

interface StatBadgeProps {
  icon: React.ReactNode;
  value: number;
  label: string;
}

function StatBadge({ icon, value, label }: StatBadgeProps) {
  return (
    <div className="flex items-center space-x-2 px-3 py-2 bg-white/60 dark:bg-gray-800/60 rounded-lg">
      {icon}
      <div>
        <p className="text-lg font-bold text-gray-900 dark:text-white">
          {value.toLocaleString()}
        </p>
        <p className="text-xs text-gray-500">{label}</p>
      </div>
    </div>
  );
}

interface CarbonCalculatorProps {
  className?: string;
}

export function CarbonCalculator({ className }: CarbonCalculatorProps) {
  const { user, authenticated } = usePrivy();
  const walletAddress = user?.wallet?.address;
  const { stats, isLoading, error } = useUserCarbonStats(walletAddress);

  // Not logged in state
  if (!authenticated || !walletAddress) {
    return (
      <section className={cn("w-full py-8", className)}>
        <div className="bg-linear-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-2xl p-8 text-center">
          <Leaf className="w-12 h-12 text-green-500 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
            Track Your Carbon Impact
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Sign up to see your personal carbon offset achievements
          </p>
        </div>
      </section>
    );
  }

  // Loading state
  if (isLoading && stats.totalTrees === 0) {
    return (
      <section className={cn("w-full py-8", className)}>
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-48" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 bg-gray-200 dark:bg-gray-700 rounded-xl" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  // No trees planted yet
  if (stats.totalTrees === 0) {
    return (
      <section className={cn("w-full py-8", className)}>
        <div className="bg-linear-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 rounded-2xl p-8 text-center">
          <Target className="w-12 h-12 text-amber-500 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
            Start Your Impact Journey
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Plant your first tree to begin tracking your carbon offset
          </p>
        </div>
      </section>
    );
  }

  const { offsets } = stats;

  return (
    <section className={cn("w-full py-8", className)}>
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <SeedlingIcon size={28} /> Your Carbon Impact
        </h2>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          See how your trees are making a difference
        </p>
      </div>

      {/* Main Stats */}
      <div className="bg-linear-to-br from-green-100/50 to-emerald-100/50 dark:from-green-900/30 dark:to-emerald-900/30 rounded-2xl p-6 mb-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          {/* CO2 Highlight */}
          <div className="text-center md:text-left">
            <p className="text-sm text-green-700 dark:text-green-300 font-medium mb-1">
              Total CO₂ Absorbed
            </p>
            <p className="text-4xl md:text-5xl font-bold text-green-800 dark:text-green-200">
              {formatCO2(stats.totalCO2)}
            </p>
            <p className="text-xs text-green-600 dark:text-green-400 mt-1">
              by your {stats.totalTrees} tree{stats.totalTrees > 1 ? 's' : ''}
            </p>
          </div>

          {/* Quick Stats */}
          <div className="flex flex-wrap gap-3 justify-center md:justify-end">
            <StatBadge 
              icon={<TreePine className="w-5 h-5 text-green-600" />}
              value={stats.realTrees}
              label="Real Trees"
            />
            <StatBadge 
              icon={<Leaf className="w-5 h-5 text-emerald-600" />}
              value={stats.virtualTrees}
              label="Virtual Trees"
            />
            <StatBadge 
              icon={<Droplets className="w-5 h-5 text-blue-600" />}
              value={stats.totalWaterings}
              label="Waterings"
            />
            <StatBadge 
              icon={<Trophy className="w-5 h-5 text-amber-600" />}
              value={stats.points}
              label="Points"
            />
          </div>
        </div>

        {/* Streak */}
        {stats.currentStreak > 0 && (
          <div className="mt-4 pt-4 border-t border-green-200/50 dark:border-green-700/50 flex items-center justify-center space-x-2">
            <Flame className="w-5 h-5 text-orange-500" />
            <span className="text-sm text-gray-700 dark:text-gray-300">
              <strong>{stats.currentStreak} day streak!</strong> Best: {stats.bestStreak} days
            </span>
          </div>
        )}
      </div>

      {/* Carbon Offset Equivalents */}
      <div className="mb-4">
        <div className="flex items-center space-x-2 mb-4">
          <TrendingUp className="w-5 h-5 text-emerald-600" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Your Impact Equals
          </h3>
        </div>

        <div data-tutorial="impact-carbon-offsets" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <OffsetCard
            icon={<Car className="w-5 h-5 text-white" />}
            value={offsets.drivingKm}
            label="km of driving"
            description="CO₂ offset equivalent to this many kilometers driven by car"
            color="bg-blue-500"
          />
          <OffsetCard
            icon={<Zap className="w-5 h-5 text-white" />}
            value={offsets.electricityMonths}
            label="months electricity"
            description="Average household electricity usage for this many months"
            color="bg-yellow-500"
          />
          <OffsetCard
            icon={<Smartphone className="w-5 h-5 text-white" />}
            value={offsets.smartphoneYears}
            label="years charging"
            description="Years of daily smartphone charging offset"
            color="bg-purple-500"
          />
          <OffsetCard
            icon={<svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="currentColor">
              <path d="M6 3C4.9 3 4 3.9 4 5V19C4 20.1 4.9 21 6 21H18C19.1 21 20 20.1 20 19V5C20 3.9 19.1 3 18 3H6ZM12 8C13.66 8 15 9.34 15 11S13.66 14 12 14 9 12.66 9 11 10.34 8 12 8Z"/>
            </svg>}
            value={offsets.beefMeals}
            label="beef meals"
            description="Carbon footprint of this many beef-based meals offset"
            color="bg-red-500"
          />
        </div>
      </div>

      {/* Impact descriptions */}
      {stats.totalCO2 > 0 && (
        <div className="text-center text-sm text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4">
          {getCarbonOffsetDescription(offsets).slice(0, 2).map((desc, i) => (
            <span key={i}>
              {i > 0 && ' • '}
              {desc}
            </span>
          ))}
        </div>
      )}

      {error && (
        <p className="text-xs text-red-500 text-center mt-4">
          Failed to load latest data. Showing cached results.
        </p>
      )}
    </section>
  );
}

export default CarbonCalculator;
