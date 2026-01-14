import { useState, useEffect } from 'react';
import { useNFTCertificates } from '@/hooks/useNFTCertificates';
import { usePrivy, useWallets } from '@privy-io/react-auth';
import { useAchievements, type UserAchievement } from '@/hooks/useAchievements';
import { useGlobalStats } from '@/hooks/useGlobalStats';
import { useWaterPlant } from '@/hooks/useWaterPlant';
import { Skeleton } from '@/components/ui/Skeleton';
import { RARITY_COLORS } from '@/config/achievements';
import { CarbonCalculator } from '@/components/stats';
import { shareImpactStats } from '@/services/share.service';
import {
  shareImpactToTwitter,
  shareAchievementToTwitter,
  copyShareLink,
  canUseNativeShare,
  nativeShare,
} from '@/lib/socialShare';
import { 
  GlobeIcon, TreeIcon, WaterDropIcon, UserIcon, CO2Icon, 
  LockIcon, TrophyIcon, SeedlingIcon, CheckIcon, LeafIcon, XIcon
} from '@/components/ui/Icons';

// ==================== ANIMATED COUNTER ====================
function AnimatedCounter({ 
  value, 
  duration = 2000,
  suffix = '',
  prefix = '' 
}: { 
  value: number; 
  duration?: number;
  suffix?: string;
  prefix?: string;
}) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const startTime = Date.now();
    const startValue = displayValue;
    const diff = value - startValue;

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const currentValue = Math.floor(startValue + diff * easeOut);
      
      setDisplayValue(currentValue);
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, duration]);

  return (
    <span>
      {prefix}{displayValue.toLocaleString()}{suffix}
    </span>
  );
}

