import { NAVIGATION_TABS } from "@/config/navigation";
import { 
  TreeIcon, 
  HomeIcon, 
  PineTreeIcon, 
  SeedlingIcon, 
  CertificateIcon, 
  CrownIcon, 
  GlobeIcon 
} from "@/components/ui/Icons";

// Navigation icon mapper for sidebar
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

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

// Extended descriptions for sidebar (desktop has more space)
const sidebarDescriptions: Record<string, string> = {
  garden: 'Water your trees daily',
  donate: 'Grow real forests worldwide',
  certificates: 'Your NFT tree certificates',
  leaderboard: 'See top tree planters',
  impact: 'View your environmental impact',
};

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

export function Sidebar({ activeTab, onTabChange }: SidebarProps) {
  return (
    <aside className="hidden md:flex md:flex-col md:w-64 lg:w-72 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-r border-gray-200 dark:border-gray-700 min-h-screen sticky top-0">
      {/* Logo/Brand */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-3">
          <TreeIcon size={32} className="drop-shadow-sm" />
          <div>
            <h2 className="font-bold text-lg text-gray-900 dark:text-white">
              LumaRoots
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Plant & Grow Together
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav data-tutorial="main-navigation" className="flex-1 p-4 space-y-2">
        {NAVIGATION_TABS.map((item) => (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            data-tutorial={getTutorialId(item.id)}
            className={`w-full flex items-start gap-4 p-4 rounded-xl transition-all duration-200 ${
              activeTab === item.id
                ? 'bg-green-100 dark:bg-green-900/30 shadow-sm'
                : 'hover:bg-gray-100 dark:hover:bg-gray-700/50'
            }`}
          >
            <div className="shrink-0"><NavIcon tabId={item.id} size={24} /></div>
            <div className="flex-1 text-left">
              <div
                className={`font-semibold ${
                  activeTab === item.id
                    ? 'text-green-700 dark:text-green-400'
                    : 'text-gray-700 dark:text-gray-300'
                }`}
              >
                {item.label}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                {sidebarDescriptions[item.id] || ''}
              </div>
            </div>
            {activeTab === item.id && (
              <div className="w-1 h-full bg-green-600 rounded-full" />
            )}
          </button>
        ))}
      </nav>

      {/* Footer Info */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
        <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <GlobeIcon size={20} />
            <span className="font-semibold text-sm text-gray-900 dark:text-white">
              Your Impact
            </span>
          </div>
          <div className="text-xs text-gray-600 dark:text-gray-400">
            Every tree planted helps combat climate change and supports reforestation efforts worldwide.
          </div>
        </div>
      </div>
    </aside>
  );
}
