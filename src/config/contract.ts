import type { Address } from "viem";

// Contract Addresses (Mantle Sepolia)
// UPGRADEABLE PROXY (UUPS Pattern) - v1.2.0 (with Premium Virtual Tree support)
export const LUMAROOTS_ADDRESS: Address = "0x738AEce732a90688a85B45FB700f8197E75a4995"; // Proxy Address (NEW)
export const LUMAROOTS_IMPLEMENTATION: Address = "0x738AEce732a90688a85B45FB700f8197E75a4995"; // Implementation (same as proxy for transparent)
export const MOCK_PRICE_FEED_ADDRESS: Address = "0xF3581457CeC63912E510E9601e59b9224f2277d4"; // NEW

// Legacy export for backward compatibility
export const CONTRACT_ADDRESS = LUMAROOTS_ADDRESS;

// Check if contract is deployed
export const IS_CONTRACT_DEPLOYED = LUMAROOTS_ADDRESS !== "0x0000000000000000000000000000000000000000";
export const DEMO_MODE = !IS_CONTRACT_DEPLOYED;

// LumaRoots Contract ABI
export const LUMAROOTS_ABI = [
  // Purchase Functions - speciesId, projectId, quantity; MNT amount is msg.value
  {
    type: "function",
    name: "purchaseTree",
    inputs: [
      { name: "speciesId", type: "uint256" },
      { name: "projectId", type: "uint256" },
      { name: "quantity", type: "uint256" },
    ],
    outputs: [],
    stateMutability: "payable",
  },
  // Watering Game Functions
  {
    type: "function",
    name: "waterPlant",
    inputs: [],
    outputs: [],
    stateMutability: "nonpayable",
  },
  // View Functions - User Plant
  {
    type: "function",
    name: "getUserPlant",
    inputs: [{ name: "user", type: "address" }],
    outputs: [
      { name: "lastWaterTime", type: "uint256" },
      { name: "waterStreak", type: "uint256" },
      { name: "totalWaterCount", type: "uint256" },
    ],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "canWaterNow",
    inputs: [{ name: "user", type: "address" }],
    outputs: [
      { name: "canWater", type: "bool" },
      { name: "timeRemaining", type: "uint256" },
    ],
    stateMutability: "view",
  },
  // View Functions - Purchases
  {
    type: "function",
    name: "getPurchase",
    inputs: [{ name: "purchaseId", type: "uint256" }],
    outputs: [
      { name: "buyer", type: "address" },
      { name: "speciesId", type: "uint256" },
      { name: "projectId", type: "uint256" },
      { name: "amountPaid", type: "uint256" },
      { name: "timestamp", type: "uint256" },
      { name: "processed", type: "bool" },
      { name: "nftMinted", type: "bool" },
    ],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "getUserPurchases",
    inputs: [{ name: "user", type: "address" }],
    outputs: [{ name: "", type: "uint256[]" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "getUserPurchaseCount",
    inputs: [{ name: "user", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
  },
  // View Functions - Stats
  {
    type: "function",
    name: "totalSupply",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "totalPurchases",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "minPurchaseAmount",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "cooldownTime",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
  },
  // NFT Functions
  {
    type: "function",
    name: "tokenURI",
    inputs: [{ name: "tokenId", type: "uint256" }],
    outputs: [{ name: "", type: "string" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "balanceOf",
    inputs: [{ name: "owner", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "ownerOf",
    inputs: [{ name: "tokenId", type: "uint256" }],
    outputs: [{ name: "", type: "address" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "tokenIdToPurchaseId",
    inputs: [{ name: "tokenId", type: "uint256" }],
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
  },
  // Events
  {
    type: "event",
    name: "TreePurchased",
    inputs: [
      { name: "purchaseId", type: "uint256", indexed: true },
      { name: "buyer", type: "address", indexed: true },
      { name: "speciesId", type: "uint256", indexed: false },
      { name: "projectId", type: "uint256", indexed: false },
      { name: "amountPaid", type: "uint256", indexed: false },
      { name: "timestamp", type: "uint256", indexed: false },
    ],
  },
  {
    type: "event",
    name: "CertificateMinted",
    inputs: [
      { name: "tokenId", type: "uint256", indexed: true },
      { name: "owner", type: "address", indexed: true },
      { name: "purchaseId", type: "uint256", indexed: true },
      { name: "treeNationId", type: "string", indexed: false },
    ],
  },
  {
    type: "event",
    name: "PlantWatered",
    inputs: [
      { name: "user", type: "address", indexed: true },
      { name: "newStreak", type: "uint256", indexed: false },
      { name: "totalWaterCount", type: "uint256", indexed: false },
      { name: "pointsEarned", type: "uint256", indexed: false },
      { name: "totalPoints", type: "uint256", indexed: false },
      { name: "timestamp", type: "uint256", indexed: false },
    ],
  },
  // Upgradeable functions
  {
    type: "function",
    name: "VERSION",
    inputs: [],
    outputs: [{ name: "", type: "string" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "getImplementation",
    inputs: [],
    outputs: [{ name: "", type: "address" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "upgradeToAndCall",
    inputs: [
      { name: "newImplementation", type: "address" },
      { name: "data", type: "bytes" },
    ],
    outputs: [],
    stateMutability: "payable",
  },
  // ============ Virtual Trees Functions ============
  {
    type: "function",
    name: "claimFreeTree",
    inputs: [],
    outputs: [],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "redeemPointsForTree",
    inputs: [{ name: "numberOfTrees", type: "uint256" }],
    outputs: [],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "hasClaimedFreeTree",
    inputs: [{ name: "user", type: "address" }],
    outputs: [{ name: "", type: "bool" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "virtualTreeCount",
    inputs: [{ name: "user", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
  },
  // ============ Points System Functions ============
  {
    type: "function",
    name: "userPoints",
    inputs: [{ name: "user", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "getUserForest",
    inputs: [{ name: "user", type: "address" }],
    outputs: [
      { name: "virtualTrees", type: "uint256" },
      { name: "realTrees", type: "uint256" },
      { name: "totalTrees", type: "uint256" },
      { name: "points", type: "uint256" },
      { name: "hasFreeTree", type: "bool" },
    ],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "getTotalTreeCount",
    inputs: [{ name: "user", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "calculateWaterPoints",
    inputs: [{ name: "user", type: "address" }],
    outputs: [
      { name: "basePoints", type: "uint256" },
      { name: "streakBonus", type: "uint256" },
      { name: "totalPoints", type: "uint256" },
    ],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "getPointsSettings",
    inputs: [],
    outputs: [
      { name: "_pointsPerWater", type: "uint256" },
      { name: "_streakBonusPoints", type: "uint256" },
      { name: "_maxStreakBonus", type: "uint256" },
      { name: "_pointsPerVirtualTree", type: "uint256" },
    ],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "pointsPerWater",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "pointsPerVirtualTree",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
  },
  // ============ Premium Virtual Tree Functions ============
  {
    type: "function",
    name: "purchasePremiumVirtualTree",
    inputs: [{ name: "quantity", type: "uint256" }],
    outputs: [],
    stateMutability: "payable",
  },
  {
    type: "function",
    name: "getUserPremiumTrees",
    inputs: [{ name: "user", type: "address" }],
    outputs: [{ name: "count", type: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "premiumTreePrice",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "getPremiumTreeStats",
    inputs: [],
    outputs: [
      { name: "total", type: "uint256" },
      { name: "price", type: "uint256" },
    ],
    stateMutability: "view",
  },
  // ============ Virtual Tree Events ============
  {
    type: "event",
    name: "FreeTreeClaimed",
    inputs: [
      { name: "user", type: "address", indexed: true },
      { name: "timestamp", type: "uint256", indexed: false },
    ],
  },
  {
    type: "event",
    name: "PremiumVirtualTreePurchased",
    inputs: [
      { name: "user", type: "address", indexed: true },
      { name: "quantity", type: "uint256", indexed: false },
      { name: "amountPaid", type: "uint256", indexed: false },
      { name: "newPremiumTotal", type: "uint256", indexed: false },
      { name: "timestamp", type: "uint256", indexed: false },
    ],
  },
  {
    type: "event",
    name: "VirtualTreeRedeemed",
    inputs: [
      { name: "user", type: "address", indexed: true },
      { name: "pointsSpent", type: "uint256", indexed: false },
      { name: "newTreeCount", type: "uint256", indexed: false },
      { name: "timestamp", type: "uint256", indexed: false },
    ],
  },
  // ============ Pausable Functions (v1.1.0) ============
  {
    type: "function",
    name: "paused",
    inputs: [],
    outputs: [{ name: "", type: "bool" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "pause",
    inputs: [],
    outputs: [],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "unpause",
    inputs: [],
    outputs: [],
    stateMutability: "nonpayable",
  },
  {
    type: "event",
    name: "ContractPaused",
    inputs: [
      { name: "by", type: "address", indexed: true },
      { name: "timestamp", type: "uint256", indexed: false },
    ],
  },
  {
    type: "event",
    name: "ContractUnpaused",
    inputs: [
      { name: "by", type: "address", indexed: true },
      { name: "timestamp", type: "uint256", indexed: false },
    ],
  },
] as const;

// MockPriceFeed Contract ABI (USD/MNT)
export const MOCK_PRICE_FEED_ABI = [
  {
    type: "function",
    name: "latestAnswer",
    inputs: [],
    outputs: [{ name: "", type: "int256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "decimals",
    inputs: [],
    outputs: [{ name: "", type: "uint8" }],
    stateMutability: "pure",
  },
  {
    type: "function",
    name: "getRequiredMnt",
    inputs: [{ name: "priceInUsdCents", type: "uint256" }],
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "usdToMnt",
    inputs: [{ name: "usdAmount", type: "uint256" }],
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
  },
] as const;

// EUR to USD conversion rate (Tree-Nation prices are in EUR)
// 1 EUR ≈ 1.16 USD (or 1 USD ≈ 0.86 EUR)
export const EUR_TO_USD_RATE = 1.16;

// Legacy export
export const CONTRACT_ABI = LUMAROOTS_ABI;

// Demo mode cooldown (seconds)
export const DEMO_COOLDOWN_SECONDS = 5;

// Default minimum purchase amount in MNT (Premium Tree price)
export const DEFAULT_MIN_PURCHASE = "1";
