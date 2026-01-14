/**
 * OrbitalFeatures Component
 * 
 * A Web3-style orbital animation that displays features in a planetary orbit system.
 * Auto-rotates through items every 5 seconds (no scroll hijacking).
 */

import { useState, useEffect, useRef } from 'react';
import { motion, useMotionValue, useSpring, AnimatePresence } from 'motion/react';
import {
  TreeIcon,
  GlobeIcon,
  GameIcon,
  SecureIcon,
} from '@/components/ui';

// Feature data - 4 Core Pillars explaining WHY LumaRoots
const FEATURES = [
  {
    id: 1,
    icon: TreeIcon,
    title: 'Real Impact, Verified',
    desc: 'Your donation plants actual trees through Tree-Nation, a certified reforestation partner. Each tree has GPS coordinates and species info - not just a number, but a real tree you can track.',
    gradient: 'from-emerald-500 to-green-600',
    glowColor: 'rgba(16, 185, 129, 0.4)',
  },
  {
    id: 2,
    icon: SecureIcon,
    title: 'Proof That Lasts Forever',
    desc: 'Traditional donation receipts can be lost or faked. Your blockchain certificate is permanent and tamper-proof - like a digital deed that proves your contribution forever.',
    gradient: 'from-amber-500 to-yellow-600',
    glowColor: 'rgba(245, 158, 11, 0.4)',
  },
  {
    id: 3,
    icon: GameIcon,
    title: 'Stay Connected Daily',
    desc: "Most people donate once and forget. With your virtual garden, you water trees daily, build streaks, and watch your forest grow - turning one-time giving into lasting engagement.",
    gradient: 'from-pink-500 to-rose-600',
    glowColor: 'rgba(236, 72, 153, 0.4)',
  },
  {
    id: 4,
    icon: GlobeIcon,
    title: 'Complete Transparency',
    desc: 'Every transaction is recorded on blockchain - publicly visible and auditable by anyone. Know exactly where your money goes, from donation to tree planted.',
    gradient: 'from-blue-500 to-cyan-600',
    glowColor: 'rgba(59, 130, 246, 0.4)',
  },
];

// Calculate orbital positions - Circular orbit
const calculateOrbitalPosition = (index: number, total: number, rotation: number, radius: number) => {
  // Start from top (0 degrees) and go clockwise
  const angle = ((index / total) * 360 + rotation) * (Math.PI / 180);
  return {
    x: Math.cos(angle) * radius,    // Horizontal position
    y: Math.sin(angle) * radius,    // Vertical position (same as x for circle)
    z: -Math.sin(angle),            // Depth: items at bottom are "front"
  };
};

// Orbital Item Component
interface OrbitalItemProps {
  feature: typeof FEATURES[0];
  index: number;
  total: number;
  rotation: number;
  radius: number;
  isActive: boolean;
  onClick: () => void;
}

