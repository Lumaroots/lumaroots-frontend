/**
 * Share Service
 * Handles image generation and social sharing
 */

const API_BASE = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8200';

export interface ShareResponse {
  success: boolean;
  imageUrl: string;
  shareUrl: string;
  twitterShareUrl: string;
}

/**
 * Generate and share certificate
 */
export async function shareCertificate(params: {
  treeName: string;
  location?: string;
  co2Offset?: string;
  plantedDate?: string;
  treeImageUrl?: string;
  tokenId: string;
}): Promise<void> {
  try {
    const response = await fetch(`${API_BASE}/api/share/certificate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    
    const data: ShareResponse = await response.json();
    
    if (data.success && data.twitterShareUrl) {
      // Open Twitter share dialog
      window.open(data.twitterShareUrl, '_blank', 'width=550,height=420');
    }
  } catch (error) {
    console.error('Error sharing certificate:', error);
    // Fallback to simple text share
    fallbackShare({
      text: `🌳 I just planted a ${params.treeName} with LumaRoots!\n\n📍 Location: ${params.location || 'Earth'}\n\nJoin me in fighting climate change! 🌍💚`,
      hashtags: ['LumaRoots', 'TreePlanted', 'ClimateAction'],
    });
  }
}

/**
 * Generate and share garden stats
 */
export async function shareGardenStats(params: {
  walletAddress: string;
  totalTrees: number;
  virtualTrees: number;
  realTrees: number;
  totalPoints: number;
  streak: number;
  level: number;
  co2Offset: number;
}): Promise<void> {
  try {
    const response = await fetch(`${API_BASE}/api/share/garden`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    
    const data: ShareResponse = await response.json();
    
    if (data.success && data.twitterShareUrl) {
      window.open(data.twitterShareUrl, '_blank', 'width=550,height=420');
    }
  } catch (error) {
    console.error('Error sharing garden stats:', error);
    // Fallback
    fallbackShare({
      text: `🏡 My LumaRoots Garden Stats:\n\n🌳 ${params.totalTrees} Trees Planted\n🌿 ${params.totalPoints.toLocaleString()} ROOTS\n🔥 ${params.streak} Day Streak\n\nGrow your forest at lumaroots.xyz! 🌱`,
      hashtags: ['LumaRoots', 'GreenGaming', 'ClimateAction'],
    });
  }
}

/**
 * Generate and share 3D forest screenshot
 */
export async function shareForestScreenshot(params: {
  walletAddress: string;
  treeCount: number;
  screenshotBase64?: string;
}): Promise<void> {
  try {
    const response = await fetch(`${API_BASE}/api/share/forest`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    
    const data: ShareResponse = await response.json();
    
    if (data.success && data.twitterShareUrl) {
      window.open(data.twitterShareUrl, '_blank', 'width=550,height=420');
    }
  } catch (error) {
    console.error('Error sharing forest:', error);
    // Fallback
    fallbackShare({
      text: `🌲 Check out my 3D Forest in LumaRoots!\n\n🌳 ${params.treeCount} trees growing strong\n\nExplore your own forest at lumaroots.xyz 🌍✨`,
      hashtags: ['LumaRoots', '3DForest', 'VirtualForest'],
    });
  }
}

/**
 * Generate and share impact stats
 */
export async function shareImpactStats(params: {
  walletAddress: string;
  treesPlanted: number;
  co2Offset: number;
  totalWaters: number;
  achievementCount: number;
  level: number;
}): Promise<void> {
  try {
    const response = await fetch(`${API_BASE}/api/share/impact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    
    const data: ShareResponse = await response.json();
    
    if (data.success && data.twitterShareUrl) {
      window.open(data.twitterShareUrl, '_blank', 'width=550,height=420');
    }
  } catch (error) {
    console.error('Error sharing impact:', error);
    // Fallback
    fallbackShare({
      text: `🌍 My LumaRoots Impact:\n\n🌳 ${params.treesPlanted} real trees planted\n💨 ${params.co2Offset} kg CO₂ offset\n🏆 ${params.achievementCount} achievements\n\nJoin me in fighting climate change! 🌱`,
      hashtags: ['LumaRoots', 'ClimateAction', 'TreePlanting'],
    });
  }
}

/**
 * Generate and share leaderboard rank
 */
export async function shareRank(params: {
  walletAddress: string;
  rank: number;
  points: number;
  treesPlanted: number;
  co2Offset: number;
  streak: number;
  totalPlayers: number;
}): Promise<void> {
  try {
    const response = await fetch(`${API_BASE}/api/share/rank`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    
    const data: ShareResponse = await response.json();
    
    if (data.success && data.twitterShareUrl) {
      window.open(data.twitterShareUrl, '_blank', 'width=550,height=420');
    }
  } catch (error) {
    console.error('Error sharing rank:', error);
    // Fallback
    const rankText = params.rank <= 3 
      ? `${params.rank === 1 ? '🥇' : params.rank === 2 ? '🥈' : '🥉'} I'm #${params.rank}` 
      : `🏆 I'm ranked #${params.rank}`;
    fallbackShare({
      text: `${rankText} on LumaRoots Leaderboard!\n\n🌿 ${params.points.toLocaleString()} ROOTS\n🌳 ${params.treesPlanted} trees planted\n🔥 ${params.streak} day streak\n\nCan you beat me? 💪🌱`,
      hashtags: ['LumaRoots', 'Leaderboard', 'ClimateAction'],
    });
  }
}

/**
 * Capture canvas screenshot as base64
 */
export function captureCanvasScreenshot(canvas: HTMLCanvasElement): string {
  return canvas.toDataURL('image/png');
}

/**
 * Fallback share using Twitter Web Intent
 */
function fallbackShare(params: {
  text: string;
  hashtags?: string[];
  url?: string;
}): void {
  const { text, hashtags = [], url = 'https://lumaroots.xyz' } = params;
  
  const twitterUrl = new URL('https://twitter.com/intent/tweet');
  twitterUrl.searchParams.set('text', text);
  twitterUrl.searchParams.set('url', url);
  if (hashtags.length > 0) {
    twitterUrl.searchParams.set('hashtags', hashtags.join(','));
  }
  
  window.open(twitterUrl.toString(), '_blank', 'width=550,height=420');
}
