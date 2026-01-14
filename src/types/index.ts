/**
 * Type definitions for LumaRoots Game
 */

export interface PlantData {
  waterStreak: number;
  totalWaters: number;
  firstWaterDate?: number;
  totalLoginDays: number;
  currentLoginStreak: number;
  lastLoginDate?: string;
}

export interface DonationStatus {
  hasRequested: boolean;
  isProcessed: boolean;
  donationId: number;
}

export type WaterStatus = "ready" | "cooling" | "waiting";

export type TreePlantingStatus = 
  | "not_eligible"      // streak < 5
  | "eligible"          // streak >= 5, can donate
  | "pending"           // donated, waiting for backend
  | "completed"         // NFT minted
  | "error";            // Error occurred

export interface PlantStage {
  emoji: string;
  name: string;
  minStreak: number;
  color: string;
  size: string;
}

export type Theme = "light" | "dark";

// Mock Tree Nation Response
export interface TreeNationResponse {
  success: boolean;
  treeId: string;
  treeName: string;
  species: string;
  location: string;
  certificateUrl: string;
  plantedAt: string;
}

// Game Data Interface - simplified for MVP
export interface GameData {
  plantData: PlantData;
  user: {
    address: string;
  };
  weather: {
    type: string;
    emoji: string;
    waterBonus: number;
  };
}
