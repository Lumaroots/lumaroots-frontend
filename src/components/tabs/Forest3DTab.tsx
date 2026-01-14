import { Suspense, lazy, useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { useNFTCertificates } from '../../hooks/useNFTCertificates';
import { useUserForest } from '../../hooks/useUserForest';
import { usePrivy, useWallets } from '@privy-io/react-auth';
import { Tooltip } from '@/components/ui';
import { shareForestScreenshot, captureCanvasScreenshot } from '../../services/share.service';
import { TreeIcon, PineTreeIcon, GameIcon, SparkleIcon, DiamondIcon, WaterDropIcon, LeafIcon, SeedlingIcon } from '@/components/ui/Icons';

// Lazy load 3D component for better performance
const ForestScene3D = lazy(() => 
  import('../forest').then(module => ({ default: module.ForestScene3D }))
);

// Tree interface
interface Tree {
  id: string;
  speciesName: string;
  isMantleTree: boolean;
  growthStage: number;
  plantedAt: string;
  lastWateredAt: string;
  waterCount: number;
  realTreeLocation?: string;
  nftTokenId?: number;
}

// Generate mock tree data for demo
const generateMockTrees = (count: number): Tree[] => {
  const speciesNames = [
    'Oak Tree', 'Pine Tree', 'Birch Tree', 'Maple Tree', 
    'Willow Tree', 'Cedar Tree', 'Cherry Blossom', 'Redwood',
    'Palm Tree', 'Eucalyptus', 'Bamboo', 'Baobab'
  ];
  
  const trees: Tree[] = [];
  
  // Use seeded random for consistency
  const seededRandom = (seed: number) => {
    const x = Math.sin(seed) * 10000;
    return x - Math.floor(x);
  };
  
  for (let i = 0; i < count; i++) {
    const rand1 = seededRandom(i * 13);
    const rand2 = seededRandom(i * 17);
    const rand3 = seededRandom(i * 23);
    const rand4 = seededRandom(i * 29);
    
    const isMantleTree = rand1 < 0.15; // 15% chance of Mantle Tree
    const growthStage = Math.floor(rand2 * 5);
    const speciesName = isMantleTree 
      ? 'Mantle Tree' 
      : speciesNames[Math.floor(rand3 * speciesNames.length)];
    
    trees.push({
      id: `mock-tree-${i}`,
      speciesName,
      isMantleTree,
      growthStage,
      plantedAt: new Date(Date.now() - rand4 * 30 * 24 * 60 * 60 * 1000).toISOString(),
      lastWateredAt: new Date(Date.now() - rand1 * 7 * 24 * 60 * 60 * 1000).toISOString(),
      waterCount: Math.floor(rand2 * 50),
      nftTokenId: isMantleTree ? undefined : Math.floor(rand4 * 10000),
    });
  }
  
  return trees;
};

export function Forest3DTab() {
  const { authenticated } = usePrivy();
  const { wallets } = useWallets();
  const { forest, isLoading: isForestLoading } = useUserForest();
  const { certificates, isLoading: isNFTLoading } = useNFTCertificates();
  
  // Demo mode states
  const [demoMode, setDemoMode] = useState(false);
  const [mockTreeCount, setMockTreeCount] = useState(100);
  const [showSettings, setShowSettings] = useState(false);
  const [selectedTree, setSelectedTree] = useState<Tree | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  
  // Ref for canvas capture
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  
  const isLoading = isForestLoading || isNFTLoading;
  
  // ESC key to exit fullscreen
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFullscreen]);
  
  // Toggle fullscreen
  const toggleFullscreen = useCallback(() => {
    setIsFullscreen(prev => !prev);
    setShowSettings(false); // Close settings when toggling fullscreen
  }, []);
  
  // Generate mock trees for demo
  const mockTrees = useMemo(() => generateMockTrees(mockTreeCount), [mockTreeCount]);
  
  // Convert user data to trees format
  const userTrees: Tree[] = useMemo(() => {
    const trees: Tree[] = [];
    
    // Add virtual trees from forest (Mantle Trees)
    if (forest?.virtualTrees && forest.virtualTrees > 0) {
      for (let i = 0; i < forest.virtualTrees; i++) {
        trees.push({
          id: `mantle-tree-${i}`,
          speciesName: 'Mantle Tree',
          isMantleTree: true,
          growthStage: Math.min(4, Math.floor(i / 2)),
          plantedAt: new Date().toISOString(),
          lastWateredAt: new Date().toISOString(),
          waterCount: 0,
        });
      }
    }
    
    // Add real trees from NFT certificates
    if (certificates && certificates.length > 0) {
      certificates.forEach((cert, idx) => {
        trees.push({
          id: `real-tree-${cert.tokenId || idx}`,
          speciesName: cert.metadata?.name || 'Real Tree',
          isMantleTree: false,
          growthStage: 4, // Real trees are mature
          plantedAt: cert.metadata?.properties?.planted_at || new Date().toISOString(),
          lastWateredAt: new Date().toISOString(),
          waterCount: 50,
          realTreeLocation: cert.metadata?.external_url,
          nftTokenId: Number(cert.tokenId),
        });
      });
    }
    
    return trees;
  }, [forest, certificates]);
  
  // Choose which trees to display
  const displayTrees = demoMode ? mockTrees : userTrees;
  
  // Share forest screenshot
  const handleShareForest = useCallback(async () => {
    if (!wallets[0]?.address) return;
    
    setIsSharing(true);
    try {
      // Try to capture the Three.js canvas
      const canvas = canvasRef.current || document.querySelector('canvas');
      const screenshotBase64 = canvas ? captureCanvasScreenshot(canvas as HTMLCanvasElement) : undefined;
      
      await shareForestScreenshot({
        walletAddress: wallets[0].address,
        treeCount: displayTrees.length,
        screenshotBase64,
      });
    } finally {
      setIsSharing(false);
    }
  }, [wallets, displayTrees.length]);
  
  // Handle tree click
  const handleTreeClick = (tree: Tree) => {
    setSelectedTree(tree);
  };

  // Tree count presets
  const treeCountPresets = [50, 100, 250, 500, 1000];

  // Fullscreen container class
  const containerClass = isFullscreen 
    ? "fixed inset-0 z-50 bg-black" 
    : "flex flex-col h-full bg-linear-to-b from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20";

  return (
    <div className={containerClass}>
      {/* Header - collapsible in fullscreen */}
      <div data-tutorial="forest3d-controls" className={`px-4 py-3 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-b border-green-200 dark:border-green-800 transition-all ${isFullscreen ? 'absolute top-0 left-0 right-0 z-10' : ''}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-linear-to-br from-green-500 to-emerald-600 rounded-xl shadow-lg">
              <PineTreeIcon size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                3D Forest
                {demoMode && (
                  <span className="text-xs bg-amber-500 text-white px-2 py-0.5 rounded-full animate-pulse">
                    DEMO
                  </span>
                )}
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {demoMode 
                  ? `Viewing ${mockTreeCount} demo trees`
                  : `${displayTrees.length} trees in your forest`
                }
              </p>
            </div>
          </div>
          
          {/* Control Buttons */}
          <div className="flex items-center gap-2">
            {/* Share Button */}
            <Tooltip content="Share on X" position="bottom">
              <button
                onClick={handleShareForest}
                disabled={isSharing}
                className="p-2 rounded-lg transition-colors bg-gray-900 dark:bg-gray-700 text-white hover:bg-gray-800 dark:hover:bg-gray-600 disabled:opacity-50"
                aria-label="Share Forest"
              >
                {isSharing ? <span className="animate-pulse">...</span> : (
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                )}
              </button>
            </Tooltip>
            
            {/* Fullscreen Toggle */}
            <Tooltip content={isFullscreen ? 'Exit Fullscreen (ESC)' : 'Enter Fullscreen Mode'} position="bottom">
              <button
                onClick={toggleFullscreen}
                className={`p-2 rounded-lg transition-colors ${
                  isFullscreen 
                    ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400' 
                    : 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                }`}
                aria-label={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Mode'}
              >
                {isFullscreen ? '✕' : '⛶'}
              </button>
            </Tooltip>
            
            {/* Settings Toggle */}
            <Tooltip content={showSettings ? 'Hide Settings' : 'Show Settings'} position="bottom">
              <button
                onClick={() => setShowSettings(!showSettings)}
                className={`p-2 rounded-lg transition-colors ${
                  showSettings 
                    ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300' 
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'
                }`}
                aria-label="Settings"
              >
                ⚙️
              </button>
            </Tooltip>
          </div>
        </div>
        
        {/* Settings Panel */}
        {showSettings && (
          <div className="mt-4 p-4 bg-white dark:bg-gray-800 rounded-xl border border-green-200 dark:border-green-700 space-y-4">
            {/* Demo Mode Toggle */}
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <div className="text-sm font-medium flex items-center gap-2">
                  <SparkleIcon size={16} /> Demo Mode
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  See how your forest looks with many trees
                </p>
              </div>
              <button
                onClick={() => setDemoMode(!demoMode)}
                className={`relative w-12 h-6 rounded-full transition-colors ${
                  demoMode ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'
                }`}
              >
                <span 
                  className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
                    demoMode ? 'left-7' : 'left-1'
                  }`}
                />
              </button>
            </div>
            
            {/* Tree Count Selector (only in demo mode) */}
            {demoMode && (
              <div className="space-y-2 pt-2 border-t border-gray-200 dark:border-gray-700">
                <div className="text-sm font-medium">Tree Count: {mockTreeCount}</div>
                <div className="flex gap-2 flex-wrap">
                  {treeCountPresets.map(count => (
                    <button
                      key={count}
                      onClick={() => setMockTreeCount(count)}
                      className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                        mockTreeCount === count
                          ? 'bg-green-500 text-white'
                          : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-green-100 dark:hover:bg-green-900/30'
                      }`}
                    >
                      {count}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-gray-400 flex items-center justify-center gap-1">
                  {mockTreeCount < 100 
                    ? <><LeafIcon size={14} /> Sparse</> 
                    : mockTreeCount < 500 
                      ? <><PineTreeIcon size={14} /> Dense</> 
                      : <><TreeIcon size={14} /> Lush Forest!</>}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
      
      {/* 3D Forest View */}
      <div className={`flex-1 relative ${isFullscreen ? 'pt-16' : ''}`}>
        {isLoading && !demoMode ? (
          <div className="absolute inset-0 flex items-center justify-center bg-linear-to-b from-green-100 to-emerald-100 dark:from-green-950/50 dark:to-emerald-950/50">
            <div className="text-center space-y-4">
              <div className="w-12 h-12 border-4 border-green-500 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-green-700 dark:text-green-300 font-medium">Loading your forest...</p>
            </div>
          </div>
        ) : !authenticated && !demoMode ? (
          <div className="absolute inset-0 flex items-center justify-center bg-linear-to-b from-green-100 to-emerald-100 dark:from-green-950/50 dark:to-emerald-950/50">
            <div className="text-center space-y-4 max-w-sm px-4">
              <div className="p-4 bg-white/80 dark:bg-gray-800/80 rounded-2xl shadow-xl">
                <div className="mb-4 flex justify-center"><PineTreeIcon size={56} /></div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                  Connect to See Your Forest
                </h2>
                <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">
                  Login to view your personal 3D forest, or enable Demo Mode to explore!
                </p>
                <button
                  onClick={() => setDemoMode(true)}
                  className="w-full py-2.5 px-4 bg-linear-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  <GameIcon size={18} /> Try Demo Mode
                </button>
              </div>
            </div>
          </div>
        ) : (
          <Suspense
            fallback={
              <div className="absolute inset-0 flex items-center justify-center bg-linear-to-b from-green-100 to-emerald-100 dark:from-green-950/50 dark:to-emerald-950/50">
                <div className="text-center space-y-4">
                  <div className="w-12 h-12 border-4 border-green-500 border-t-transparent rounded-full animate-spin mx-auto" />
                  <p className="text-green-700 dark:text-green-300 font-medium">
                    Loading 3D Forest...
                  </p>
                </div>
              </div>
            }
          >
            <div data-tutorial="forest3d-canvas" className="h-full">
              <ForestScene3D 
                trees={displayTrees}
                onTreeClick={handleTreeClick}
              />
            </div>
            
            {/* Empty Forest Overlay - Show when no trees but authenticated */}
            {displayTrees.length === 0 && !demoMode && authenticated && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="text-center space-y-4 max-w-sm px-4 pointer-events-auto">
                  <div className="p-6 bg-white/90 dark:bg-gray-800/90 rounded-2xl shadow-xl backdrop-blur-sm">
                    <div className="mb-4 flex justify-center"><SeedlingIcon size={64} /></div>
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                      Your Forest is Empty
                    </h2>
                    <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">
                      Start planting trees by donating or claiming your free starter tree!
                    </p>
                    <button
                      onClick={() => setDemoMode(true)}
                      className="w-full py-2.5 px-4 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-medium rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center justify-center gap-2"
                    >
                      <GameIcon size={18} /> Preview Demo Forest
                    </button>
                  </div>
                </div>
              </div>
            )}
          </Suspense>
        )}
        
        {/* Demo Mode Overlay Badge */}
        {demoMode && displayTrees.length > 0 && (
          <div className={`absolute ${isFullscreen ? 'top-20' : 'top-4'} left-4 right-4 flex justify-between items-start pointer-events-none`}>
            <div className="bg-amber-500/90 text-white px-4 py-2 rounded-xl shadow-lg backdrop-blur-sm pointer-events-auto">
              <div className="flex items-center gap-2">
                <SparkleIcon size={18} />
                <span className="font-semibold">Demo Mode</span>
              </div>
              <p className="text-xs mt-1 opacity-90">
                Viewing {mockTreeCount} simulated trees
              </p>
            </div>
            
            <button
              onClick={() => setDemoMode(false)}
              className="px-3 py-1.5 bg-white/90 dark:bg-gray-800/90 text-gray-700 dark:text-gray-300 rounded-lg shadow-lg text-sm font-medium pointer-events-auto hover:bg-white dark:hover:bg-gray-800 transition-colors"
            >
              Exit Demo
            </button>
          </div>
        )}
        
        {/* Stats Overlay */}
        {displayTrees.length > 0 && (
          <div className={`absolute ${isFullscreen ? 'bottom-8' : 'bottom-20'} left-4 bg-black/60 text-white px-4 py-3 rounded-xl backdrop-blur-md border border-white/20`}>
            <div className="text-xs space-y-1">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-green-500"></span>
                <span>Real Trees: {displayTrees.filter(t => !t.isMantleTree).length}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-purple-500"></span>
                <span>Mantle Trees: {displayTrees.filter(t => t.isMantleTree).length}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-amber-500"></span>
                <span>Total: {displayTrees.length}</span>
              </div>
            </div>
          </div>
        )}
      </div>
      
      {/* Tree Detail Modal */}
      {selectedTree && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={() => setSelectedTree(null)}
        >
          <div 
            className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-sm w-full shadow-2xl"
            onClick={e => e.stopPropagation()}
          >
            <div className="text-center">
              <div className="text-5xl mb-4 flex justify-center">
                {selectedTree.isMantleTree ? <DiamondIcon size={56} /> : <TreeIcon size={56} />}
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                {selectedTree.speciesName}
              </h3>
              
              <div className="space-y-2 text-sm text-left mt-4">
                <div className="flex justify-between py-2 border-b border-gray-200 dark:border-gray-700">
                  <span className="text-gray-500">Type</span>
                  <span className={`font-medium ${selectedTree.isMantleTree ? 'text-purple-600' : 'text-green-600'}`}>
                    {selectedTree.isMantleTree ? 'Mantle Tree' : 'Real Tree'}
                  </span>
                </div>
                <div className="flex justify-between py-2 border-b border-gray-200 dark:border-gray-700">
                  <span className="text-gray-500">Growth Stage</span>
                  <span className="font-medium">
                    {['Seedling', 'Sprout', 'Sapling', 'Young', 'Mature'][selectedTree.growthStage]}
                  </span>
                </div>
                <div className="flex justify-between py-2 border-b border-gray-200 dark:border-gray-700">
                  <span className="text-gray-500">Water Count</span>
                  <span className="font-medium flex items-center gap-1">{selectedTree.waterCount} <WaterDropIcon size={14} /></span>
                </div>
                {selectedTree.nftTokenId && (
                  <div className="flex justify-between py-2 border-b border-gray-200 dark:border-gray-700">
                    <span className="text-gray-500">NFT Token ID</span>
                    <span className="font-medium">#{selectedTree.nftTokenId}</span>
                  </div>
                )}
              </div>
              
              <button
                className="w-full mt-6 py-2.5 px-4 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-lg transition-colors"
                onClick={() => setSelectedTree(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
