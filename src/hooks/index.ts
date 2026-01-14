// Contract hooks
export { usePurchaseTree } from "./usePurchaseTree";
export { usePurchaseTree as usePurchaseTreeUnified } from "./usePurchaseTreeUnified";
export { useUserPurchases } from "./useUserPurchases";
export { useContractStats } from "./useContractStats";
export { useAddMantleNetwork } from "./useAddMantleNetwork";
export { useNFTCertificates } from "./useNFTCertificates";
export { useWaterPlant } from "./useWaterPlant";
export { useLeaderboard } from "./useLeaderboard";
export { useUserForest } from "./useUserForest";
export { useClaimFreeTree } from "./useClaimFreeTree";
export { useRedeemPoints } from "./useRedeemPoints";
export { useAchievements } from "./useAchievements";
export { useGlobalStats } from "./useGlobalStats";
export { useUserCarbonStats, formatCO2, getCarbonOffsetDescription } from "./useUserCarbonStats";
export { useFaucet } from "./useFaucet";

// Types
export type { Purchase, UseUserPurchasesResult } from "./useUserPurchases";
export type { ContractStats, UseContractStatsResult } from "./useContractStats";
export type { NFTCertificate, NFTMetadata, UseNFTCertificatesResult } from "./useNFTCertificates";
export type { UsePurchaseTreeResult } from "./usePurchaseTreeUnified";
export type { UserPlantData, WaterStatus, UseWaterPlantResult } from "./useWaterPlant";
export type { LeaderboardEntry, LeaderboardMetric } from "./useLeaderboard";
export type { UserForest, PointsSettings, WaterPointsPreview, UseUserForestResult } from "./useUserForest";
export type { UseClaimFreeTreeResult } from "./useClaimFreeTree";
export type { UseRedeemPointsResult } from "./useRedeemPoints";
export type { UserAchievement, UseAchievementsResult } from "./useAchievements";
export type { UseGlobalStatsResult } from "./useGlobalStats";
export type { UserCarbonStats, CarbonOffsets, UseUserCarbonStatsResult } from "./useUserCarbonStats";

// Premium Shop
export { usePremiumShop } from "./usePremiumShop";
export type { UsePremiumShopResult } from "./usePremiumShop";

// Existing hooks (re-export if they exist)
export * from "./useNavigation";
export * from "./useTheme";
export * from "./useWeather";
export * from "./useGameState";
export * from "./useWalletSignature";
export * from "./useAudio";
