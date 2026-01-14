/**
 * Bottom Navigation Configuration
 */

export interface TabItem {
  id: string;
  label: string;
  icon: string;
  path: string;
  badge?: number; // For notifications
  accent?: boolean; // For special highlighting
  disabled?: boolean;
}

export const NAVIGATION_TABS: TabItem[] = [
  {
    id: "garden",
    label: "Garden",
    icon: "🏡",
    path: "/",
    accent: true,
  },
  {
    id: "forest3d",
    label: "3D Forest",
    icon: "🌲",
    path: "/forest",
    accent: true,
  },
  {
    id: "donate",
    label: "Plant Real Trees",
    icon: "🌱",
    path: "/donate",
  },
  {
    id: "certificates",
    label: "NFTs",
    icon: "🏆",
    path: "/certificates",
  },
  {
    id: "leaderboard",
    label: "Rank",
    icon: "👑",
    path: "/leaderboard",
  },
  {
    id: "impact",
    label: "Impact",
    icon: "🌍",
    path: "/impact",
  },
];

/**
 * Get tab by ID
 */
export function getTabById(id: string): TabItem | undefined {
  return NAVIGATION_TABS.find(tab => tab.id === id);
}

/**
 * Get tab by path
 */
export function getTabByPath(path: string): TabItem | undefined {
  return NAVIGATION_TABS.find(tab => tab.path === path);
}