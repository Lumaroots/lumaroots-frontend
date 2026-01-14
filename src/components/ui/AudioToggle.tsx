/**
 * Audio Toggle Button
 * Controls background music playback
 */

import { useId } from 'react';
import { motion } from 'motion/react';
import { useAudio } from '@/hooks/useAudio';
import { cn } from '@/lib/utils';
import { hoverScale, tapScale } from '@/lib/animations';
import { SoundOnIcon, SoundOffIcon } from './Icons';

// Play icon as inline SVG since it's simple
function PlayIcon({ size = 22 }: { size?: number }) {
  const gradientId = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
      </defs>
      <circle cx="12" cy="12" r="10" fill={`url(#${gradientId})`} />
      <path d="M10 8L16 12L10 16V8Z" fill="white" />
    </svg>
  );
}

interface AudioToggleProps {
  className?: string;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function AudioToggle({ 
  className = '', 
  showLabel = false,
  size = 'md',
}: AudioToggleProps) {
  const { isPlaying, isMuted, togglePlay, toggleMute } = useAudio();

  const sizeClasses = {
    sm: 'p-1.5',
    md: 'p-2',
    lg: 'p-3',
  };

  const iconSize = size === 'sm' ? 18 : size === 'lg' ? 26 : 22;

  // Determine icon based on state
  const getIcon = () => {
    if (!isPlaying) {
      return <PlayIcon size={iconSize} />;
    }
    
    if (isMuted) {
      return <SoundOffIcon size={iconSize} />;
    }
    
    return <SoundOnIcon size={iconSize} />;
  };

  const getLabel = () => {
    if (!isPlaying) return 'Play Forest Sounds';
    if (isMuted) return 'Unmute';
    return 'Mute';
  };

  const handleClick = () => {
    if (!isPlaying) {
      togglePlay();
    } else {
      toggleMute();
    }
  };

  return (
    <motion.button
      onClick={handleClick}
      whileHover={hoverScale}
      whileTap={tapScale}
      className={cn(
        'relative flex items-center justify-center rounded-full transition-all',
        'bg-gray-100 dark:bg-gray-800',
        'hover:bg-gray-200 dark:hover:bg-gray-700',
        'text-gray-600 dark:text-gray-400',
        'hover:scale-110 active:scale-95',
        sizeClasses[size],
        className
      )}
      title={getLabel()}
    >
      {/* Animated sound waves */}
      {isPlaying && !isMuted && (
        <motion.div
          className="absolute -inset-1 rounded-full bg-green-500/20"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.5, 0, 0.5],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
          }}
        />
      )}
      
      <span className="relative z-10">{getIcon()}</span>
      
      {showLabel && (
        <span className="text-sm font-medium">{getLabel()}</span>
      )}
    </motion.button>
  );
}

export default AudioToggle;