function OrbitalItem({ feature, index, total, rotation, radius, isActive, onClick }: OrbitalItemProps) {
  const position = calculateOrbitalPosition(index, total, rotation, radius);
  const Icon = feature.icon;
  
  // Scale and opacity based on z-position (depth)
  const scale = 0.6 + (position.z + 1) * 0.25;
  const opacity = 0.4 + (position.z + 1) * 0.3;
  const zIndex = Math.round((position.z + 1) * 50);

  return (
    <motion.div
      className="absolute cursor-pointer"
      style={{
        left: '50%',
        top: '50%',
        zIndex: isActive ? 100 : zIndex,
      }}
      animate={{
        x: position.x - 40,
        y: position.y - 40,
        scale: isActive ? 1.2 : scale,
        opacity: isActive ? 1 : opacity,
      }}
      transition={{
        type: 'spring',
        stiffness: 100,
        damping: 20,
      }}
      onClick={onClick}
      whileHover={{ scale: isActive ? 1.25 : scale + 0.1 }}
    >
      {/* Glow effect */}
      <motion.div
        className="absolute inset-0 rounded-full blur-xl"
        style={{ backgroundColor: feature.glowColor }}
        animate={{
          scale: isActive ? [1, 1.2, 1] : 1,
          opacity: isActive ? [0.5, 0.8, 0.5] : 0.3,
        }}
        transition={{
          duration: 2,
          repeat: isActive ? Infinity : 0,
          ease: 'easeInOut',
        }}
      />
      
      {/* Main orbital node */}
      <motion.div
        className={`
          relative w-20 h-20 rounded-full 
          bg-linear-to-br ${feature.gradient}
          flex items-center justify-center
          shadow-lg border-2 border-white/20
          backdrop-blur-sm
        `}
        animate={{
          boxShadow: isActive 
            ? `0 0 30px ${feature.glowColor}, 0 0 60px ${feature.glowColor}`
            : `0 4px 20px rgba(0,0,0,0.2)`,
        }}
      >
        <Icon size={isActive ? 36 : 28} className="text-white drop-shadow-md" />
      </motion.div>

      {/* Active ring indicator */}
      {isActive && (
        <motion.div
          className="absolute inset-0 rounded-full border-2 border-white/50"
          initial={{ scale: 1, opacity: 1 }}
          animate={{ scale: 1.5, opacity: 0 }}
          transition={{ duration: 1.5, repeat: Infinity }}
        />
      )}
    </motion.div>
  );
}

// Pre-generated particle data (deterministic)
const PARTICLES_DATA = Array.from({ length: 30 }, (_, i) => ({
  id: i,
  size: 2 + (i % 5),
  x: (i * 13 + 7) % 100,
  y: (i * 17 + 11) % 100,
  duration: 10 + (i % 10),
  delay: (i * 0.5) % 5,
}));

