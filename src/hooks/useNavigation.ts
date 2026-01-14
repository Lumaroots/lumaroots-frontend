import { useState, useEffect, useCallback } from "react";
import { NAVIGATION_TABS } from "@/config/navigation";

// Valid tab IDs
const VALID_TABS = NAVIGATION_TABS.map(tab => tab.id);

// Get initial tab from URL hash or default
function getInitialTab(): string {
  const hash = window.location.hash.slice(1); // Remove #
  if (hash && VALID_TABS.includes(hash)) {
    return hash;
  }
  return "garden";
}

// Hook for managing navigation state with URL hash sync
export function useNavigation(initialTab?: string) {
  const [activeTab, setActiveTabState] = useState(initialTab || getInitialTab());
  const [badges, setBadges] = useState<Record<string, number>>({});
  const [accents, setAccents] = useState<Record<string, boolean>>({});

  // Sync URL hash with active tab
  const setActiveTab = useCallback((tabId: string) => {
    if (VALID_TABS.includes(tabId)) {
      setActiveTabState(tabId);
      // Update URL hash without triggering page reload
      window.history.pushState(null, '', `#${tabId}`);
    }
  }, []);

  // Listen for browser back/forward navigation
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.slice(1);
      if (hash && VALID_TABS.includes(hash)) {
        setActiveTabState(hash);
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    window.addEventListener('popstate', handleHashChange);
    
    // Set initial hash if not present
    if (!window.location.hash) {
      window.history.replaceState(null, '', `#${activeTab}`);
    }

    return () => {
      window.removeEventListener('hashchange', handleHashChange);
      window.removeEventListener('popstate', handleHashChange);
    };
  }, [activeTab]);

  // Update tab badge
  const updateBadge = (tabId: string, count: number) => {
    setBadges(prev => ({
      ...prev,
      [tabId]: count
    }));
  };

  // Clear tab badge
  const clearBadge = (tabId: string) => {
    setBadges(prev => {
      const newBadges = { ...prev };
      delete newBadges[tabId];
      return newBadges;
    });
  };

  // Set tab accent (special highlighting)
  const setAccent = (tabId: string, accent: boolean) => {
    setAccents(prev => ({
      ...prev,
      [tabId]: accent
    }));
  };

  // Get enhanced tabs with badges and accents
  const getEnhancedTabs = () => {
    return NAVIGATION_TABS.map(tab => ({
      ...tab,
      badge: badges[tab.id],
      accent: accents[tab.id]
    }));
  };

  return {
    activeTab,
    setActiveTab,
    badges,
    updateBadge,
    clearBadge,
    setAccent,
    getEnhancedTabs
  };
}