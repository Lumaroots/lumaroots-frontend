/**
 * Forest Growth Preview Section
 * 
 * Shows the gamification aspect (growth stages) AND connection to real impact.
 * Addresses user concern: "This is not just a game - real trees are planted"
 * 
 * Updated: Using consistent icons from @/components/ui
 */

import { motion } from 'motion/react';
import {
  SeedlingIcon,
  TreeIcon,
  WaterDropIcon,
  TrophyIcon,
  GlobeIcon,
  GameIcon,
  CheckIcon,
} from '@/components/ui';
import {
  FlameIcon,
  StarIcon,
  ArrowRightIcon,
} from '@/components/ui/Icons';

// Alias for GameIcon (used as GamepadIcon in this component)
const GamepadIcon = GameIcon;

// Alias FlameIcon to FireIcon for consistency with gamificationFeatures
const FireIcon = FlameIcon;

// Sprout icon - slightly larger seedling (custom for growth stages)
const SproutIcon = ({ className = "w-6 h-6" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none">
    <defs>
      <linearGradient id="sprout-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#4ADE80" />
        <stop offset="100%" stopColor="#22C55E" />
      </linearGradient>
    </defs>
    <path d="M12 22v-8" stroke="url(#sprout-gradient)" strokeWidth="2" strokeLinecap="round" />
    <ellipse cx="12" cy="10" rx="5" ry="6" fill="url(#sprout-gradient)" />
    <ellipse cx="12" cy="9" rx="3" ry="4" fill="#4ADE80" />
  </svg>
);

// Sapling icon - medium tree (custom for growth stages)
const SaplingIcon = ({ className = "w-6 h-6" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none">
    <defs>
      <linearGradient id="sapling-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#4ADE80" />
        <stop offset="50%" stopColor="#22C55E" />
        <stop offset="100%" stopColor="#16A34A" />
      </linearGradient>
      <linearGradient id="sapling-trunk" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#92400E" />
        <stop offset="50%" stopColor="#78350F" />
        <stop offset="100%" stopColor="#92400E" />
      </linearGradient>
    </defs>
    <circle cx="12" cy="8" r="5" fill="url(#sapling-gradient)" />
    <circle cx="9" cy="10" r="3" fill="url(#sapling-gradient)" />
    <circle cx="15" cy="10" r="3" fill="url(#sapling-gradient)" />
    <rect x="10.5" y="12" width="3" height="7" rx="1" fill="url(#sapling-trunk)" />
  </svg>
);

// Full Tree icon - mature tree (custom for growth stages)
const FullTreeIcon = ({ className = "w-6 h-6" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none">
    <defs>
      <linearGradient id="fulltree-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#4ADE80" />
        <stop offset="50%" stopColor="#22C55E" />
        <stop offset="100%" stopColor="#16A34A" />
      </linearGradient>
      <linearGradient id="fulltree-trunk" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#92400E" />
        <stop offset="50%" stopColor="#78350F" />
        <stop offset="100%" stopColor="#92400E" />
      </linearGradient>
    </defs>
    <circle cx="12" cy="7" r="6" fill="url(#fulltree-gradient)" />
    <circle cx="7" cy="10" r="4" fill="url(#fulltree-gradient)" />
    <circle cx="17" cy="10" r="4" fill="url(#fulltree-gradient)" />
    <circle cx="12" cy="5" r="4" fill="#4ADE80" />
    <rect x="10" y="12" width="4" height="8" rx="1" fill="url(#fulltree-trunk)" />
    <ellipse cx="12" cy="21" rx="5" ry="1.5" fill="#16A34A" opacity="0.3" />
  </svg>
);

// Tree growth stages with SVG icons
const growthStages = [
  { 
    Icon: SproutIcon, 
    stage: 'Seedling', 
    day: 'Day 1',
    description: 'Plant your first tree'
  },
  { 
    Icon: SeedlingIcon, 
    stage: 'Sprout', 
    day: 'Day 7',
    description: 'Water daily to grow'
  },
  { 
    Icon: SaplingIcon, 
    stage: 'Sapling', 
    day: 'Day 14',
    description: 'Build your streak'
  },
  { 
    Icon: TreeIcon, 
    stage: 'Young Tree', 
    day: 'Day 30',
    description: 'Earn bonus points'
  },
  { 
    Icon: FullTreeIcon, 
    stage: 'Full Grown', 
    day: 'Day 60',
    description: 'Max growth achieved!'
  },
];

// Gamification features with SVG icons
const gamificationFeatures = [
  {
    Icon: WaterDropIcon,
    title: 'Daily Watering',
    description: 'Water your virtual trees once a day (free!)',
    color: 'blue',
  },
  {
    Icon: FireIcon,
    title: 'Build Streaks',
    description: 'Consecutive days = bonus rewards',
    color: 'orange',
  },
  {
    Icon: StarIcon,
    title: 'Earn Points',
    description: 'Every action earns you points',
    color: 'yellow',
  },
  {
    Icon: TrophyIcon,
    title: 'Leaderboard',
    description: 'Compete with planters worldwide',
    color: 'purple',
  },
];

const colorClasses: Record<string, { bg: string; icon: string }> = {
  blue: { 
    bg: 'from-blue-500/20 to-blue-600/20 border-blue-500/30 dark:from-blue-500/10 dark:to-blue-600/10',
    icon: 'text-blue-600 dark:text-blue-400'
  },
  orange: { 
    bg: 'from-orange-500/20 to-orange-600/20 border-orange-500/30 dark:from-orange-500/10 dark:to-orange-600/10',
    icon: 'text-orange-600 dark:text-orange-400'
  },
  yellow: { 
    bg: 'from-yellow-500/20 to-yellow-600/20 border-yellow-500/30 dark:from-yellow-500/10 dark:to-yellow-600/10',
    icon: 'text-yellow-600 dark:text-yellow-400'
  },
  purple: { 
    bg: 'from-purple-500/20 to-purple-600/20 border-purple-500/30 dark:from-purple-500/10 dark:to-purple-600/10',
    icon: 'text-purple-600 dark:text-purple-400'
  },
};

export function ForestGrowthPreview() {
  return (
    <section className="py-16 md:py-24 relative overflow-hidden bg-linear-to-b from-white via-green-50/30 to-white dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-32 h-32 bg-green-200/30 dark:bg-green-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-40 h-40 bg-emerald-200/30 dark:bg-emerald-500/10 rounded-full blur-3xl" />
      </div>

      <div className="max-w-6xl mx-auto px-4 relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300 rounded-full text-sm font-semibold mb-4">
            <GamepadIcon size={16} />
            <span>More Than Just Donating</span>
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Grow Your Forest, <span className="text-green-600 dark:text-green-400">Create Real Impact</span>
          </h2>
          <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto text-lg">
            Stay connected to your environmental impact through an engaging virtual garden experience
          </p>
        </motion.div>

        {/* Main Content: Virtual Forest → Real Impact */}
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center mb-16">
          
          {/* Left: Virtual Forest Growth Stages */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl p-6 md:p-8 border border-gray-200 dark:border-gray-700 shadow-xl"
          >
            <div className="flex items-center gap-2 mb-6">
              <GamepadIcon size={24} className="text-green-600 dark:text-green-400" />
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">Your Virtual Forest</h3>
            </div>
            
            {/* Growth Timeline */}
            <div className="relative">
              {/* Progress line */}
              <div className="absolute top-8 left-0 right-0 h-1 bg-gray-200 dark:bg-gray-700 rounded-full">
                <motion.div 
                  className="h-full bg-linear-to-r from-green-400 to-emerald-500 rounded-full"
                  initial={{ width: '0%' }}
                  whileInView={{ width: '100%' }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.5, delay: 0.3, ease: "easeOut" }}
                />
              </div>
              
              {/* Growth stages */}
              <div className="flex justify-between relative">
                {growthStages.map((stage, index) => (
                  <motion.div
                    key={stage.stage}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: 0.2 + index * 0.15 }}
                    className="flex flex-col items-center text-center"
                  >
                    {/* Icon with circle */}
                    <motion.div 
                      className="w-14 h-14 md:w-16 md:h-16 rounded-full bg-white dark:bg-gray-700 border-2 border-green-400 dark:border-green-500 flex items-center justify-center shadow-lg mb-2 relative z-10"
                      whileHover={{ scale: 1.1, rotate: 5 }}
                    >
                      <stage.Icon />
                    </motion.div>
                    
                    {/* Labels - hide some on mobile */}
                    <span className="text-xs font-semibold text-green-600 dark:text-green-400 hidden sm:block">
                      {stage.day}
                    </span>
                    <span className="text-xs text-gray-600 dark:text-gray-400 hidden md:block max-w-[70px]">
                      {stage.description}
                    </span>
                  </motion.div>
                ))}
              </div>
            </div>
            
            <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-6">
              Water daily to grow your virtual trees and unlock rewards
            </p>
          </motion.div>

          {/* Right: Real Impact Connection */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="bg-linear-to-br from-green-500 to-emerald-600 dark:from-green-600 dark:to-emerald-700 rounded-2xl p-6 md:p-8 text-white shadow-xl relative overflow-hidden"
          >
            {/* Background pattern */}
            <div className="absolute inset-0 opacity-10">
              <GlobeIcon size={64} className="absolute top-4 right-4" />
              <FullTreeIcon />
            </div>
            
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-6">
                <GlobeIcon size={24} />
                <h3 className="text-xl font-bold">Real Trees Planted</h3>
              </div>
              
              {/* Connection visual */}
              <div className="flex items-center justify-center gap-4 mb-6">
                <div className="text-center flex flex-col items-center">
                  <div className="w-12 h-12 mb-1 bg-white/20 rounded-full flex items-center justify-center">
                    <GamepadIcon size={24} />
                  </div>
                  <p className="text-sm opacity-90">Virtual Tree</p>
                </div>
                
                <motion.div
                  animate={{ x: [0, 10, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  <ArrowRightIcon size={32} />
                </motion.div>
                
                <div className="text-center flex flex-col items-center">
                  <div className="w-12 h-12 mb-1 bg-white/20 rounded-full flex items-center justify-center">
                    <TreeIcon size={24} />
                  </div>
                  <p className="text-sm opacity-90">Real Tree</p>
                </div>
              </div>
              
              {/* Key message */}
              <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 text-center mb-4">
                <p className="text-lg font-semibold mb-1">
                  1 Virtual Tree = 1 Real Tree
                </p>
                <p className="text-sm opacity-90">
                  Planted by local communities through Tree-Nation
                </p>
              </div>
              
              {/* What you get */}
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <CheckIcon size={20} className="text-white" />
                  <span>GPS coordinates of your real tree</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckIcon size={20} className="text-white" />
                  <span>Digital certificate as permanent proof</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckIcon size={20} className="text-white" />
                  <span>Track CO₂ offset impact</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Gamification Features Grid */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          <h3 className="text-center text-xl font-bold text-gray-900 dark:text-white mb-6">
            Stay Engaged, Not Just Donate & Forget
          </h3>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {gamificationFeatures.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: 0.1 * index }}
                whileHover={{ scale: 1.05, y: -5 }}
                className={`bg-linear-to-br ${colorClasses[feature.color].bg} border rounded-xl p-4 text-center backdrop-blur-sm`}
              >
                <div className={`flex justify-center mb-2 ${colorClasses[feature.color].icon}`}>
                  <feature.Icon size={32} />
                </div>
                <h4 className="font-semibold text-gray-900 dark:text-white text-sm mb-1">
                  {feature.title}
                </h4>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="text-center mt-12"
        >
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Ready to start your forest journey?
          </p>
          <motion.a
            href="/app"
            className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-full font-bold text-lg transition-all shadow-lg hover:shadow-xl"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.98 }}
          >
            <SeedlingIcon size={24} />
            <span>Start Growing</span>
            <ArrowRightIcon size={20} />
          </motion.a>
        </motion.div>
      </div>
    </section>
  );
}

export default ForestGrowthPreview;