// Floating Particles Component
function FloatingParticles() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {PARTICLES_DATA.map((particle) => (
        <motion.div
          key={particle.id}
          className="absolute rounded-full bg-green-400/30 dark:bg-green-500/20"
          style={{
            width: particle.size,
            height: particle.size,
            left: `${particle.x}%`,
            top: `${particle.y}%`,
          }}
          animate={{
            y: [0, -30, 0],
            opacity: [0.3, 0.6, 0.3],
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: particle.duration,
            repeat: Infinity,
            delay: particle.delay,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
}

// Center Core Component
function CenterCore({ activeIndex }: { activeIndex: number }) {
  const activeFeature = FEATURES[activeIndex];

  return (
    <motion.div
      className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50"
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ type: 'spring', stiffness: 200, damping: 20 }}
    >
      {/* Outer glow rings */}
      {[1, 2, 3].map((ring) => (
        <motion.div
          key={ring}
          className="absolute rounded-full border border-green-500/20 dark:border-green-400/10"
          style={{
            width: 120 + ring * 60,
            height: 120 + ring * 60,
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
          }}
          animate={{ rotate: ring % 2 === 0 ? 360 : -360 }}
          transition={{
            duration: 30 + ring * 10,
            repeat: Infinity,
            ease: 'linear',
          }}
        />
      ))}

      {/* Core circle with gradient */}
      <motion.div
        className={`
          relative w-32 h-32 rounded-full 
          bg-linear-to-br ${activeFeature.gradient}
          flex items-center justify-center
          shadow-2xl
        `}
        animate={{
          boxShadow: `0 0 40px ${activeFeature.glowColor}, 0 0 80px ${activeFeature.glowColor}`,
        }}
        transition={{ duration: 0.5 }}
      >
        {/* Rotating inner ring */}
        <motion.div
          className="absolute inset-2 rounded-full border-2 border-white/30 border-dashed"
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
        />
        
        {/* Logo/Icon */}
        <motion.div
          key={activeIndex}
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          exit={{ scale: 0, rotate: 180 }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        >
          <TreeIcon size={48} className="text-white drop-shadow-lg" />
        </motion.div>
      </motion.div>

      {/* Pulse effect */}
      <motion.div
        className="absolute inset-0 rounded-full bg-white/20"
        animate={{ scale: [1, 1.5, 1], opacity: [0.3, 0, 0.3] }}
        transition={{ duration: 3, repeat: Infinity }}
      />
    </motion.div>
  );
}

// Feature Content Panel - Left Side
function FeatureContent({ activeIndex, onItemClick }: { activeIndex: number; onItemClick: (index: number) => void }) {
  const activeFeature = FEATURES[activeIndex];
  const Icon = activeFeature.icon;

  return (
    <div className="flex flex-col justify-center h-full">
      <AnimatePresence mode="wait">
        <motion.div
          key={activeIndex}
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 30 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          className="relative"
        >
          {/* Glow background */}
          <div 
            className="absolute -inset-10 rounded-full blur-3xl opacity-20"
            style={{ backgroundColor: activeFeature.glowColor }}
          />
          
          {/* Content */}
          <div className="relative">
            {/* Icon badge */}
            <motion.div
              className={`
                inline-flex items-center justify-center
                w-16 h-16 md:w-20 md:h-20 rounded-2xl mb-6
                bg-linear-to-br ${activeFeature.gradient}
                shadow-xl
              `}
              animate={{
                boxShadow: [
                  `0 4px 20px ${activeFeature.glowColor}`,
                  `0 8px 40px ${activeFeature.glowColor}`,
                  `0 4px 20px ${activeFeature.glowColor}`,
                ],
              }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <Icon size={36} className="text-white" />
            </motion.div>

            {/* Title */}
            <h3 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-4">
              {activeFeature.title}
            </h3>

            {/* Description */}
            <p className="text-gray-600 dark:text-gray-300 text-lg md:text-xl leading-relaxed max-w-md">
              {activeFeature.desc}
            </p>

            {/* Feature index indicator */}
            <div className="flex items-center gap-3 mt-8">
              <span className="text-sm text-gray-400 dark:text-gray-500 font-medium">
                {String(activeIndex + 1).padStart(2, '0')} / {String(FEATURES.length).padStart(2, '0')}
              </span>
              <div className="flex gap-2">
                {FEATURES.map((feature, index) => (
                  <button
                    key={index}
                    onClick={() => onItemClick(index)}
                    className={`
                      h-1.5 rounded-full transition-all duration-300 cursor-pointer
                      ${index === activeIndex 
                        ? `w-8 bg-linear-to-r ${feature.gradient}` 
                        : 'w-1.5 bg-gray-300 dark:bg-gray-600 hover:bg-gray-400 dark:hover:bg-gray-500'
                      }
                    `}
                    aria-label={`Go to feature ${index + 1}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

// Main OrbitalFeatures Component - Simplified with Auto-rotate
export function OrbitalFeatures() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const rotation = useMotionValue(0);
  const smoothRotation = useSpring(rotation, { stiffness: 100, damping: 30 });

  // Calculate responsive radius
  const [radius, setRadius] = useState(200);
  
  useEffect(() => {
    const updateRadius = () => {
      const width = window.innerWidth;
      if (width < 640) setRadius(100);       // Mobile
      else if (width < 1024) setRadius(140); // Tablet
      else setRadius(170);                   // Desktop
    };
    
    updateRadius();
    window.addEventListener('resize', updateRadius);
    return () => window.removeEventListener('resize', updateRadius);
  }, []);

  // Auto-rotate every 5 seconds
  useEffect(() => {
    if (isPaused) return;
    
    const interval = setInterval(() => {
      setActiveIndex(prev => {
        const newIndex = (prev + 1) % FEATURES.length;
        rotation.set(rotation.get() + (360 / FEATURES.length));
        return newIndex;
      });
    }, 5000);
    
    return () => clearInterval(interval);
  }, [isPaused, rotation]);

  const handleItemClick = (index: number) => {
    const diff = index - activeIndex;
    setActiveIndex(index);
    rotation.set(rotation.get() + (diff * (360 / FEATURES.length)));
    // Pause auto-rotate for 10 seconds after manual click
    setIsPaused(true);
    setTimeout(() => setIsPaused(false), 10000);
  };

  return (
    <section 
      id="features" 
      ref={containerRef}
      className="relative px-4 min-h-screen pt-16 md:pt-24 overflow-hidden bg-linear-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 flex flex-col justify-center"
    >
      {/* Background effects */}
      <FloatingParticles />
      
      {/* Grid pattern overlay */}
      <div className="absolute inset-0 opacity-[0.02] dark:opacity-[0.05]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(0,0,0,0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,0,0,0.1) 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px',
        }}
      />

      {/* Section Header - Mobile Only */}
      <motion.div 
        className="text-center mb-6 relative z-10 lg:hidden"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        <motion.span 
          className="inline-block px-4 py-2 rounded-full bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300 text-sm font-semibold mb-4"
          whileHover={{ scale: 1.05 }}
        >
          ✨ Web3 Powered Features
        </motion.span>
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Why LumaRoots?
        </h2>
      </motion.div>

      {/* Desktop: Section Title - Centered & Large */}
      <motion.div 
        className="hidden lg:block text-center mb-12 relative z-10"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        <motion.span 
          className="inline-block px-5 py-2.5 rounded-full bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300 text-sm font-semibold mb-6"
          whileHover={{ scale: 1.05 }}
        >
          ✨ Web3 Powered Features
        </motion.span>
        <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white">
          Why LumaRoots?
        </h2>
      </motion.div>

      {/* Two Column Layout */}
      <div className="relative max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-12 items-center">
          
          {/* Left Column - Feature Content */}
          <div className="order-2 lg:order-1 px-4 lg:px-12">
            <FeatureContent activeIndex={activeIndex} onItemClick={handleItemClick} />
          </div>

          {/* Right Column - Orbital Animation */}
          <div className="order-1 lg:order-2 relative">
            <div className="relative h-[320px] md:h-[380px] lg:h-[420px] flex items-center justify-center">
              {/* Orbital path ring - CIRCULAR */}
              <motion.div
                className="absolute border-2 border-dashed border-gray-300/50 dark:border-gray-600/50 rounded-full"
                style={{
                  width: radius * 2 + 60,
                  height: radius * 2 + 60,
                }}
                animate={{ rotate: 360 }}
                transition={{ duration: 120, repeat: Infinity, ease: 'linear' }}
              />

              {/* Center Core */}
              <CenterCore activeIndex={activeIndex} />

              {/* Orbital Items */}
              <motion.div style={{ rotate: smoothRotation }}>
                {FEATURES.map((feature, index) => (
                  <OrbitalItem
                    key={feature.id}
                    feature={feature}
                    index={index}
                    total={FEATURES.length}
                    rotation={0}
                    radius={radius}
                    isActive={index === activeIndex}
                    onClick={() => handleItemClick(index)}
                  />
                ))}
              </motion.div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Dots - Mobile Only */}
      <div className="flex justify-center gap-3 mt-4 lg:hidden">
        {FEATURES.map((feature, index) => (
          <motion.button
            key={index}
            onClick={() => handleItemClick(index)}
            className={`
              w-3 h-3 rounded-full transition-all duration-300
              ${index === activeIndex 
                ? `bg-linear-to-r ${feature.gradient} scale-125` 
                : 'bg-gray-300 dark:bg-gray-600'
              }
            `}
            whileHover={{ scale: 1.3 }}
            whileTap={{ scale: 0.9 }}
            aria-label={`Go to feature ${index + 1}`}
          />
        ))}
      </div>

      {/* Auto-rotate indicator */}
      <motion.p
        className="text-center text-gray-400 dark:text-gray-500 text-sm mt-4 pb-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.7 }}
      >
        {isPaused ? 'Click nodes to explore • Auto-resume in a moment' : 'Auto-rotating • Click to explore'}
      </motion.p>
    </section>
  );
}

export default OrbitalFeatures;
