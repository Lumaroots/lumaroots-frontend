import { useEffect, useState, useCallback, useRef, useMemo } from 'react';
import { useTutorial } from '@/context';
import { useNavigation } from '@/hooks';

interface TargetRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

export function TutorialOverlay() {
  const { 
    isActive, 
    currentStep, 
    currentStepIndex, 
    totalSteps,
    nextStep, 
    prevStep, 
    skipTutorial 
  } = useTutorial();
  
  const { setActiveTab } = useNavigation();
  const [targetRect, setTargetRect] = useState<TargetRect | null>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  // Find and measure target element
  const updateTargetRect = useCallback(() => {
    if (!currentStep) return;

    const target = document.querySelector(currentStep.target);
    if (target) {
      const rect = target.getBoundingClientRect();
      const padding = currentStep.highlightPadding ?? 8;
      setTargetRect({
        top: rect.top - padding,
        left: rect.left - padding,
        width: rect.width + padding * 2,
        height: rect.height + padding * 2,
      });
    } else {
      setTargetRect(null);
    }
  }, [currentStep]);

  // Calculate tooltip position using useMemo - smart positioning for mobile
  const tooltipPosition = useMemo(() => {
    if (!targetRect || !currentStep) return { top: 0, left: 0 };

    const padding = 16;
    const viewportWidth = typeof window !== 'undefined' ? window.innerWidth : 1024;
    const viewportHeight = typeof window !== 'undefined' ? window.innerHeight : 768;
    const isMobile = viewportWidth < 640;
    
    // Responsive tooltip size
    const tooltipWidth = isMobile ? Math.min(280, viewportWidth - 32) : 320;
    const tooltipHeight = 200;

    let top = 0;
    let left = 0;
    let effectivePosition = currentStep.position;

    // On mobile, auto-adjust position if 'right' won't fit
    if (isMobile && effectivePosition === 'right') {
      const spaceOnRight = viewportWidth - (targetRect.left + targetRect.width);
      if (spaceOnRight < tooltipWidth + padding) {
        // Not enough space on right, move to bottom
        effectivePosition = 'bottom';
      }
    }

    // On mobile, auto-adjust if 'left' won't fit
    if (isMobile && effectivePosition === 'left') {
      if (targetRect.left < tooltipWidth + padding) {
        effectivePosition = 'bottom';
      }
    }

    switch (effectivePosition) {
      case 'top':
        top = targetRect.top - tooltipHeight - padding;
        left = targetRect.left + targetRect.width / 2 - tooltipWidth / 2;
        break;
      case 'bottom':
        top = targetRect.top + targetRect.height + padding;
        left = isMobile 
          ? (viewportWidth - tooltipWidth) / 2  // Center on mobile
          : targetRect.left + targetRect.width / 2 - tooltipWidth / 2;
        break;
      case 'left':
        top = targetRect.top + targetRect.height / 2 - tooltipHeight / 2;
        left = targetRect.left - tooltipWidth - padding;
        break;
      case 'right':
        top = targetRect.top + targetRect.height / 2 - tooltipHeight / 2;
        left = targetRect.left + targetRect.width + padding;
        break;
      default:
        top = targetRect.top + targetRect.height + padding;
        left = targetRect.left + targetRect.width / 2 - tooltipWidth / 2;
    }

    // Ensure tooltip stays within viewport
    if (left < padding) left = padding;
    if (left + tooltipWidth > viewportWidth - padding) {
      left = viewportWidth - tooltipWidth - padding;
    }
    if (top < padding) top = padding;
    if (top + tooltipHeight > viewportHeight - padding) {
      top = viewportHeight - tooltipHeight - padding;
    }

    return { top, left, width: tooltipWidth };
  }, [targetRect, currentStep]);

  // Navigate to correct tab for current step
  useEffect(() => {
    if (!currentStep?.tab || !isActive) return;

    // Map step tab to navigation tab
    const tabMap: Record<string, string> = {
      'garden': 'garden',
      'forest3d': 'forest3d',
      'donate': 'donate',
      'certificates': 'certificates',
      'leaderboard': 'leaderboard',
      'impact': 'impact',
    };

    const targetTab = tabMap[currentStep.tab];
    if (targetTab) {
      setActiveTab(targetTab);
    }
  }, [currentStep, isActive, setActiveTab]);

  // Update target rect on step change and resize
  useEffect(() => {
    if (!isActive) return;

    // Initial update with delay to allow DOM to settle
    const timeoutId = setTimeout(updateTargetRect, 100);

    const handleResize = () => updateTargetRect();
    const handleScroll = () => updateTargetRect();

    window.addEventListener('resize', handleResize);
    window.addEventListener('scroll', handleScroll, true);

    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', handleScroll, true);
    };
  }, [isActive, currentStep, updateTargetRect]);

  // Additional update after tab navigation
  useEffect(() => {
    if (!isActive || !currentStep) return;
    
    const timeoutId = setTimeout(updateTargetRect, 300);
    return () => clearTimeout(timeoutId);
  }, [currentStepIndex, isActive, currentStep, updateTargetRect]);

  if (!isActive || !currentStep) return null;

  const progress = ((currentStepIndex + 1) / totalSteps) * 100;

  return (
    <div ref={overlayRef} className="fixed inset-0 z-9999 pointer-events-none">
      {/* Dark overlay with cutout */}
      <svg className="absolute inset-0 w-full h-full pointer-events-auto">
        <defs>
          <mask id="tutorial-mask">
            <rect x="0" y="0" width="100%" height="100%" fill="white" />
            {targetRect && (
              <rect
                x={targetRect.left}
                y={targetRect.top}
                width={targetRect.width}
                height={targetRect.height}
                rx="8"
                fill="black"
              />
            )}
          </mask>
        </defs>
        <rect
          x="0"
          y="0"
          width="100%"
          height="100%"
          fill="rgba(0, 0, 0, 0.75)"
          mask="url(#tutorial-mask)"
        />
      </svg>

      {/* Highlight border around target */}
      {targetRect && (
        <div
          className="absolute rounded-lg ring-4 ring-green-500 ring-opacity-80 animate-pulse pointer-events-none"
          style={{
            top: targetRect.top,
            left: targetRect.left,
            width: targetRect.width,
            height: targetRect.height,
          }}
        />
      )}

      {/* Tooltip */}
      <div
        className="absolute bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 pointer-events-auto animate-fade-in"
        style={{
          top: tooltipPosition.top,
          left: tooltipPosition.left,
          width: tooltipPosition.width || 320,
          maxWidth: 'calc(100vw - 32px)',
        }}
      >
        {/* Progress bar */}
        <div className="h-1.5 bg-gray-200 dark:bg-gray-700 rounded-t-xl overflow-hidden">
          <div 
            className="h-full bg-linear-to-r from-green-500 to-emerald-500 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="p-5">
          {/* Step counter */}
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded-full">
              Step {currentStepIndex + 1} of {totalSteps}
            </span>
            <button
              onClick={skipTutorial}
              className="text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
            >
              Skip tour
            </button>
          </div>

          {/* Content */}
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
            {currentStep.title}
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
            {currentStep.description}
          </p>

          {/* Navigation buttons */}
          <div className="flex items-center justify-between gap-3">
            <button
              onClick={prevStep}
              disabled={currentStepIndex === 0}
              className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              ← Back
            </button>
            <button
              onClick={nextStep}
              className="flex-1 px-4 py-2 text-sm font-medium text-white bg-linear-to-r from-green-500 to-emerald-500 rounded-lg hover:from-green-600 hover:to-emerald-600 shadow-md hover:shadow-lg transition-all"
            >
              {currentStepIndex === totalSteps - 1 ? 'Finish ✓' : 'Next →'}
            </button>
          </div>

          {/* Keyboard hint */}
          <p className="text-[10px] text-gray-400 dark:text-gray-500 text-center mt-3">
            Use ← → arrow keys to navigate • ESC to skip
          </p>
        </div>
      </div>
    </div>
  );
}
