/**
 * Global Impact Dashboard
 * Displays platform-wide statistics with animated counters
 * Features: Total trees, CO2 absorbed, users, countries
 */

import { useEffect, useState, useMemo } from 'react';
import { useGlobalStats } from '@/hooks/useGlobalStats';
import { TreePine, Leaf, Users, Globe2, RefreshCw, Droplets, Trophy } from 'lucide-react';
import { cn } from '@/lib/utils';
import { GlobeIcon } from '@/components/ui/Icons';

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: number;
  suffix?: string;
  color: string;
  delay?: number;
}

/**
 * Animated counter for smooth number transitions
 */
function useAnimatedCount(target: number, duration: number = 2000): number {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const startTime = Date.now();
    const diff = target;

    if (target === 0) return;

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Easing function (ease-out-expo)
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      
      setCount(Math.floor(diff * eased));
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, [target, duration]);

  return count;
}

/**
 * Individual stat card with icon and animated value
 */
function StatCard({ icon, label, value, suffix = '', color, delay = 0 }: StatCardProps) {
  const [isVisible, setIsVisible] = useState(false);
  const animatedValue = useAnimatedCount(isVisible ? value : 0);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);

  const formattedValue = useMemo(() => {
    if (animatedValue >= 1000000) {
      return `${(animatedValue / 1000000).toFixed(1)}M`;
    }
    if (animatedValue >= 1000) {
      return `${(animatedValue / 1000).toFixed(1)}K`;
    }
    return animatedValue.toLocaleString();
  }, [animatedValue]);

  return (
    <div 
      className={cn(
        "relative overflow-hidden rounded-2xl p-6 transition-all duration-500",
        "bg-linear-to-br from-white/90 to-white/70 dark:from-gray-800/90 dark:to-gray-900/70",
        "border border-white/20 backdrop-blur-xl shadow-lg hover:shadow-xl",
        "transform hover:scale-105 hover:-translate-y-1",
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
      )}
    >
      {/* Gradient background accent */}
      <div className={cn("absolute -top-4 -right-4 w-20 h-20 rounded-full blur-2xl opacity-30", color)} />
      
      <div className="relative z-10 flex flex-col items-center text-center space-y-3">
        <div className={cn("p-3 rounded-xl", color.replace('bg-', 'bg-opacity-20 '))}>
          {icon}
        </div>
        
        <div className="space-y-1">
          <p className="text-3xl font-bold text-gray-900 dark:text-white">
            {formattedValue}
            {suffix && <span className="text-lg ml-1 text-gray-500">{suffix}</span>}
          </p>
          <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">
            {label}
          </p>
        </div>
      </div>
    </div>
  );
}

interface GlobalImpactDashboardProps {
  className?: string;
  compact?: boolean;
  showGameStats?: boolean; // Show Points & Watered (for in-app use)
}

export function GlobalImpactDashboard({ className, compact = false, showGameStats = false }: GlobalImpactDashboardProps) {
  const { stats, isLoading, refetch } = useGlobalStats();

  // Calculate CO2 in tonnes for display
  const co2Tonnes = Math.round(stats.total_co2_kg / 1000);

  // Core stats - universally understandable
  const coreStats = [
    {
      icon: <TreePine className="w-7 h-7 text-green-600" />,
      label: 'Trees Planted',
      value: stats.total_trees,
      color: 'bg-green-500',
      delay: 0,
    },
    {
      icon: <Leaf className="w-7 h-7 text-emerald-600" />,
      label: 'CO₂ Absorbed',
      value: co2Tonnes,
      suffix: 'tonnes',
      color: 'bg-emerald-500',
      delay: 100,
    },
    {
      icon: <Users className="w-7 h-7 text-blue-600" />,
      label: 'Forest Guardians',
      value: stats.total_users,
      color: 'bg-blue-500',
      delay: 200,
    },
    {
      icon: <Globe2 className="w-7 h-7 text-purple-600" />,
      label: 'Countries',
      value: 12, // From Tree-Nation projects
      color: 'bg-purple-500',
      delay: 300,
    },
  ];

  // Game stats - only show in-app where context exists
  const gameStats = [
    {
      icon: <Droplets className="w-7 h-7 text-cyan-600" />,
      label: 'Trees Watered',
      value: stats.total_waters,
      color: 'bg-cyan-500',
      delay: 400,
    },
    {
      icon: <Trophy className="w-7 h-7 text-amber-600" />,
      label: 'Total Points',
      value: stats.total_points,
      color: 'bg-amber-500',
      delay: 500,
    },
  ];

  // Combine stats based on context
  const statCards = showGameStats ? [...coreStats, ...gameStats] : coreStats;

  // Compact mode shows only first 4 stats
  const displayStats = compact ? statCards.slice(0, 4) : statCards;

  return (
    <section className={cn("w-full py-8", className)}>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <GlobeIcon size={28} /> Global Impact
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Together, we're making a difference
          </p>
        </div>
        
        <button
          onClick={refetch}
          disabled={isLoading}
          className={cn(
            "p-2 rounded-lg transition-all",
            "hover:bg-gray-100 dark:hover:bg-gray-800",
            isLoading && "animate-spin"
          )}
          title="Refresh stats"
        >
          <RefreshCw className="w-5 h-5 text-gray-500" />
        </button>
      </div>

      {/* Stats Grid */}
      <div className={cn(
        "grid gap-4",
        compact || !showGameStats 
          ? "grid-cols-2 md:grid-cols-4" 
          : "grid-cols-2 md:grid-cols-3 lg:grid-cols-6"
      )}>
        {displayStats.map((stat) => (
          <StatCard
            key={stat.label}
            icon={stat.icon}
            label={stat.label}
            value={stat.value}
            suffix={'suffix' in stat ? (stat.suffix as string) : undefined}
            color={stat.color}
            delay={stat.delay}
          />
        ))}
      </div>

      {/* Live indicator */}
      <div className="flex items-center justify-center mt-6 space-x-2">
        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
        <span className="text-xs text-gray-500 dark:text-gray-400">
          Live data • Updates every minute
        </span>
      </div>
    </section>
  );
}

export default GlobalImpactDashboard;
