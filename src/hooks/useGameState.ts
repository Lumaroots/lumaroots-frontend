import { useState, useCallback } from "react";

// Types for the simplified game state
export interface PlantData {
  id: number;
  name: string;
  growth: number;
  level: number;
  waterCount: number;
  lastWatered: string | null;
  isUnlocked: boolean;
  treeType: string;
  rarity: string;
}

export interface TreeData {
  id: number;
  species: string;
  location: string;
  datePlanted: string;
  co2Offset: number;
  certificateId: string;
  imageUrl: string;
}

export interface GameState {
  plantData: PlantData[];
  treeData: TreeData[];
  selectedPlantId: number;
  points: number;
  treePlantingStatus: "idle" | "loading" | "success" | "error";
  isPlantingTree: boolean;
  waterPlant: (plantId: number) => void;
  selectPlant: (plantId: number) => void;
  requestTreePlanting: (amount: number) => Promise<void>;
  addTreeData: (treeInfo: Omit<TreeData, "id">) => void;
}

// Initial plant data for demo
const INITIAL_PLANTS: PlantData[] = [
  {
    id: 1,
    name: "Starter Sprout",
    growth: 0,
    level: 1,
    waterCount: 0,
    lastWatered: null,
    isUnlocked: true,
    treeType: "Oak",
    rarity: "Common"
  },
  {
    id: 2,
    name: "Forest Friend",
    growth: 0,
    level: 1,
    waterCount: 0,
    lastWatered: null,
    isUnlocked: false,
    treeType: "Pine",
    rarity: "Rare"
  },
  {
    id: 3,
    name: "Jungle Giant",
    growth: 0,
    level: 1,
    waterCount: 0,
    lastWatered: null,
    isUnlocked: false,
    treeType: "Mahogany",
    rarity: "Epic"
  }
];

// Demo tree data
const DEMO_TREES: TreeData[] = [
  {
    id: 1,
    species: "Red Oak",
    location: "Amazon Rainforest, Brazil",
    datePlanted: "2024-12-15",
    co2Offset: 22.5,
    certificateId: "TREE-001-2024",
    imageUrl: "/placeholder-tree.jpg"
  }
];

export function useGameState(): GameState {
  const [plantData, setPlantData] = useState<PlantData[]>(() => {
    const saved = localStorage.getItem("luma-roots-plants");
    return saved ? JSON.parse(saved) : INITIAL_PLANTS;
  });
  
  const [treeData, setTreeData] = useState<TreeData[]>(() => {
    const saved = localStorage.getItem("luma-roots-trees");
    return saved ? JSON.parse(saved) : DEMO_TREES;
  });
  
  const [selectedPlantId, setSelectedPlantId] = useState(1);
  const [points, setPoints] = useState(() => {
    const saved = localStorage.getItem("luma-roots-points");
    return saved ? parseInt(saved) : 0;
  });
  
  const [treePlantingStatus, setTreePlantingStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [isPlantingTree, setIsPlantingTree] = useState(false);

  const waterPlant = useCallback((plantId: number) => {
    setPlantData(prev => {
      const updated = prev.map(plant => {
        if (plant.id === plantId) {
          const newGrowth = Math.min(plant.growth + 20, 100);
          const newLevel = Math.floor(newGrowth / 25) + 1;
          const newWaterCount = plant.waterCount + 1;
          
          return {
            ...plant,
            growth: newGrowth,
            level: newLevel,
            waterCount: newWaterCount,
            lastWatered: new Date().toISOString()
          };
        }
        return plant;
      });
      
      localStorage.setItem("luma-roots-plants", JSON.stringify(updated));
      return updated;
    });
    
    setPoints(prev => {
      const newPoints = prev + 10;
      localStorage.setItem("luma-roots-points", newPoints.toString());
      return newPoints;
    });

    // Unlock next plant at certain milestones
    setPlantData(prev => {
      const currentPlant = prev.find(p => p.id === plantId);
      if (currentPlant?.waterCount === 4) { // Unlock at 5 waters
        const updated = prev.map(plant => 
          plant.id === plantId + 1 ? { ...plant, isUnlocked: true } : plant
        );
        localStorage.setItem("luma-roots-plants", JSON.stringify(updated));
        return updated;
      }
      return prev;
    });
  }, []);

  const selectPlant = useCallback((plantId: number) => {
    setSelectedPlantId(plantId);
  }, []);

  const addTreeData = useCallback((treeInfo: Omit<TreeData, "id">) => {
    setTreeData(prev => {
      const newTree = { ...treeInfo, id: prev.length + 1 };
      const updated = [...prev, newTree];
      localStorage.setItem("luma-roots-trees", JSON.stringify(updated));
      return updated;
    });
  }, []);

  const requestTreePlanting = useCallback(async (amount: number) => {
    setTreePlantingStatus("loading");
    setIsPlantingTree(true);
    
    try {
      // Simulate API call to Tree Nation
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Mock successful tree planting
      const newTree: Omit<TreeData, "id"> = {
        species: ["Red Oak", "Pine", "Birch", "Maple"][Math.floor(Math.random() * 4)],
        location: "Amazon Rainforest, Brazil",
        datePlanted: new Date().toISOString().split('T')[0],
        co2Offset: amount * 22.5,
        certificateId: `TREE-${String(Date.now()).slice(-6)}-2024`,
        imageUrl: "/placeholder-tree.jpg"
      };
      
      addTreeData(newTree);
      setTreePlantingStatus("success");
    } catch (error) {
      console.error("Tree planting failed:", error);
      setTreePlantingStatus("error");
    } finally {
      setIsPlantingTree(false);
    }
  }, [addTreeData]);

  return {
    plantData,
    treeData,
    selectedPlantId,
    points,
    treePlantingStatus,
    isPlantingTree,
    waterPlant,
    selectPlant,
    requestTreePlanting,
    addTreeData
  };
}