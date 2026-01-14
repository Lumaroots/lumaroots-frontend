/**
 * GrowthStageIndicator Component
 * 
 * Displays visual representation of a tree's growth stage with progress bar.
 * Used in CertificatesTab and potentially NFT cards.
 */

import { type GrowthStageInfo, formatDaysSincePlanted } from '@/utils/treeGrowth';
import { SeedlingIcon, TreeIcon } from '@/components/ui/Icons';

export interface GrowthStageIndicatorProps {
  /** Growth stage info from getGrowthStageInfo() */
  growthInfo: GrowthStageInfo;
  /** Display variant */
  variant?: 'compact' | 'full';
  /** Show description text */
  showDescription?: boolean;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Get appropriate icon for growth stage
 */
function StageIcon({ stage, size = 20 }: { stage: GrowthStageInfo['stage']; size?: number }) {
  switch (stage) {
    case 'seedling':
      return <SeedlingIcon size={size} className="text-lime-500" />;
    case 'sapling':
      return <SeedlingIcon size={size} className="text-green-500" />;
    case 'young':
      return <TreeIcon size={size} className="text-emerald-500" />;
    case 'mature':
      return <TreeIcon size={size} className="text-teal-600" />;
  }
}

/**
 * Progress bar color based on growth stage
 */
function getProgressBarColor(stage: GrowthStageInfo['stage']): string {
  switch (stage) {
    case 'seedling':
      return 'bg-lime-500';
    case 'sapling':
      return 'bg-green-500';
    case 'young':
      return 'bg-emerald-500';
    case 'mature':
      return 'bg-teal-600';
  }
}

/**
 * Compact variant - shows icon, label, and small progress bar
 */
function CompactIndicator({ growthInfo, className = '' }: GrowthStageIndicatorProps) {
  const { stage, label, progress, daysSincePlanted } = growthInfo;
  
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <StageIcon stage={stage} size={18} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <span className={`text-sm font-medium ${growthInfo.colorClass}`}>
            {label}
          </span>
          <span className="text-xs text-muted-foreground">
            {formatDaysSincePlanted(daysSincePlanted)}
          </span>
        </div>
        {/* Progress bar */}
        <div className="h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full mt-1 overflow-hidden">
          <div 
            className={`h-full rounded-full transition-all duration-500 ${getProgressBarColor(stage)}`}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}

/**
 * Full variant - shows all details including description and next stage info
 */
function FullIndicator({ growthInfo, showDescription = true, className = '' }: GrowthStageIndicatorProps) {
  const { stage, label, progress, daysSincePlanted, daysUntilNextStage, description } = growthInfo;
  
  return (
    <div className={`space-y-3 ${className}`}>
      {/* Header with icon and label */}
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-full bg-gray-100 dark:bg-gray-800">
          <StageIcon stage={stage} size={24} />
        </div>
        <div>
          <h4 className={`font-semibold ${growthInfo.colorClass}`}>
            {label}
          </h4>
          <p className="text-xs text-muted-foreground">
            Planted {formatDaysSincePlanted(daysSincePlanted)}
          </p>
        </div>
      </div>
      
      {/* Progress bar with percentage */}
      <div>
        <div className="flex justify-between text-xs text-muted-foreground mb-1">
          <span>Growth Progress</span>
          <span>{progress}%</span>
        </div>
        <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
          <div 
            className={`h-full rounded-full transition-all duration-500 ${getProgressBarColor(stage)}`}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
      
      {/* Next stage countdown */}
      {daysUntilNextStage && (
        <p className="text-xs text-muted-foreground">
          Next stage in ~{daysUntilNextStage} day{daysUntilNextStage > 1 ? 's' : ''}
        </p>
      )}
      
      {/* Description */}
      {showDescription && (
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {description}
        </p>
      )}
    </div>
  );
}

/**
 * Main GrowthStageIndicator component
 * 
 * @example
 * ```tsx
 * import { getGrowthStageInfo } from '@/utils/treeGrowth';
 * 
 * const growthInfo = getGrowthStageInfo(certificate.metadata.properties.planted_at);
 * 
 * <GrowthStageIndicator growthInfo={growthInfo} variant="compact" />
 * ```
 */
export function GrowthStageIndicator({ 
  growthInfo, 
  variant = 'compact',
  showDescription = true,
  className = '' 
}: GrowthStageIndicatorProps) {
  if (variant === 'compact') {
    return <CompactIndicator growthInfo={growthInfo} className={className} />;
  }
  
  return (
    <FullIndicator 
      growthInfo={growthInfo} 
      showDescription={showDescription} 
      className={className} 
    />
  );
}

export default GrowthStageIndicator;
