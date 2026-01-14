/**
 * ImageWithFallback Component
 * Displays image with fallback placeholder on error
 */

import { useState, useCallback } from 'react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';

interface ImageWithFallbackProps {
  src?: string | null;
  alt: string;
  className?: string;
  fallbackClassName?: string;
  fallbackIcon?: string;
  fallbackText?: string;
  aspectRatio?: 'square' | 'video' | 'auto';
}

export function ImageWithFallback({
  src,
  alt,
  className = '',
  fallbackClassName = '',
  fallbackIcon = '🌳',
  fallbackText = 'No Image',
  aspectRatio = 'auto',
}: ImageWithFallbackProps) {
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const handleError = useCallback(() => {
    setHasError(true);
    setIsLoading(false);
  }, []);

  const handleLoad = useCallback(() => {
    setIsLoading(false);
  }, []);

  const aspectClasses = {
    square: 'aspect-square',
    video: 'aspect-video',
    auto: '',
  };

  // Show fallback if no src or error
  if (!src || hasError) {
    return (
      <div
        className={cn(
          'flex flex-col items-center justify-center bg-linear-to-br from-green-50 to-emerald-100 dark:from-green-900/20 dark:to-emerald-900/30',
          aspectClasses[aspectRatio],
          fallbackClassName,
          className
        )}
      >
        <span className="text-4xl mb-2 opacity-60">{fallbackIcon}</span>
        <span className="text-sm text-gray-500 dark:text-gray-400">{fallbackText}</span>
      </div>
    );
  }

  return (
    <div className={cn('relative overflow-hidden', aspectClasses[aspectRatio], className)}>
      {/* Loading skeleton */}
      {isLoading && (
        <div className="absolute inset-0 bg-gray-200 dark:bg-gray-700 animate-pulse" />
      )}
      
      {/* Actual image */}
      <motion.img
        src={src}
        alt={alt}
        onError={handleError}
        onLoad={handleLoad}
        initial={{ opacity: 0 }}
        animate={{ opacity: isLoading ? 0 : 1 }}
        transition={{ duration: 0.3 }}
        className={cn(
          'w-full h-full object-cover',
          isLoading && 'invisible'
        )}
      />
    </div>
  );
}

export default ImageWithFallback;