// ==================== GLOBAL STATS SECTION ====================
function GlobalStatsSection() {
  const { stats, isLoading } = useGlobalStats();

  if (isLoading) {
    return (
      <div className="bg-linear-to-br from-emerald-500 to-green-600 rounded-2xl p-6 text-white">
        <Skeleton className="h-6 w-48 mb-4 bg-white/20" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-20 rounded-xl bg-white/20" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div data-tutorial="impact-global-stats" className="bg-linear-to-br from-emerald-500 to-green-600 rounded-2xl p-6 text-white shadow-xl">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold flex items-center gap-2">
          <GlobeIcon size={24} /> LumaRoots Global Impact
        </h3>
        <span className="text-xs bg-white/20 px-2 py-1 rounded-full animate-pulse">
          🔴 Live
        </span>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-center">
          <div className="text-3xl font-bold">
            <AnimatedCounter value={stats.total_trees} />
          </div>
          <div className="text-sm text-emerald-100 flex items-center justify-center gap-1"><TreeIcon size={14} /> Trees Planted</div>
        </div>
        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-center">
          <div className="text-3xl font-bold">
            <AnimatedCounter value={stats.total_co2_kg} suffix=" kg" />
          </div>
          <div className="text-sm text-emerald-100 flex items-center justify-center gap-1"><CO2Icon size={14} /> CO₂ Offset</div>
        </div>
        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-center">
          <div className="text-3xl font-bold">
            <AnimatedCounter value={stats.total_users} />
          </div>
          <div className="text-sm text-emerald-100 flex items-center justify-center gap-1"><UserIcon size={14} /> Tree Planters</div>
        </div>
        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-center">
          <div className="text-3xl font-bold">
            <AnimatedCounter value={stats.total_waters} />
          </div>
          <div className="text-sm text-emerald-100 flex items-center justify-center gap-1"><WaterDropIcon size={14} /> Total Waters</div>
        </div>
      </div>
    </div>
  );
}

// ==================== ACHIEVEMENT CARD ====================
function AchievementCard({ 
  achievement, 
  onShare 
}: { 
  achievement: UserAchievement;
  onShare: (achievement: UserAchievement) => void;
}) {
  const colors = RARITY_COLORS[achievement.rarity];
  
  return (
    <div 
      className={`relative p-4 rounded-xl border-2 transition-all ${
        achievement.isUnlocked 
          ? `${colors.bg} ${colors.border}` 
          : 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 opacity-60'
      }`}
    >
      <div className={`absolute -top-2 -right-2 text-xs px-2 py-0.5 rounded-full text-white font-medium ${colors.badge}`}>
        {achievement.rarity}
      </div>
      
      <div className={`text-4xl mb-2 flex justify-start ${achievement.isUnlocked ? '' : 'grayscale'}`}>
        {achievement.isUnlocked ? achievement.icon : <LockIcon size={36} className="text-gray-400" />}
      </div>
      
      <h4 className={`font-bold text-sm ${
        achievement.isUnlocked ? colors.text : 'text-gray-500 dark:text-gray-400'
      }`}>
        {achievement.name}
      </h4>
      
      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">
        {achievement.description}
      </p>
      
      {!achievement.isUnlocked && (
        <div className="mt-3">
          <div className="flex justify-between text-xs text-gray-500 mb-1">
            <span>{achievement.currentValue}</span>
            <span>{achievement.requirement.value}</span>
          </div>
          <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <div 
              className="h-full bg-linear-to-r from-green-400 to-emerald-500 transition-all duration-500"
              style={{ width: `${achievement.progress}%` }}
            />
          </div>
        </div>
      )}
      
      {achievement.isUnlocked && (
        <button
          onClick={() => onShare(achievement)}
          className="mt-3 w-full py-1.5 text-xs font-medium bg-black/10 dark:bg-white/10 hover:bg-black/20 dark:hover:bg-white/20 rounded-lg transition-colors flex items-center justify-center gap-1.5"
        >
          <XIcon size={14} /> Share to X
        </button>
      )}
      
      <div className="mt-2 text-xs text-center text-gray-500">
        +{achievement.xpReward} XP
      </div>
    </div>
  );
}

// ==================== ACHIEVEMENTS SECTION ====================
function AchievementsSection() {
  const { 
    achievements, 
    unlockedAchievements, 
    totalXP, 
    level, 
    levelProgress 
  } = useAchievements();
  
  const [filter, setFilter] = useState<'all' | 'unlocked' | 'locked'>('all');
  
  const filteredAchievements = achievements.filter(a => {
    if (filter === 'unlocked') return a.isUnlocked;
    if (filter === 'locked') return !a.isUnlocked;
    return true;
  });

  const handleShare = (achievement: UserAchievement) => {
    shareAchievementToTwitter({
      achievementName: achievement.name,
      achievementIcon: achievement.icon,
      description: achievement.description,
    });
  };

  return (
    <div data-tutorial="impact-achievements" className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden">
      <div className="bg-linear-to-r from-purple-500 to-indigo-600 p-6 text-white">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-xl font-bold flex items-center gap-2"><TrophyIcon size={24} /> Achievements</h3>
            <p className="text-purple-100 text-sm">
              {unlockedAchievements.length}/{achievements.length} unlocked
            </p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold">Lv.{level}</div>
            <div className="text-sm text-purple-100">{totalXP.toLocaleString()} XP</div>
          </div>
        </div>
        
        <div className="h-3 bg-white/20 rounded-full overflow-hidden">
          <div 
            className="h-full bg-white transition-all duration-500"
            style={{ width: `${levelProgress}%` }}
          />
        </div>
        <p className="text-xs text-purple-100 mt-1 text-center">
          {Math.round(levelProgress)}% to Level {level + 1}
        </p>
      </div>
      
      <div className="flex border-b border-gray-200 dark:border-gray-700">
        {(['all', 'unlocked', 'locked'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`flex-1 py-3 text-sm font-medium transition-colors ${
              filter === tab
                ? 'text-purple-600 dark:text-purple-400 border-b-2 border-purple-600 dark:border-purple-400'
                : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            {tab === 'all' ? 'All' : tab === 'unlocked' ? <><CheckIcon size={14} className="inline" /> Unlocked</> : <><LockIcon size={14} className="inline" /> Locked</>}
          </button>
        ))}
      </div>
      
      <div className="p-4 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 max-h-[400px] overflow-y-auto min-h-[200px]">
        {filteredAchievements.length > 0 ? (
          filteredAchievements.map((achievement) => (
            <AchievementCard
              key={achievement.id}
              achievement={achievement}
              onShare={handleShare}
            />
          ))
        ) : (
          <div className="col-span-full flex flex-col items-center justify-center py-8 text-center">
            <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mb-3">
              <TrophyIcon size={32} className="text-gray-400" />
            </div>
            <p className="text-gray-500 dark:text-gray-400 font-medium">
              {filter === 'unlocked' ? 'No achievements unlocked yet' : filter === 'locked' ? 'All achievements unlocked!' : 'No achievements available'}
            </p>
            <p className="text-gray-400 dark:text-gray-500 text-sm mt-1">
              {filter === 'unlocked' ? 'Start planting and watering trees to earn achievements!' : filter === 'locked' ? 'Congratulations! 🎉' : 'Check back later'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

// ==================== SHARE IMPACT CARD ====================
function ShareImpactCard() {
  const { wallets } = useWallets();
  const { stats, unlockedAchievements, level } = useAchievements();
  const [isSharing, setIsSharing] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleTwitterShare = async () => {
    if (!wallets[0]?.address) {
      // Fallback to old share method if no wallet
      shareImpactToTwitter({
        treesPlanted: stats.treesPlanted,
        co2Offset: stats.co2Offset,
      });
      return;
    }
    
    setIsSharing(true);
    try {
      await shareImpactStats({
        walletAddress: wallets[0].address,
        treesPlanted: stats.treesPlanted,
        co2Offset: stats.co2Offset,
        totalWaters: stats.totalWaters,
        achievementCount: unlockedAchievements.length,
        level: level,
      });
    } finally {
      setIsSharing(false);
    }
  };

  const handleCopyLink = async () => {
    const text = `🌍 My LumaRoots Impact:\n🌳 ${stats.treesPlanted} real trees planted\n💨 ${stats.co2Offset.toLocaleString()} kg CO₂ offset\n\nJoin me in fighting climate change with Web3!`;
    const success = await copyShareLink({ text });
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleNativeShare = async () => {
    if (canUseNativeShare()) {
      await nativeShare({
        title: 'My LumaRoots Impact',
        text: `🌍 I planted ${stats.treesPlanted} trees and offset ${stats.co2Offset}kg CO₂ with LumaRoots! Join me in fighting climate change.`,
      });
    }
  };

  return (
    <div className="bg-linear-to-br from-blue-500 to-cyan-500 rounded-2xl p-6 text-white shadow-lg">
      <h3 className="text-xl font-bold mb-2 flex items-center gap-2">
        📢 Share Your Impact
      </h3>
      <p className="text-blue-100 text-sm mb-4">
        Inspire others to plant trees! Share your environmental impact with the world.
      </p>
      
      <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 mb-4">
        <p className="text-sm font-medium text-center">
          "I planted {stats.treesPlanted} tree{stats.treesPlanted !== 1 ? 's' : ''} and offset{' '}
          {stats.co2Offset.toLocaleString()}kg CO₂ with LumaRoots! 🌳💚"
        </p>
      </div>
      
      <div className="flex gap-3">
        <button
          onClick={handleTwitterShare}
          disabled={isSharing}
          className="flex-1 py-3 bg-black hover:bg-gray-900 text-white rounded-xl font-medium transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
          {isSharing ? 'Generating...' : 'Share on X'}
        </button>
        
        {canUseNativeShare() ? (
          <button
            onClick={handleNativeShare}
            className="flex-1 py-3 bg-white/20 hover:bg-white/30 text-white rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
          >
            📤 Share
          </button>
        ) : (
          <button
            onClick={handleCopyLink}
            className="flex-1 py-3 bg-white/20 hover:bg-white/30 text-white rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
          >
            {copied ? '✅ Copied!' : '📋 Copy'}
          </button>
        )}
      </div>
    </div>
  );
}

// ==================== IMPACT STAT CARD ====================
function ImpactStatCard({ 
  icon, 
  value, 
  label, 
  subtext,
  color = 'green' 
}: { 
  icon: React.ReactNode; 
  value: string | number; 
  label: string; 
  subtext?: string;
  color?: 'green' | 'blue' | 'yellow' | 'purple';
}) {
  const colorClasses = {
    green: 'from-green-500 to-emerald-600',
    blue: 'from-blue-500 to-cyan-600',
    yellow: 'from-yellow-500 to-orange-600',
    purple: 'from-purple-500 to-indigo-600',
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4 border border-gray-100 dark:border-gray-700">
      <div className="flex flex-col items-center text-center gap-2">
        <div className={`w-12 h-12 rounded-xl bg-linear-to-br ${colorClasses[color]} flex items-center justify-center text-white shadow-lg`}>
          {icon}
        </div>
        <div>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
          <p className="text-xs text-gray-600 dark:text-gray-400">{label}</p>
          {subtext && (
            <p className="text-[10px] text-gray-500 dark:text-gray-500 mt-0.5">{subtext}</p>
          )}
        </div>
      </div>
    </div>
  );
}

// ==================== TREE LOCATION CARD ====================
function TreeLocationCard({ 
  location, 
  count, 
  flag 
}: { 
  location: string; 
  count: number; 
  flag: string;
}) {
  return (
    <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
      <div className="flex items-center gap-3">
        <span className="text-2xl">{flag}</span>
        <span className="font-medium text-gray-800 dark:text-gray-200">{location}</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-green-600 dark:text-green-400 font-bold">{count}</span>
        <TreeIcon size={18} className="text-green-600 dark:text-green-400" />
      </div>
    </div>
  );
}

// ==================== LOADING SKELETON ====================
function ImpactSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-40 w-full rounded-2xl" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <div className="flex items-center gap-4">
              <Skeleton className="w-14 h-14 rounded-xl" />
              <div className="flex-1">
                <Skeleton className="h-8 w-16 mb-2" />
                <Skeleton className="h-4 w-24" />
              </div>
            </div>
          </div>
        ))}
      </div>
      <Skeleton className="h-64 w-full rounded-2xl" />
    </div>
  );
}

// ==================== MAIN COMPONENT ====================
export function ImpactTab() {
  const { authenticated, login } = usePrivy();
  const { certificates, isLoading } = useNFTCertificates();
  const { plantData } = useWaterPlant();

  const totalTrees = certificates.length;
  const estimatedCO2 = totalTrees * 22 * 10;
  
  const locationMap = new Map<string, { count: number; flag: string }>();
  certificates.forEach(cert => {
    const location = cert.metadata?.attributes?.find(
      attr => attr.trait_type === 'Location'
    )?.value as string || 'Unknown';
    
    const getFlag = (loc: string): string => {
      if (loc.includes('Burkina') || loc.includes('Africa')) return '🇧🇫';
      if (loc.includes('Madagascar')) return '🇲🇬';
      if (loc.includes('Kenya')) return '🇰🇪';
      if (loc.includes('Tanzania')) return '🇹🇿';
      if (loc.includes('Nepal')) return '🇳🇵';
      if (loc.includes('Indonesia')) return '🇮🇩';
      if (loc.includes('Brazil')) return '🇧🇷';
      if (loc.includes('Colombia')) return '🇨🇴';
      if (loc.includes('Peru')) return '🇵🇪';
      return '🌍'; // Keep flag emojis as they are semantic country flags
    };
    
    const existing = locationMap.get(location);
    if (existing) {
      existing.count += 1;
    } else {
      locationMap.set(location, { count: 1, flag: getFlag(location) });
    }
  });

  const speciesSet = new Set<string>();
  certificates.forEach(cert => {
    const species = cert.metadata?.attributes?.find(
      attr => attr.trait_type === 'Species'
    )?.value as string;
    if (species) speciesSet.add(species);
  });

  const wateringStreak = plantData ? Number(plantData.waterStreak) : 0;

  if (!authenticated) {
    return (
      <div className="space-y-6">
        <GlobalStatsSection />
        
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl shadow-lg">
          <div className="mb-4 flex justify-center"><GlobeIcon size={64} /></div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">
            Track Your Impact
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
            Sign up to see how your tree planting is making a difference
          </p>
          <button
            onClick={login}
            className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-medium transition-colors"
          >
            Get Started
          </button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return <ImpactSkeleton />;
  }

  if (totalTrees === 0) {
    return (
      <div className="space-y-6">
        <GlobalStatsSection />
        
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl shadow-lg">
          <div className="mb-4 flex justify-center"><SeedlingIcon size={64} /></div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">
            Start Your Impact Journey
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
            Plant your first tree to begin tracking your environmental impact!
          </p>
          <a
            href="#donate"
            className="inline-flex items-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-medium transition-colors"
          >
            Plant a Tree <TreeIcon size={20} />
          </a>
        </div>
        
        <AchievementsSection />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <GlobalStatsSection />

      <div data-tutorial="impact-carbon-calculator">
        <CarbonCalculator />
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
          <GlobeIcon size={28} /> Your Environmental Impact
        </h2>
      </div>

      <div data-tutorial="impact-co2" className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div data-tutorial="impact-trees-count">
          <ImpactStatCard
            icon={<TreeIcon size={24} />}
            value={totalTrees}
            label="Trees Planted"
            subtext="Real trees via Tree-Nation"
            color="green"
          />
        </div>
        <ImpactStatCard
          icon={<CO2Icon size={24} />}
          value={`${estimatedCO2}kg`}
          label="CO2 Offset"
          subtext="Estimated lifetime"
          color="blue"
        />
        <ImpactStatCard
          icon={<LeafIcon size={24} />}
          value={speciesSet.size}
          label="Species"
          subtext="Biodiversity contribution"
          color="yellow"
        />
        <ImpactStatCard
          icon={<WaterDropIcon size={24} />}
          value={wateringStreak}
          label="Water Streak"
          subtext="Days in a row"
          color="purple"
        />
      </div>

      <ShareImpactCard />

      <AchievementsSection />

      {locationMap.size > 0 && (
        <div data-tutorial="impact-map" className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
            📍 Your Trees Around the World
          </h3>
          <div className="space-y-3">
            {Array.from(locationMap.entries()).map(([location, { count, flag }]) => (
              <TreeLocationCard
                key={location}
                location={location}
                count={count}
                flag={flag}
              />
            ))}
          </div>
        </div>
      )}

      <div className="bg-linear-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl p-6 border border-green-200 dark:border-green-800">
        <h3 className="text-lg font-semibold text-green-800 dark:text-green-300 mb-3 flex items-center gap-2">
          💡 Did You Know?
        </h3>
        <p className="text-green-700 dark:text-green-400 text-sm">
          Your {totalTrees} tree{totalTrees > 1 ? 's' : ''} will absorb approximately{' '}
          <span className="font-bold">{estimatedCO2}kg of CO2</span> over their lifetime. 
          That&apos;s equivalent to driving <span className="font-bold">{Math.round(estimatedCO2 / 0.21)}km</span> in a car! 🚗
        </p>
      </div>
    </div>
  );
}
