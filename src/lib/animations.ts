/**
 * Motion Animation Variants & Utilities
 * Reusable animation configurations for consistent UX
 */

import type { Variants, Transition } from 'motion/react';

// ============ Transitions ============

export const springTransition: Transition = {
  type: 'spring',
  stiffness: 300,
  damping: 30,
};

export const smoothTransition: Transition = {
  duration: 0.3,
  ease: 'easeOut',
};

export const slowTransition: Transition = {
  duration: 0.5,
  ease: 'easeInOut',
};

// ============ Fade Variants ============

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: { 
    opacity: 1,
    transition: smoothTransition,
  },
  exit: { opacity: 0 },
};

export const fadeInUp: Variants = {
  hidden: { 
    opacity: 0, 
    y: 20 
  },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: smoothTransition,
  },
  exit: { 
    opacity: 0, 
    y: -10 
  },
};

export const fadeInDown: Variants = {
  hidden: { 
    opacity: 0, 
    y: -20 
  },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: smoothTransition,
  },
  exit: { 
    opacity: 0, 
    y: 10 
  },
};

export const fadeInLeft: Variants = {
  hidden: { 
    opacity: 0, 
    x: -20 
  },
  visible: { 
    opacity: 1, 
    x: 0,
    transition: smoothTransition,
  },
  exit: { 
    opacity: 0, 
    x: 20 
  },
};

export const fadeInRight: Variants = {
  hidden: { 
    opacity: 0, 
    x: 20 
  },
  visible: { 
    opacity: 1, 
    x: 0,
    transition: smoothTransition,
  },
  exit: { 
    opacity: 0, 
    x: -20 
  },
};

// ============ Scale Variants ============

export const scaleIn: Variants = {
  hidden: { 
    opacity: 0, 
    scale: 0.95 
  },
  visible: { 
    opacity: 1, 
    scale: 1,
    transition: springTransition,
  },
  exit: { 
    opacity: 0, 
    scale: 0.95 
  },
};

export const popIn: Variants = {
  hidden: { 
    opacity: 0, 
    scale: 0.8 
  },
  visible: { 
    opacity: 1, 
    scale: 1,
    transition: {
      type: 'spring',
      stiffness: 500,
      damping: 25,
    },
  },
  exit: { 
    opacity: 0, 
    scale: 0.8 
  },
};

// ============ Slide Variants ============

export const slideInRight: Variants = {
  hidden: { 
    x: '100%',
    opacity: 0,
  },
  visible: { 
    x: 0,
    opacity: 1,
    transition: smoothTransition,
  },
  exit: { 
    x: '100%',
    opacity: 0,
  },
};

export const slideInLeft: Variants = {
  hidden: { 
    x: '-100%',
    opacity: 0,
  },
  visible: { 
    x: 0,
    opacity: 1,
    transition: smoothTransition,
  },
  exit: { 
    x: '-100%',
    opacity: 0,
  },
};

export const slideInBottom: Variants = {
  hidden: { 
    y: '100%',
    opacity: 0,
  },
  visible: { 
    y: 0,
    opacity: 1,
    transition: smoothTransition,
  },
  exit: { 
    y: '100%',
    opacity: 0,
  },
};

// ============ Container Variants (for stagger) ============

export const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.1,
    },
  },
};

export const staggerContainerFast: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.05,
    },
  },
};

export const staggerContainerSlow: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.2,
    },
  },
};

// ============ Item Variants (children of stagger) ============

export const staggerItem: Variants = {
  hidden: { 
    opacity: 0, 
    y: 20 
  },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: smoothTransition,
  },
};

export const staggerItemScale: Variants = {
  hidden: { 
    opacity: 0, 
    scale: 0.9 
  },
  visible: { 
    opacity: 1, 
    scale: 1,
    transition: springTransition,
  },
};

// ============ Modal/Overlay Variants ============

export const modalBackdrop: Variants = {
  hidden: { opacity: 0 },
  visible: { 
    opacity: 1,
    transition: { duration: 0.2 },
  },
  exit: { 
    opacity: 0,
    transition: { duration: 0.2, delay: 0.1 },
  },
};

