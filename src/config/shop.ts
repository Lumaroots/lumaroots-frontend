/**
 * Premium Shop Configuration
 * Micro-transactions using MNT (Mantle token)
 * 
 * SECURITY NOTE:
 * - Frontend prices are for DISPLAY ONLY
 * - The smart contract MUST validate msg.value >= itemPrice
 * - Backend API should be used to fetch authoritative prices
 * - Never trust frontend-set prices for actual transactions
 */

export type ShopItemType = 'virtual_tree' | 'cosmetic' | 'booster' | 'decoration';
export type ItemRarity = 'common' | 'rare' | 'epic' | 'legendary';

export interface ShopItem {
  id: number;
  type: ShopItemType;
  name: string;
  description: string;
  price: string; // In MNT - FOR DISPLAY ONLY
  priceWei: string; // In Wei - FOR DISPLAY ONLY (contract validates actual amount)
  image?: string;
  rarity: ItemRarity;
  maxPerDay: number; // Daily purchase limit
  available: boolean;
}

/**
 * Default Shop Items (Fallback if API unavailable)
 * IMPORTANT: These are display values only.
 * The smart contract enforces the actual minimum payment.
 */
export const SHOP_ITEMS: ShopItem[] = [
  {
    id: 1,
    type: 'virtual_tree',
    name: 'Mantle Tree',
    description: 'Plant a virtual Mantle Tree in your digital garden. Show your support for the ecosystem!',
    price: '1',
    priceWei: '1000000000000000000', // 1 MNT in wei
    rarity: 'common',
    maxPerDay: 5,
    available: true,
  },
  // Future items - disabled for now
  {
    id: 2,
    type: 'virtual_tree',
    name: 'Golden Mantle Tree',
    description: 'A rare golden variant of the Mantle Tree. Limited availability!',
    price: '0.005',
    priceWei: '5000000000000000',
    rarity: 'rare',
    maxPerDay: 2,
    available: false, // Coming soon
  },
  {
    id: 3,
    type: 'booster',
    name: '2x Water Points',
    description: 'Double your watering points for the next 24 hours',
    price: '0.002',
    priceWei: '2000000000000000',
    rarity: 'common',
    maxPerDay: 3,
    available: false, // Coming soon
  },
  {
    id: 4,
    type: 'booster',
    name: 'Streak Shield',
    description: 'Protect your streak if you miss watering for one day',
    price: '0.003',
    priceWei: '3000000000000000',
    rarity: 'rare',
    maxPerDay: 1,
    available: false, // Coming soon
  },
];

/**
 * Get available shop items
 */
export function getAvailableItems(): ShopItem[] {
  return SHOP_ITEMS.filter(item => item.available);
}

/**
 * Get shop item by ID
 */
export function getShopItem(id: number): ShopItem | undefined {
  return SHOP_ITEMS.find(item => item.id === id);
}

/**
 * Premium Shop settings
 */
export const PREMIUM_SHOP_CONFIG = {
  // Whether premium shop is enabled
  enabled: true,
  
  // Daily purchase limit reset time (UTC)
  resetHourUTC: 0,
  
  // Minimum MNT balance required to show shop
  minBalanceToShow: '1',
  
  // Backend API endpoint for fetching shop items (optional)
  // When implemented, this should be used instead of SHOP_ITEMS constant
  apiEndpoint: '/api/shop/items',
  
  // Whether to fetch prices from backend API
  // Set to true when backend is ready
  usePriceFromApi: true,
};

/**
 * Get rarity color class
 */
export function getRarityColor(rarity: ItemRarity): string {
  switch (rarity) {
    case 'common':
      return 'text-gray-500 dark:text-gray-400';
    case 'rare':
      return 'text-blue-500 dark:text-blue-400';
    case 'epic':
      return 'text-purple-500 dark:text-purple-400';
    case 'legendary':
      return 'text-amber-500 dark:text-amber-400';
    default:
      return 'text-gray-500';
  }
}

/**
 * Get rarity background class
 */
export function getRarityBgColor(rarity: ItemRarity): string {
  switch (rarity) {
    case 'common':
      return 'bg-gray-100 dark:bg-gray-800';
    case 'rare':
      return 'bg-blue-50 dark:bg-blue-900/30';
    case 'epic':
      return 'bg-purple-50 dark:bg-purple-900/30';
    case 'legendary':
      return 'bg-amber-50 dark:bg-amber-900/30';
    default:
      return 'bg-gray-100';
  }
}

/**
 * Fetch shop items from backend API
 * Falls back to SHOP_ITEMS constant if API fails or is disabled
 */
export async function fetchShopItems(): Promise<ShopItem[]> {
  if (!PREMIUM_SHOP_CONFIG.usePriceFromApi) {
    return getAvailableItems();
  }
  
  try {
    const response = await fetch(PREMIUM_SHOP_CONFIG.apiEndpoint);
    if (!response.ok) {
      throw new Error('Failed to fetch shop items');
    }
    const data = await response.json();
    return data.items || getAvailableItems();
  } catch {
    // Fallback to default items if API fails
    return getAvailableItems();
  }
}
