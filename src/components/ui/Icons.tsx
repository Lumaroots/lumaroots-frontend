/**
 * Custom SVG Icons for LumaRoots
 * Professional icons to replace emoji placeholders
 */

import { useId, type SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement> & {
  size?: number | string;
};

const defaultProps = {
  fill: 'currentColor',
  xmlns: 'http://www.w3.org/2000/svg',
};

// 🌱 Seedling - Brand Logo
export function SeedlingIcon({ size = 24, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <defs>
        <linearGradient id="seedling-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
      </defs>
      {/* Main stem */}
      <path
        d="M12 22V12"
        stroke="url(#seedling-gradient)"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />
      {/* Left leaf */}
      <path
        d="M12 12C12 12 8 10 5 7C5 7 5 12 12 12Z"
        fill="url(#seedling-gradient)"
      />
      {/* Right leaf (larger, growing) */}
      <path
        d="M12 8C12 8 16 6 19 2C19 2 21 10 12 12C12 10 12 8 12 8Z"
        fill="url(#seedling-gradient)"
      />
      {/* Soil/root hint */}
      <ellipse cx="12" cy="22" rx="4" ry="1.5" fill="#8B5A2B" opacity="0.6" />
    </svg>
  );
}

// 🌳 Tree - Mature/Full Tree
export function TreeIcon({ size = 24, className, ...props }: IconProps) {
  const crownId = useId();
  const trunkId = useId();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <defs>
        <linearGradient id={crownId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#4ADE80" />
          <stop offset="50%" stopColor="#22C55E" />
          <stop offset="100%" stopColor="#16A34A" />
        </linearGradient>
        <linearGradient id={trunkId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#92400E" />
          <stop offset="50%" stopColor="#78350F" />
          <stop offset="100%" stopColor="#92400E" />
        </linearGradient>
      </defs>
      {/* Tree crown - layered circles for fullness */}
      <circle cx="12" cy="8" r="6" fill={`url(#${crownId})`} />
      <circle cx="8" cy="10" r="4" fill={`url(#${crownId})`} />
      <circle cx="16" cy="10" r="4" fill={`url(#${crownId})`} />
      <circle cx="12" cy="6" r="4" fill="#4ADE80" />
      {/* Trunk */}
      <rect x="10" y="13" width="4" height="8" rx="1" fill={`url(#${trunkId})`} />
      {/* Ground shadow */}
      <ellipse cx="12" cy="22" rx="5" ry="1.5" fill="#16A34A" opacity="0.3" />
    </svg>
  );
}

// � Search/Magnifying Glass
export function SearchIcon({ size = 24, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <defs>
        <linearGradient id="search-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#94A3B8" />
          <stop offset="100%" stopColor="#64748B" />
        </linearGradient>
      </defs>
      <circle 
        cx="10" 
        cy="10" 
        r="7" 
        stroke="url(#search-gradient)" 
        strokeWidth="2.5" 
        fill="none" 
      />
      <path 
        d="M15 15L21 21" 
        stroke="url(#search-gradient)" 
        strokeWidth="2.5" 
        strokeLinecap="round" 
      />
    </svg>
  );
}

// �💧 Water Drop
export function WaterDropIcon({ size = 24, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <defs>
        <linearGradient id="water-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#60A5FA" />
          <stop offset="50%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#2563EB" />
        </linearGradient>
      </defs>
      {/* Drop shape */}
      <path
        d="M12 2C12 2 5 10 5 15C5 18.866 8.134 22 12 22C15.866 22 19 18.866 19 15C19 10 12 2 12 2Z"
        fill="url(#water-gradient)"
      />
      {/* Highlight/shine */}
      <ellipse cx="9" cy="13" rx="2" ry="3" fill="white" opacity="0.4" />
    </svg>
  );
}

// ❓ Help/Question
export function HelpIcon({ size = 24, className, ...props }: IconProps) {
  const gradientId = useId();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#A78BFA" />
          <stop offset="100%" stopColor="#7C3AED" />
        </linearGradient>
      </defs>
      {/* Circle background */}
      <circle cx="12" cy="12" r="10" fill={`url(#${gradientId})`} />
      {/* Question mark */}
      <path
        d="M12 17V17.01M12 14C12 12 14 12 14 10C14 8.89543 13.1046 8 12 8C10.8954 8 10 8.89543 10 10"
        stroke="white"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

// ℹ️ Info Icon
export function InfoIcon({ size = 24, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <defs>
        <linearGradient id="info-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#60A5FA" />
          <stop offset="100%" stopColor="#3B82F6" />
        </linearGradient>
      </defs>
      <circle cx="12" cy="12" r="10" fill="url(#info-gradient)" />
      <path
        d="M12 16V12M12 8H12.01"
        stroke="white"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// 💱 Exchange/Convert Icon
export function ExchangeIcon({ size = 24, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <defs>
        <linearGradient id="exchange-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
      </defs>
      <path
        d="M7 10L3 6L7 2"
        stroke="url(#exchange-gradient)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <path
        d="M21 6H3"
        stroke="url(#exchange-gradient)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M17 14L21 18L17 22"
        stroke="url(#exchange-gradient)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <path
        d="M3 18H21"
        stroke="url(#exchange-gradient)"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

// 📦 Package/Box Icon
export function PackageIcon({ size = 24, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <defs>
        <linearGradient id="package-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#A78BFA" />
          <stop offset="100%" stopColor="#7C3AED" />
        </linearGradient>
      </defs>
      <path
        d="M21 8V16C21 17.1 20.1 18 19 18H5C3.9 18 3 17.1 3 16V8C3 6.9 3.9 6 5 6H19C20.1 6 21 6.9 21 8Z"
        fill="url(#package-gradient)"
      />
      <path
        d="M12 6V18"
        stroke="white"
        strokeWidth="2"
      />
      <path
        d="M3 8L12 12L21 8"
        stroke="white"
        strokeWidth="1.5"
        fill="none"
      />
      <rect x="8" y="2" width="8" height="4" rx="1" fill="#C4B5FD" />
    </svg>
  );
}

// 🎓 Tutorial/Learn
export function TutorialIcon({ size = 24, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <defs>
        <linearGradient id="cap-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#374151" />
          <stop offset="100%" stopColor="#1F2937" />
        </linearGradient>
      </defs>
      {/* Graduation cap top */}
      <path
        d="M12 3L2 8L12 13L22 8L12 3Z"
        fill="url(#cap-gradient)"
      />
      {/* Cap bottom/brim */}
      <path
        d="M6 10V16C6 16 9 19 12 19C15 19 18 16 18 16V10"
        stroke="#374151"
        strokeWidth="2"
        fill="none"
      />
      {/* Tassel */}
      <path
        d="M22 8V14"
        stroke="#FBBF24"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="22" cy="15" r="1.5" fill="#FBBF24" />
    </svg>
  );
}

// 📖 Book/FAQ
export function BookIcon({ size = 24, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <defs>
        <linearGradient id="book-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#06B6D4" />
          <stop offset="100%" stopColor="#0891B2" />
        </linearGradient>
      </defs>
      {/* Book cover */}
      <path
        d="M4 4C4 2.89543 4.89543 2 6 2H18C19.1046 2 20 2.89543 20 4V20C20 21.1046 19.1046 22 18 22H6C4.89543 22 4 21.1046 4 20V4Z"
        fill="url(#book-gradient)"
      />
      {/* Pages */}
      <path
        d="M7 6H17M7 10H17M7 14H13"
        stroke="white"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      {/* Spine highlight */}
      <rect x="4" y="2" width="2" height="20" fill="#0E7490" />
    </svg>
  );
}

// 🔐 Lock/Secure (Social Login)
export function SecureIcon({ size = 24, className, ...props }: IconProps) {
  const gradientId = useId();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FCD34D" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
      </defs>
      {/* Lock body */}
      <rect x="5" y="11" width="14" height="10" rx="2" fill={`url(#${gradientId})`} />
      {/* Lock shackle */}
      <path
        d="M8 11V7C8 4.79086 9.79086 3 12 3C14.2091 3 16 4.79086 16 7V11"
        stroke="#D97706"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
      {/* Keyhole */}
      <circle cx="12" cy="15" r="1.5" fill="#92400E" />
      <rect x="11" y="15" width="2" height="3" rx="0.5" fill="#92400E" />
    </svg>
  );
}

// 🦊 Fox/Wallet (MetaMask style)
export function WalletFoxIcon({ size = 24, className, ...props }: IconProps) {
  const gradientId = useId();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#F97316" />
          <stop offset="100%" stopColor="#EA580C" />
        </linearGradient>
      </defs>
      {/* Fox head */}
      <path
        d="M12 2L4 7V12L8 15L4 18V22L12 18L20 22V18L16 15L20 12V7L12 2Z"
        fill={`url(#${gradientId})`}
      />
      {/* Face details */}
      <path d="M12 2L8 7L12 10L16 7L12 2Z" fill="#FDBA74" />
      {/* Eyes */}
      <circle cx="9" cy="10" r="1" fill="#1F2937" />
      <circle cx="15" cy="10" r="1" fill="#1F2937" />
      {/* Nose */}
      <path d="M12 12L10 14H14L12 12Z" fill="#1F2937" />
    </svg>
  );
}

// 💰 Coin/Money
export function CoinIcon({ size = 24, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <defs>
        <linearGradient id="coin-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="50%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#EAB308" />
        </linearGradient>
      </defs>
      {/* Coin base */}
      <circle cx="12" cy="12" r="10" fill="url(#coin-gradient)" />
      {/* Inner ring */}
      <circle cx="12" cy="12" r="7" stroke="#CA8A04" strokeWidth="1.5" fill="none" />
      {/* Dollar/currency symbol */}
      <path
        d="M12 6V18M9 9C9 7.89543 10.3431 7 12 7C13.6569 7 15 7.89543 15 9C15 10.1046 13.6569 11 12 11C10.3431 11 9 11.8954 9 13C9 14.1046 10.3431 15 12 15C13.6569 15 15 14.1046 15 13"
        stroke="#92400E"
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

// 🌍 Globe/Earth
export function GlobeIcon({ size = 24, className, ...props }: IconProps) {
  const oceanId = useId();
  const landId = useId();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <defs>
        <linearGradient id={oceanId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#60A5FA" />
          <stop offset="100%" stopColor="#3B82F6" />
        </linearGradient>
        <linearGradient id={landId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#4ADE80" />
          <stop offset="100%" stopColor="#22C55E" />
        </linearGradient>
      </defs>
      {/* Ocean base */}
      <circle cx="12" cy="12" r="10" fill={`url(#${oceanId})`} />
      {/* Continents (stylized) */}
      <path
        d="M7 6C9 5 11 6 12 8C13 10 11 12 9 12C7 12 5 10 6 8C6.5 7 7 6 7 6Z"
        fill={`url(#${landId})`}
      />
      <path
        d="M14 7C16 6 18 7 18 9C18 11 16 12 14 11C13 10.5 14 8 14 7Z"
        fill={`url(#${landId})`}
      />
      <path
        d="M8 14C10 13 12 14 12 16C12 18 10 19 8 18C6 17 7 15 8 14Z"
        fill={`url(#${landId})`}
      />
      <path
        d="M15 14C17 14 18 16 17 17C16 18 14 17 15 14Z"
        fill={`url(#${landId})`}
      />
    </svg>
  );
}

// 🏆 Trophy/Achievement
export function TrophyIcon({ size = 24, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <defs>
        <linearGradient id="trophy-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="50%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#EAB308" />
        </linearGradient>
      </defs>
      {/* Cup body */}
      <path
        d="M6 4H18V8C18 12 15 14 12 14C9 14 6 12 6 8V4Z"
        fill="url(#trophy-gradient)"
      />
      {/* Left handle */}
      <path
        d="M6 6H4C3 6 2 7 2 8C2 9 3 10 4 10H6"
        stroke="#CA8A04"
        strokeWidth="2"
        fill="none"
      />
      {/* Right handle */}
      <path
        d="M18 6H20C21 6 22 7 22 8C22 9 21 10 20 10H18"
        stroke="#CA8A04"
        strokeWidth="2"
        fill="none"
      />
      {/* Stem */}
      <rect x="10" y="14" width="4" height="4" fill="#CA8A04" />
      {/* Base */}
      <path
        d="M7 20H17C17 18 14 18 12 18C10 18 7 18 7 20Z"
        fill="#CA8A04"
      />
      <rect x="6" y="20" width="12" height="2" rx="1" fill="url(#trophy-gradient)" />
      {/* Star on trophy */}
      <path
        d="M12 6L12.9 8.8H15.8L13.4 10.5L14.4 13.3L12 11.6L9.6 13.3L10.6 10.5L8.2 8.8H11.1L12 6Z"
        fill="#92400E"
      />
    </svg>
  );
}

// ⚡ Lightning/Energy
export function LightningIcon({ size = 24, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <defs>
        <linearGradient id="lightning-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
      </defs>
      <path
        d="M13 2L4 14H11L10 22L20 10H13L13 2Z"
        fill="url(#lightning-gradient)"
        stroke="#CA8A04"
        strokeWidth="1"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// ✨ Sparkle/Magic
export function SparkleIcon({ size = 24, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <defs>
        <linearGradient id="sparkle-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="50%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
      </defs>
      {/* Main star */}
      <path
        d="M12 2L14 9L21 9L15.5 13.5L17.5 21L12 16.5L6.5 21L8.5 13.5L3 9L10 9L12 2Z"
        fill="url(#sparkle-gradient)"
      />
      {/* Small sparkles */}
      <circle cx="5" cy="4" r="1.5" fill="#FDE68A" />
      <circle cx="20" cy="5" r="1" fill="#FBBF24" />
      <circle cx="19" cy="18" r="1.5" fill="#FDE68A" />
    </svg>
  );
}

// 🌿 Leaf/Plant
export function LeafIcon({ size = 24, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <defs>
        <linearGradient id="leaf-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4ADE80" />
          <stop offset="100%" stopColor="#16A34A" />
        </linearGradient>
      </defs>
      {/* Leaf shape */}
      <path
        d="M6 21C6 21 7 14 12 9C17 4 21 3 21 3C21 3 20 7 15 12C10 17 3 18 3 18L6 21Z"
        fill="url(#leaf-gradient)"
      />
      {/* Leaf vein */}
      <path
        d="M8 18C8 18 10 14 14 10C18 6 20 4 20 4"
        stroke="#166534"
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
      />
      {/* Stem */}
      <path
        d="M3 18L6 21"
        stroke="#166534"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

// 💎 Diamond/Premium
export function DiamondIcon({ size = 24, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <defs>
        <linearGradient id="diamond-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#93C5FD" />
          <stop offset="50%" stopColor="#60A5FA" />
          <stop offset="100%" stopColor="#3B82F6" />
        </linearGradient>
      </defs>
      {/* Top facets */}
      <path d="M12 2L4 8H20L12 2Z" fill="#BFDBFE" />
      {/* Main body */}
      <path d="M4 8L12 22L20 8H4Z" fill="url(#diamond-gradient)" />
      {/* Center highlight */}
      <path d="M9 8L12 22L15 8H9Z" fill="#93C5FD" opacity="0.5" />
      {/* Top shine */}
      <path d="M12 2L8 8H12L12 2Z" fill="white" opacity="0.3" />
    </svg>
  );
}

// 🏅 Medal/Badge
export function MedalIcon({ size = 24, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <defs>
        <linearGradient id="medal-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="100%" stopColor="#CA8A04" />
        </linearGradient>
        <linearGradient id="ribbon-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#EF4444" />
          <stop offset="100%" stopColor="#DC2626" />
        </linearGradient>
      </defs>
      {/* Ribbon left */}
      <path d="M8 2V10L12 14L10 10V2H8Z" fill="url(#ribbon-gradient)" />
      {/* Ribbon right */}
      <path d="M16 2V10L12 14L14 10V2H16Z" fill="url(#ribbon-gradient)" />
      {/* Medal circle */}
      <circle cx="12" cy="16" r="6" fill="url(#medal-gradient)" />
      {/* Inner circle */}
      <circle cx="12" cy="16" r="4" stroke="#92400E" strokeWidth="1" fill="none" />
      {/* Star */}
      <path
        d="M12 12.5L13 14.5H15L13.5 15.8L14 18L12 16.5L10 18L10.5 15.8L9 14.5H11L12 12.5Z"
        fill="#92400E"
      />
    </svg>
  );
}

// ☀️ Sun
export function SunIcon({ size = 24, className, ...props }: IconProps) {
  const gradientId = useId();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
      </defs>
      {/* Sun core */}
      <circle cx="12" cy="12" r="5" fill={`url(#${gradientId})`} />
      {/* Rays */}
      <g stroke="#F59E0B" strokeWidth="2" strokeLinecap="round">
        <line x1="12" y1="2" x2="12" y2="4" />
        <line x1="12" y1="20" x2="12" y2="22" />
        <line x1="2" y1="12" x2="4" y2="12" />
        <line x1="20" y1="12" x2="22" y2="12" />
        <line x1="4.93" y1="4.93" x2="6.34" y2="6.34" />
        <line x1="17.66" y1="17.66" x2="19.07" y2="19.07" />
        <line x1="4.93" y1="19.07" x2="6.34" y2="17.66" />
        <line x1="17.66" y1="6.34" x2="19.07" y2="4.93" />
      </g>
    </svg>
  );
}

// 🌙 Moon
export function MoonIcon({ size = 24, className, ...props }: IconProps) {
  const gradientId = useId();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="100%" stopColor="#FBBF24" />
        </linearGradient>
      </defs>
      <path
        d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"
        fill={`url(#${gradientId})`}
      />
      {/* Craters */}
      <circle cx="10" cy="10" r="1.5" fill="#F59E0B" opacity="0.3" />
      <circle cx="14" cy="15" r="2" fill="#F59E0B" opacity="0.2" />
      <circle cx="8" cy="16" r="1" fill="#F59E0B" opacity="0.3" />
    </svg>
  );
}

// 🔊 Sound On
export function SoundOnIcon({ size = 24, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <defs>
        <linearGradient id="sound-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#7C3AED" />
        </linearGradient>
      </defs>
      {/* Speaker */}
      <path
        d="M11 5L6 9H2V15H6L11 19V5Z"
        fill="url(#sound-gradient)"
      />
      {/* Sound waves */}
      <path
        d="M15.54 8.46C16.48 9.4 17 10.67 17 12C17 13.33 16.48 14.6 15.54 15.54"
        stroke="#8B5CF6"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M18.07 5.93C19.78 7.64 20.75 9.77 20.75 12C20.75 14.23 19.78 16.36 18.07 18.07"
        stroke="#8B5CF6"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

// 🔇 Sound Off
export function SoundOffIcon({ size = 24, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      {/* Speaker */}
      <path
        d="M11 5L6 9H2V15H6L11 19V5Z"
        fill="#9CA3AF"
      />
      {/* X mark */}
      <path
        d="M23 9L17 15M17 9L23 15"
        stroke="#EF4444"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

// ✓ Checkmark
export function CheckIcon({ size = 24, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <defs>
        <linearGradient id="check-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
      </defs>
      <circle cx="12" cy="12" r="10" fill="url(#check-gradient)" />
      <path
        d="M7 12L10 15L17 8"
        stroke="white"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

// 👤 User/Avatar
export function UserIcon({ size = 24, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <defs>
        <linearGradient id="user-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#C084FC" />
          <stop offset="100%" stopColor="#9333EA" />
        </linearGradient>
      </defs>
      <circle cx="12" cy="12" r="10" fill="url(#user-gradient)" />
      {/* Head */}
      <circle cx="12" cy="9" r="3" fill="white" />
      {/* Body */}
      <path
        d="M6 21C6 17 9 15 12 15C15 15 18 17 18 21"
        fill="white"
      />
    </svg>
  );
}

// 🎁 Gift/Reward
export function GiftIcon({ size = 24, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <defs>
        <linearGradient id="gift-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#F472B6" />
          <stop offset="100%" stopColor="#EC4899" />
        </linearGradient>
      </defs>
      {/* Box */}
      <rect x="3" y="10" width="18" height="11" rx="2" fill="url(#gift-gradient)" />
      {/* Lid */}
      <rect x="2" y="7" width="20" height="4" rx="1" fill="#DB2777" />
      {/* Vertical ribbon */}
      <rect x="10.5" y="7" width="3" height="14" fill="#FBBF24" />
      {/* Horizontal ribbon */}
      <rect x="2" y="8" width="20" height="2" fill="#FBBF24" />
      {/* Bow */}
      <circle cx="12" cy="5" r="3" fill="#FBBF24" />
      <circle cx="10" cy="5" r="2" fill="#F59E0B" />
      <circle cx="14" cy="5" r="2" fill="#F59E0B" />
    </svg>
  );
}

// 🛒 Shopping Cart
export function CartIcon({ size = 24, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <defs>
        <linearGradient id="cart-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#60A5FA" />
          <stop offset="100%" stopColor="#3B82F6" />
        </linearGradient>
      </defs>
      {/* Cart body */}
      <path
        d="M3 3H5L5.4 5M7 13H17L21 5H5.4M7 13L5.4 5M7 13L4.7 15.3C4 16 4.5 17 5.5 17H17M17 17C15.9 17 15 17.9 15 19C15 20.1 15.9 21 17 21C18.1 21 19 20.1 19 19C19 17.9 18.1 17 17 17ZM9 19C9 20.1 8.1 21 7 21C5.9 21 5 20.1 5 19C5 17.9 5.9 17 7 17C8.1 17 9 17.9 9 19Z"
        stroke="url(#cart-gradient)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

// 🎮 Game Controller
export function GameIcon({ size = 24, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <defs>
        <linearGradient id="game-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#A78BFA" />
          <stop offset="100%" stopColor="#7C3AED" />
        </linearGradient>
      </defs>
      {/* Controller body */}
      <path
        d="M6 11C3 11 2 13 2 15C2 17 3 19 6 19C8 19 9 18 10 16H14C15 18 16 19 18 19C21 19 22 17 22 15C22 13 21 11 18 11C17 11 16 11.5 15 12H9C8 11.5 7 11 6 11Z"
        fill="url(#game-gradient)"
      />
      {/* D-pad */}
      <rect x="4" y="14" width="4" height="1.5" rx="0.5" fill="white" />
      <rect x="5.25" y="12.75" width="1.5" height="4" rx="0.5" fill="white" />
      {/* Buttons */}
      <circle cx="17" cy="14" r="1" fill="#34D399" />
      <circle cx="19" cy="14" r="1" fill="#F87171" />
      <circle cx="18" cy="12.5" r="1" fill="#FBBF24" />
      <circle cx="18" cy="15.5" r="1" fill="#60A5FA" />
    </svg>
  );
}

// CO2 Icon (custom)
export function CO2Icon({ size = 24, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <defs>
        <linearGradient id="co2-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#A7F3D0" />
          <stop offset="100%" stopColor="#34D399" />
        </linearGradient>
      </defs>
      {/* Cloud shape */}
      <path
        d="M18 10C18 7.79 16.21 6 14 6C12.57 6 11.32 6.8 10.67 8C10.46 7.97 10.23 7.95 10 7.95C7.79 7.95 6 9.74 6 11.95C6 12 6 12.05 6 12.1C4.79 12.56 4 13.71 4 15C4 16.66 5.34 18 7 18H17C19.21 18 21 16.21 21 14C21 11.79 19.21 10 17 10H18Z"
        fill="url(#co2-gradient)"
      />
      {/* CO2 text */}
      <text x="12" y="14" textAnchor="middle" fontSize="5" fontWeight="bold" fill="#065F46">
        CO₂
      </text>
    </svg>
  );
}

// ⚠️ Warning
export function WarningIcon({ size = 24, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <defs>
        <linearGradient id="warning-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
      </defs>
      {/* Triangle */}
      <path
        d="M12 2L2 22H22L12 2Z"
        fill="url(#warning-gradient)"
        stroke="#D97706"
        strokeWidth="1"
      />
      {/* Exclamation */}
      <path
        d="M12 9V14M12 17V17.5"
        stroke="#92400E"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

// 📋 Clipboard/Copy
export function ClipboardIcon({ size = 24, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <defs>
        <linearGradient id="clipboard-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#94A3B8" />
          <stop offset="100%" stopColor="#64748B" />
        </linearGradient>
      </defs>
      {/* Board */}
      <rect x="6" y="4" width="12" height="17" rx="2" fill="url(#clipboard-gradient)" />
      {/* Clip */}
      <rect x="9" y="2" width="6" height="4" rx="1" fill="#475569" />
      {/* Lines */}
      <path
        d="M9 10H15M9 13H15M9 16H12"
        stroke="white"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

// 🔒 Lock Icon
export function LockIcon({ size = 24, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <defs>
        <linearGradient id="lock-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#94A3B8" />
          <stop offset="100%" stopColor="#64748B" />
        </linearGradient>
      </defs>
      {/* Lock body */}
      <rect x="5" y="11" width="14" height="10" rx="2" fill="url(#lock-gradient)" />
      {/* Lock shackle */}
      <path
        d="M8 11V7C8 4.79086 9.79086 3 12 3C14.2091 3 16 4.79086 16 7V11"
        stroke="url(#lock-gradient)"
        strokeWidth="2"
        fill="none"
      />
      {/* Keyhole */}
      <circle cx="12" cy="15" r="1.5" fill="white" />
      <rect x="11" y="15" width="2" height="3" rx="1" fill="white" />
    </svg>
  );
}

// 💡 Lightbulb Icon
export function LightbulbIcon({ size = 24, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <defs>
        <linearGradient id="lightbulb-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FCD34D" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
      </defs>
      {/* Bulb */}
      <path
        d="M12 2C8.13 2 5 5.13 5 9C5 11.38 6.19 13.47 8 14.74V17C8 17.55 8.45 18 9 18H15C15.55 18 16 17.55 16 17V14.74C17.81 13.47 19 11.38 19 9C19 5.13 15.87 2 12 2Z"
        fill="url(#lightbulb-gradient)"
      />
      {/* Base */}
      <rect x="9" y="19" width="6" height="1" rx="0.5" fill="#94A3B8" />
      <rect x="9" y="21" width="6" height="1" rx="0.5" fill="#94A3B8" />
      {/* Filament lines */}
      <path
        d="M10 8L12 10L14 8"
        stroke="white"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

// 🏪 Shop/Store Icon
export function ShopIcon({ size = 24, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <defs>
        <linearGradient id="shop-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
      </defs>
      {/* Roof awning */}
      <path
        d="M4 7L2 12H22L20 7H4Z"
        fill="url(#shop-gradient)"
      />
      {/* Awning stripes */}
      <path
        d="M4 12C4 13.1 4.9 14 6 14C7.1 14 8 13.1 8 12H4Z"
        fill="#10B981"
      />
      <path
        d="M8 12C8 13.1 8.9 14 10 14C11.1 14 12 13.1 12 12H8Z"
        fill="#059669"
      />
      <path
        d="M12 12C12 13.1 12.9 14 14 14C15.1 14 16 13.1 16 12H12Z"
        fill="#10B981"
      />
      <path
        d="M16 12C16 13.1 16.9 14 18 14C19.1 14 20 13.1 20 12H16Z"
        fill="#059669"
      />
      {/* Building */}
      <rect x="4" y="14" width="16" height="8" fill="#F3F4F6" />
      {/* Door */}
      <rect x="10" y="17" width="4" height="5" fill="url(#shop-gradient)" />
      {/* Window */}
      <rect x="5" y="16" width="3" height="3" rx="0.5" fill="#93C5FD" />
      <rect x="16" y="16" width="3" height="3" rx="0.5" fill="#93C5FD" />
    </svg>
  );
}

// 🌈 Rainbow Icon
export function RainbowIcon({ size = 24, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <path
        d="M2 17C2 10.37 7.37 5 14 5C15.67 5 17.27 5.32 18.74 5.9"
        stroke="#EF4444"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M4 17C4 11.48 8.48 7 14 7C15.33 7 16.6 7.26 17.77 7.74"
        stroke="#F97316"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M6 17C6 12.58 9.58 9 14 9C15 9 15.96 9.18 16.84 9.51"
        stroke="#EAB308"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M8 17C8 13.69 10.69 11 14 11C14.68 11 15.33 11.11 15.94 11.31"
        stroke="#22C55E"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M10 17C10 14.79 11.79 13 14 13C14.37 13 14.73 13.05 15.07 13.14"
        stroke="#3B82F6"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M12 17C12 15.9 12.9 15 14 15"
        stroke="#8B5CF6"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

// 🚧 Construction/Coming Soon Icon
export function ConstructionIcon({ size = 24, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <defs>
        <linearGradient id="construction-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="50%" stopColor="#000000" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
      </defs>
      {/* Barrier */}
      <rect x="2" y="8" width="20" height="4" fill="url(#construction-gradient)" />
      <rect x="2" y="14" width="20" height="4" fill="url(#construction-gradient)" />
      {/* Stripes */}
      <path d="M6 8L10 12H6V8Z" fill="#F59E0B" />
      <path d="M14 8L18 12H14V8Z" fill="#F59E0B" />
      <path d="M6 14L10 18H6V14Z" fill="#F59E0B" />
      <path d="M14 14L18 18H14V14Z" fill="#F59E0B" />
      {/* Posts */}
      <rect x="3" y="6" width="2" height="14" rx="1" fill="#94A3B8" />
      <rect x="19" y="6" width="2" height="14" rx="1" fill="#94A3B8" />
    </svg>
  );
}

// 🔄 Refresh/Reload Icon
export function RefreshIcon({ size = 24, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <defs>
        <linearGradient id="refresh-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </linearGradient>
      </defs>
      <path
        d="M4 12C4 7.58 7.58 4 12 4C14.52 4 16.77 5.17 18.24 7H15V9H21V3H19V5.34C17.12 3.27 14.47 2 12 2C6.48 2 2 6.48 2 12H4Z"
        fill="url(#refresh-gradient)"
      />
      <path
        d="M20 12C20 16.42 16.42 20 12 20C9.48 20 7.23 18.83 5.76 17H9V15H3V21H5V18.66C6.88 20.73 9.53 22 12 22C17.52 22 22 17.52 22 12H20Z"
        fill="url(#refresh-gradient)"
      />
    </svg>
  );
}

// ⏳ Hourglass/Timer Icon
export function HourglassIcon({ size = 24, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <defs>
        <linearGradient id="hourglass-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
      </defs>
      {/* Frame */}
      <rect x="5" y="2" width="14" height="2" rx="1" fill="#94A3B8" />
      <rect x="5" y="20" width="14" height="2" rx="1" fill="#94A3B8" />
      {/* Glass */}
      <path
        d="M7 4V8L12 12L7 16V20H17V16L12 12L17 8V4H7Z"
        fill="none"
        stroke="#94A3B8"
        strokeWidth="2"
      />
      {/* Sand */}
      <path
        d="M9 6V7L12 10L15 7V6H9Z"
        fill="url(#hourglass-gradient)"
      />
      <path
        d="M9 18V17L12 14L15 17V18H9Z"
        fill="url(#hourglass-gradient)"
      />
    </svg>
  );
}

// ❌ Close/X Icon
export function CloseIcon({ size = 24, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <path
        d="M6 6L18 18M6 18L18 6"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

// ✅ Check Circle (Success)
export function CheckCircleIcon({ size = 24, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <defs>
        <linearGradient id="check-circle-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
      </defs>
      <circle cx="12" cy="12" r="10" fill="url(#check-circle-gradient)" />
      <path
        d="M8 12L11 15L16 9"
        stroke="white"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

// ❌ Error Circle
export function ErrorCircleIcon({ size = 24, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <defs>
        <linearGradient id="error-circle-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#F87171" />
          <stop offset="100%" stopColor="#DC2626" />
        </linearGradient>
      </defs>
      <circle cx="12" cy="12" r="10" fill="url(#error-circle-gradient)" />
      <path
        d="M8 8L16 16M8 16L16 8"
        stroke="white"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

// 🎉 Celebration/Party Icon
export function CelebrationIcon({ size = 24, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <defs>
        <linearGradient id="celebration-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FCD34D" />
          <stop offset="50%" stopColor="#F97316" />
          <stop offset="100%" stopColor="#EF4444" />
        </linearGradient>
      </defs>
      {/* Party popper cone */}
      <path
        d="M4 21L10 15L6 11L4 21Z"
        fill="url(#celebration-gradient)"
      />
      {/* Confetti */}
      <circle cx="14" cy="6" r="1.5" fill="#EF4444" />
      <circle cx="18" cy="10" r="1.5" fill="#3B82F6" />
      <circle cx="10" cy="8" r="1" fill="#22C55E" />
      <circle cx="16" cy="4" r="1" fill="#A78BFA" />
      <circle cx="20" cy="6" r="1" fill="#FCD34D" />
      {/* Streamers */}
      <path
        d="M8 9C10 7 12 8 14 6"
        stroke="#22C55E"
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M10 11C12 9 14 10 16 8"
        stroke="#3B82F6"
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M12 13C14 11 16 12 18 10"
        stroke="#EF4444"
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

// 🏡 Home Icon
export function HomeIcon({ size = 24, className, ...props }: IconProps) {
  const gradientId = useId();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
      </defs>
      {/* Roof */}
      <path
        d="M12 3L2 12h3v9h6v-6h2v6h6v-9h3L12 3z"
        fill={`url(#${gradientId})`}
      />
      {/* Door */}
      <rect x="10" y="15" width="4" height="6" fill="#78350F" />
      {/* Window */}
      <rect x="6" y="14" width="3" height="3" rx="0.5" fill="#FEF3C7" />
      <rect x="15" y="14" width="3" height="3" rx="0.5" fill="#FEF3C7" />
    </svg>
  );
}

// 🌲 Pine Tree / Forest Icon
export function PineTreeIcon({ size = 24, className, ...props }: IconProps) {
  const gradientId = useId();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#22C55E" />
          <stop offset="100%" stopColor="#15803D" />
        </linearGradient>
      </defs>
      {/* Tree layers */}
      <path d="M12 2L6 8h2l-3 5h2l-4 7h14l-4-7h2l-3-5h2L12 2z" fill={`url(#${gradientId})`} />
      {/* Trunk */}
      <rect x="10" y="20" width="4" height="3" fill="#78350F" />
    </svg>
  );
}

// 💚 Heart Icon
export function HeartIcon({ size = 24, className, ...props }: IconProps) {
  const gradientId = useId();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#4ADE80" />
          <stop offset="100%" stopColor="#16A34A" />
        </linearGradient>
      </defs>
      <path
        d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
        fill={`url(#${gradientId})`}
      />
    </svg>
  );
}

// 👑 Crown Icon
export function CrownIcon({ size = 24, className, ...props }: IconProps) {
  const gradientId = useId();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FCD34D" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
      </defs>
      <path
        d="M12 3L14.5 8.5L21 9L16 14L17.5 21H6.5L8 14L3 9L9.5 8.5L12 3Z"
        fill={`url(#${gradientId})`}
      />
      {/* Gems */}
      <circle cx="12" cy="7" r="1.5" fill="#EF4444" />
      <circle cx="8" cy="14" r="1" fill="#3B82F6" />
      <circle cx="16" cy="14" r="1" fill="#3B82F6" />
    </svg>
  );
}

// ⭐ Star Icon
export function StarIcon({ size = 24, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <defs>
        <linearGradient id="star-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FCD34D" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
      </defs>
      <path
        d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"
        fill="url(#star-gradient)"
      />
    </svg>
  );
}

// 💨 Wind Icon
export function WindIcon({ size = 24, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <defs>
        <linearGradient id="wind-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#93C5FD" />
          <stop offset="100%" stopColor="#3B82F6" />
        </linearGradient>
      </defs>
      <path
        d="M9.59 4.59A2 2 0 1 1 11 8H2"
        stroke="url(#wind-gradient)"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M12.59 19.41A2 2 0 1 0 14 16H2"
        stroke="url(#wind-gradient)"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M17.73 7.73A2.5 2.5 0 1 1 19.5 12H2"
        stroke="url(#wind-gradient)"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

// 🔥 Flame/Fire Icon
export function FlameIcon({ size = 24, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <defs>
        <linearGradient id="flame-gradient" x1="0%" y1="100%" x2="0%" y2="0%">
          <stop offset="0%" stopColor="#EF4444" />
          <stop offset="50%" stopColor="#F97316" />
          <stop offset="100%" stopColor="#FCD34D" />
        </linearGradient>
      </defs>
      <path
        d="M12 2C12 2 8 6 8 11C8 14.5 9.5 17 12 19C14.5 17 16 14.5 16 11C16 6 12 2 12 2Z"
        fill="url(#flame-gradient)"
      />
      <path
        d="M12 6C12 6 10 8 10 11C10 13 11 14.5 12 15.5C13 14.5 14 13 14 11C14 8 12 6 12 6Z"
        fill="#FEF3C7"
      />
    </svg>
  );
}

// 🥇 Gold Medal
export function GoldMedalIcon({ size = 24, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <defs>
        <linearGradient id="gold-medal-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FCD34D" />
          <stop offset="50%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
      </defs>
      {/* Ribbon */}
      <path d="M8 2L12 8L16 2" fill="#EF4444" />
      {/* Medal */}
      <circle cx="12" cy="14" r="7" fill="url(#gold-medal-gradient)" stroke="#B45309" strokeWidth="1" />
      <text x="12" y="17" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#78350F">1</text>
    </svg>
  );
}

// 🥈 Silver Medal
export function SilverMedalIcon({ size = 24, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <defs>
        <linearGradient id="silver-medal-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E5E7EB" />
          <stop offset="50%" stopColor="#9CA3AF" />
          <stop offset="100%" stopColor="#6B7280" />
        </linearGradient>
      </defs>
      {/* Ribbon */}
      <path d="M8 2L12 8L16 2" fill="#3B82F6" />
      {/* Medal */}
      <circle cx="12" cy="14" r="7" fill="url(#silver-medal-gradient)" stroke="#6B7280" strokeWidth="1" />
      <text x="12" y="17" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#374151">2</text>
    </svg>
  );
}

// 🥉 Bronze Medal
export function BronzeMedalIcon({ size = 24, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <defs>
        <linearGradient id="bronze-medal-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FBBF24" />
          <stop offset="50%" stopColor="#B45309" />
          <stop offset="100%" stopColor="#78350F" />
        </linearGradient>
      </defs>
      {/* Ribbon */}
      <path d="M8 2L12 8L16 2" fill="#22C55E" />
      {/* Medal */}
      <circle cx="12" cy="14" r="7" fill="url(#bronze-medal-gradient)" stroke="#78350F" strokeWidth="1" />
      <text x="12" y="17" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#FEF3C7">3</text>
    </svg>
  );
}

// 📊 Chart/Stats Icon
export function ChartIcon({ size = 24, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <defs>
        <linearGradient id="chart-gradient" x1="0%" y1="100%" x2="0%" y2="0%">
          <stop offset="0%" stopColor="#22C55E" />
          <stop offset="100%" stopColor="#4ADE80" />
        </linearGradient>
      </defs>
      {/* Bars */}
      <rect x="4" y="14" width="4" height="8" rx="1" fill="url(#chart-gradient)" />
      <rect x="10" y="10" width="4" height="12" rx="1" fill="url(#chart-gradient)" />
      <rect x="16" y="6" width="4" height="16" rx="1" fill="url(#chart-gradient)" />
      {/* Trend line */}
      <path
        d="M4 14L10 10L16 6"
        stroke="#059669"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

// 🏆 NFT Certificate Icon
export function CertificateIcon({ size = 24, className, ...props }: IconProps) {
  const gradientId = useId();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FCD34D" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
      </defs>
      {/* Document */}
      <rect x="4" y="2" width="16" height="20" rx="2" fill="#FEF3C7" stroke="#D97706" strokeWidth="1" />
      {/* Seal */}
      <circle cx="12" cy="15" r="4" fill={`url(#${gradientId})`} />
      <circle cx="12" cy="15" r="2.5" fill="#FEF3C7" />
      {/* Lines */}
      <line x1="7" y1="6" x2="17" y2="6" stroke="#D97706" strokeWidth="1.5" />
      <line x1="7" y1="9" x2="14" y2="9" stroke="#D97706" strokeWidth="1" />
      {/* Ribbons */}
      <path d="M10 19L9 23L12 21L15 23L14 19" fill="#EF4444" />
    </svg>
  );
}

// ➡️ Arrow Right Icon
export function ArrowRightIcon({ size = 24, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <path
        d="M5 12h14M13 5l7 7-7 7"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

// ➕ Plus Icon - Add Tree
export function PlusIcon({ size = 24, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <defs>
        <linearGradient id="plus-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
      </defs>
      <circle cx="12" cy="12" r="10" fill="url(#plus-gradient)" opacity="0.15" />
      <path
        d="M12 8v8M8 12h8"
        stroke="url(#plus-gradient)"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

// 𝕏 X (Twitter) Logo
export function XIcon({ size = 24, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...defaultProps}
      {...props}
    >
      <path
        d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"
        fill="currentColor"
      />
    </svg>
  );
}

// Icons lookup is moved to a separate file to avoid fast refresh issues
// Use individual icon imports instead: import { SeedlingIcon, TreeIcon } from '@/components/ui/Icons'

export type IconName = 
  | 'seedling' | 'tree' | 'water' | 'help' | 'tutorial' | 'book' 
  | 'secure' | 'walletFox' | 'coin' | 'globe' | 'trophy' | 'lightning'
  | 'sparkle' | 'leaf' | 'diamond' | 'medal' | 'sun' | 'moon'
  | 'soundOn' | 'soundOff' | 'check' | 'user' | 'gift' | 'cart'
  | 'game' | 'co2' | 'warning' | 'clipboard' | 'lock' | 'lightbulb'
  | 'shop' | 'rainbow' | 'construction' | 'refresh' | 'hourglass'
  | 'close' | 'checkCircle' | 'errorCircle' | 'celebration' | 'search'
  | 'info' | 'exchange' | 'package' | 'home' | 'pineTree' | 'heart'
  | 'crown' | 'star' | 'wind' | 'flame' | 'goldMedal' | 'silverMedal'
  | 'bronzeMedal' | 'chart' | 'certificate' | 'arrowRight' | 'plus' | 'x';
