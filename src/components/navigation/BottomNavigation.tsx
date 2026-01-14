import { useState } from "react";
import { cn } from "@/lib/utils";
import { NAVIGATION_TABS, type TabItem } from "@/config/navigation";
import { 
  HomeIcon, 
  PineTreeIcon, 
  SeedlingIcon, 
  CertificateIcon, 
  CrownIcon, 
  GlobeIcon 
} from "@/components/ui/Icons";

// Navigation icon mapper
function NavIcon({ tabId, size = 24 }: { tabId: string; size?: number }) {
  switch (tabId) {
    case 'garden':
      return <HomeIcon size={size} />;
    case 'forest3d':
      return <PineTreeIcon size={size} />;
    case 'donate':
      return <SeedlingIcon size={size} />;
    case 'certificates':
      return <CertificateIcon size={size} />;
    case 'leaderboard':
      return <CrownIcon size={size} />;
    case 'impact':
      return <GlobeIcon size={size} />;
    default:
      return <HomeIcon size={size} />;
  }
}

interface BottomNavigationProps {
  activeTab: string;
  onTabChange: (tabId: string) => void;
  className?: string;
}

export function BottomNavigation({ activeTab, onTabChange, className }: BottomNavigationProps) {
  return (
    <nav 
      data-tutorial="main-navigation"
      className={cn(
        "md:hidden", // Hidden on desktop (≥768px)
        "fixed bottom-0 left-0 right-0 z-50",
        "bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg border-t border-gray-200 dark:border-gray-700",
        "safe-area-pb", // For devices with home indicator
        className
      )}
    >
      <div className="flex items-center justify-around px-2 py-2 max-w-md mx-auto">
        {NAVIGATION_TABS.map((tab) => (
          <BottomNavTab
            key={tab.id}
            tab={tab}
            isActive={activeTab === tab.id}
            onClick={() => onTabChange(tab.id)}
          />
        ))}
      </div>
    </nav>
  );
}

interface BottomNavTabProps {
  tab: TabItem;
  isActive: boolean;
  onClick: () => void;
}

function BottomNavTab({ tab, isActive, onClick }: BottomNavTabProps) {
  const [isPressed, setIsPressed] = useState(false);

  // Map tab id to tutorial attribute
  const getTutorialId = (tabId: string) => {
    const map: Record<string, string> = {
      'garden': 'tab-garden',
      'forest3d': 'tab-forest3d',
      'donate': 'tab-donate',
      'certificates': 'tab-certificates',
      'leaderboard': 'tab-leaderboard',
      'impact': 'tab-impact',
    };
    return map[tabId] || `tab-${tabId}`;
  };

  return (
    <button
      onClick={onClick}
      onTouchStart={() => setIsPressed(true)}
      onTouchEnd={() => setIsPressed(false)}
      onMouseDown={() => setIsPressed(true)}
      onMouseUp={() => setIsPressed(false)}
      onMouseLeave={() => setIsPressed(false)}
      disabled={tab.disabled}
      data-tutorial={getTutorialId(tab.id)}
      className={cn(
        "relative flex flex-col items-center justify-center",
        "px-2 py-2 rounded-xl transition-all duration-200",
        "min-w-0 flex-1 max-w-20", // Responsive width
        // Active state
        isActive && [
          "bg-green-100 dark:bg-green-900/30",
          "text-green-600 dark:text-green-400",
          "scale-105"
        ],
        // Inactive state
        !isActive && [
          "text-gray-600 dark:text-gray-400",
          "hover:bg-gray-100 dark:hover:bg-gray-800/50",
          "hover:text-gray-800 dark:hover:text-gray-200"
        ],
        // Disabled state
        tab.disabled && [
          "opacity-50 cursor-not-allowed"
        ],
        // Pressed state
        isPressed && !tab.disabled && "scale-95",
        // Accent state (for special highlighting)
        tab.accent && !isActive && [
          "bg-blue-50 dark:bg-blue-900/20",
          "text-blue-600 dark:text-blue-400"
        ]
      )}
      aria-label={tab.label}
      role="tab"
      aria-selected={isActive}
    >
      {/* Badge notification */}
      {tab.badge && tab.badge > 0 && (
        <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold animate-pulse">
          {tab.badge > 99 ? "99+" : tab.badge}
        </div>
      )}

      {/* Icon */}
      <div className={cn(
        "text-2xl mb-1 transition-transform duration-200",
        isActive && "animate-bounce-subtle"
      )}>
        <NavIcon tabId={tab.id} size={24} />
      </div>

      {/* Label */}
      <span className={cn(
        "text-xs font-medium leading-tight text-center",
        "max-w-full truncate"
      )}>
        {tab.label}
      </span>

      {/* Active indicator */}
      {isActive && (
        <div className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-8 h-1 bg-green-500 rounded-full" />
      )}

      {/* Accent indicator */}
      {tab.accent && !isActive && (
        <div className="absolute top-1 right-1 w-2 h-2 bg-blue-500 rounded-full animate-ping" />
      )}
    </button>
  );
}

// Navigation container that provides bottom padding for fixed nav
interface NavigationContainerProps {
  children: React.ReactNode;
  className?: string;
}

export function NavigationContainer({ children, className }: NavigationContainerProps) {
  return (
    <div className={cn(
      "min-h-screen pb-20", // pb-20 = 80px for bottom nav space
      "bg-linear-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800",
      className
    )}>
      {children}
    </div>
  );
}