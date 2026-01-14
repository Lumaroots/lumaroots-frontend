import { useEffect, useRef } from 'react';
import { CelebrationIcon, TreeIcon, GlobeIcon, HeartIcon } from './Icons';

interface ConfettiProps {
  isActive: boolean;
  onComplete?: () => void;
  duration?: number;
}

// Pure CSS confetti animation - no Math.random during render
const CONFETTI_STYLES = `
  @keyframes confettiDrop {
    0% { transform: translateY(-10vh) rotate(0deg) scale(1); opacity: 1; }
    100% { transform: translateY(110vh) rotate(720deg) scale(0.5); opacity: 0; }
  }
  
  .confetti-piece {
    position: absolute;
    top: 0;
    width: 10px;
    height: 6px;
    border-radius: 2px;
    animation: confettiDrop 3s ease-out forwards;
  }
`;

// Pre-defined positions and colors (no random during render)
const CONFETTI_PIECES = [
  { left: '5%', color: '#22c55e', delay: '0ms' },
  { left: '12%', color: '#fbbf24', delay: '100ms' },
  { left: '20%', color: '#4ade80', delay: '200ms' },
  { left: '28%', color: '#10b981', delay: '50ms' },
  { left: '35%', color: '#16a34a', delay: '150ms' },
  { left: '42%', color: '#f59e0b', delay: '250ms' },
  { left: '50%', color: '#86efac', delay: '0ms' },
  { left: '58%', color: '#34d399', delay: '100ms' },
  { left: '65%', color: '#22c55e', delay: '200ms' },
  { left: '72%', color: '#fbbf24', delay: '50ms' },
  { left: '80%', color: '#4ade80', delay: '150ms' },
  { left: '88%', color: '#10b981', delay: '250ms' },
  { left: '95%', color: '#16a34a', delay: '0ms' },
  { left: '8%', color: '#f59e0b', delay: '300ms' },
  { left: '15%', color: '#86efac', delay: '350ms' },
  { left: '25%', color: '#34d399', delay: '400ms' },
  { left: '32%', color: '#22c55e', delay: '300ms' },
  { left: '45%', color: '#fbbf24', delay: '350ms' },
  { left: '55%', color: '#4ade80', delay: '400ms' },
  { left: '62%', color: '#10b981', delay: '300ms' },
  { left: '75%', color: '#16a34a', delay: '350ms' },
  { left: '85%', color: '#f59e0b', delay: '400ms' },
  { left: '92%', color: '#86efac', delay: '450ms' },
  { left: '3%', color: '#34d399', delay: '500ms' },
];

export function Confetti({ isActive, onComplete, duration = 3000 }: ConfettiProps) {
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (isActive && onComplete) {
      timeoutRef.current = setTimeout(() => {
        onComplete();
      }, duration);
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [isActive, duration, onComplete]);

  if (!isActive) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-100 overflow-hidden">
      <style>{CONFETTI_STYLES}</style>
      {CONFETTI_PIECES.map((piece, i) => (
        <div
          key={i}
          className="confetti-piece"
          style={{
            left: piece.left,
            backgroundColor: piece.color,
            animationDelay: piece.delay,
          }}
        />
      ))}
    </div>
  );
}

// Success overlay with celebration icons
export function SuccessCelebration({ 
  isActive,
  message = "Tree Planted Successfully!"
}: { 
  isActive: boolean;
  message?: string;
}) {
  if (!isActive) return null;

  return (
    <>
      <Confetti isActive={isActive} />
      <div className="fixed inset-0 z-90 flex items-center justify-center pointer-events-none">
        <div className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm rounded-2xl p-8 shadow-2xl animate-bounce-in">
          <div className="text-center">
            <div className="mb-4 flex justify-center"><CelebrationIcon size={64} /></div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2 flex items-center justify-center gap-2">
              {message} <TreeIcon size={28} />
            </h2>
            <p className="text-gray-600 dark:text-gray-400 flex items-center justify-center gap-2">
              Thank you for making a difference! <GlobeIcon size={20} /><HeartIcon size={20} />
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