// Alias for better naming
export const overlayVariants = modalBackdrop;

export const modalContent: Variants = {
  hidden: { 
    opacity: 0, 
    scale: 0.95,
    y: 20,
  },
  visible: { 
    opacity: 1, 
    scale: 1,
    y: 0,
    transition: {
      type: 'spring',
      stiffness: 400,
      damping: 30,
    },
  },
  exit: { 
    opacity: 0, 
    scale: 0.95,
    y: 20,
    transition: { duration: 0.2 },
  },
};

// Alias for better naming
export const modalVariants = modalContent;

export const drawerContent: Variants = {
  hidden: { 
    x: '100%',
  },
  visible: { 
    x: 0,
    transition: {
      type: 'spring',
      stiffness: 400,
      damping: 40,
    },
  },
  exit: { 
    x: '100%',
    transition: { duration: 0.2 },
  },
};

// ============ Special Effects ============

export const pulse: Variants = {
  hidden: { scale: 1 },
  visible: {
    scale: [1, 1.05, 1],
    transition: {
      duration: 0.5,
      repeat: Infinity,
      repeatDelay: 1,
    },
  },
};

export const float: Variants = {
  hidden: { y: 0 },
  visible: {
    y: [-5, 5, -5],
    transition: {
      duration: 3,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
};

export const shake: Variants = {
  hidden: { x: 0 },
  visible: {
    x: [-5, 5, -5, 5, 0],
    transition: { duration: 0.4 },
  },
};

export const celebrate: Variants = {
  hidden: { 
    scale: 0,
    rotate: -180,
  },
  visible: { 
    scale: 1,
    rotate: 0,
    transition: {
      type: 'spring',
      stiffness: 200,
      damping: 15,
    },
  },
};

// ============ Hover Animations (for whileHover) ============

export const hoverScale = {
  scale: 1.02,
  transition: { duration: 0.2 },
};

export const hoverScaleLarge = {
  scale: 1.05,
  transition: { duration: 0.2 },
};

export const hoverLift = {
  y: -4,
  boxShadow: '0 10px 30px -10px rgba(0,0,0,0.2)',
  transition: { duration: 0.2 },
};

export const hoverGlow = {
  boxShadow: '0 0 20px rgba(34, 197, 94, 0.4)',
  transition: { duration: 0.2 },
};

// ============ Tap Animations (for whileTap) ============

export const tapScale = {
  scale: 0.98,
};

export const tapShrink = {
  scale: 0.95,
};

// ============ Number Counter Animation ============

export const countUpVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { 
    opacity: 1,
    transition: { duration: 0.5 },
  },
};

// ============ List Item Animations ============

export const listItem: Variants = {
  hidden: { 
    opacity: 0, 
    x: -20 
  },
  visible: { 
    opacity: 1, 
    x: 0,
  },
  exit: { 
    opacity: 0, 
    x: 20,
    transition: { duration: 0.2 },
  },
};

// ============ Tab Content Animation ============

export const tabContent: Variants = {
  hidden: { 
    opacity: 0,
    y: 10,
  },
  visible: { 
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.3,
      ease: 'easeOut',
    },
  },
  exit: { 
    opacity: 0,
    y: -10,
    transition: { duration: 0.2 },
  },
};

// ============ Page Transition ============

export const pageTransition: Variants = {
  hidden: { 
    opacity: 0,
  },
  visible: { 
    opacity: 1,
    transition: {
      duration: 0.4,
      ease: 'easeOut',
      when: 'beforeChildren',
      staggerChildren: 0.1,
    },
  },
  exit: { 
    opacity: 0,
    transition: { duration: 0.3 },
  },
};

// ============ Card 3D Tilt (for NFT cards) ============

export const card3DTilt = {
  rotateY: 5,
  rotateX: -5,
  transition: { duration: 0.3 },
};

// ============ Progress Bar ============

export const progressBar: Variants = {
  hidden: { width: 0 },
  visible: (width: number) => ({
    width: `${width}%`,
    transition: {
      duration: 0.8,
      ease: 'easeOut',
    },
  }),
};
