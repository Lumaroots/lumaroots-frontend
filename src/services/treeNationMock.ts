import type { TreeNationResponse } from "@/types";

/**
 * Mock Tree Nation API Service
 * In production, this would be a real backend that calls Tree Nation API
 */

const TREE_SPECIES = [
  "Mangrove (Rhizophora)",
  "Acacia Senegal",
  "Moringa Oleifera",
  "Leucaena Leucocephala",
  "Casuarina Equisetifolia",
];

const LOCATIONS = [
  "Madagascar",
  "Kenya",
  "Tanzania",
  "Nepal",
  "Haiti",
  "Colombia",
];

const TREE_NAMES = [
  "Hope Tree",
  "Guardian Oak",
  "Climate Champion",
  "Green Warrior",
  "Earth Keeper",
];

/**
 * Simulate Tree Nation API call
 * In production: Backend receives webhook/listens to event → calls Tree Nation → returns result
 */
export async function mockPlantTree(
  _userAddress: string,
  _donationAmount: string, 
  _donationId: number
): Promise<TreeNationResponse> {
  // Simulate API delay (2-4 seconds)
  await new Promise((resolve) => setTimeout(resolve, 2000 + Math.random() * 2000));

  // Generate mock data
  const treeId = `TN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  const species = TREE_SPECIES[Math.floor(Math.random() * TREE_SPECIES.length)];
  const location = LOCATIONS[Math.floor(Math.random() * LOCATIONS.length)];
  const treeName = TREE_NAMES[Math.floor(Math.random() * TREE_NAMES.length)];

  return {
    success: true,
    treeId,
    treeName,
    species,
    location,
    certificateUrl: `https://tree-nation.com/certificate/${treeId}`,
    plantedAt: new Date().toISOString(),
  };
}

/**
 * Generate NFT metadata for the tree certificate
 */
export function generateNFTMetadata(treeData: TreeNationResponse, donationAmount: string) {
  return {
    name: `LumaRoots Tree Certificate #${treeData.treeId}`,
    description: `This NFT certifies that a real ${treeData.species} tree named "${treeData.treeName}" was planted in ${treeData.location} through LumaRoots.`,
    image: "ipfs://QmYourTreeImageCID", // Would be actual tree image
    external_url: treeData.certificateUrl,
    attributes: [
      { trait_type: "Tree Species", value: treeData.species },
      { trait_type: "Tree Name", value: treeData.treeName },
      { trait_type: "Location", value: treeData.location },
      { trait_type: "Planted Date", value: treeData.plantedAt },
      { trait_type: "Amount Paid", value: donationAmount },
      { trait_type: "Tree Nation ID", value: treeData.treeId },
    ],
  };
}
