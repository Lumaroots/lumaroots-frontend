/**
 * Social Share Utilities
 * Simple sharing using Web Intents (no API keys needed!)
 */

// App information
const APP_URL = "https://lumaroots.xyz"; // Update with your actual domain
const APP_NAME = "LumaRoots";
const APP_HASHTAGS = ["LumaRoots", "Web3ForGood", "Reforestation", "ClimateAction", "NFT"];

/**
 * Share to Twitter/X using Web Intent
 * No API key required - opens Twitter's share dialog
 */
export function shareToTwitter(params: {
  text: string;
  url?: string;
  hashtags?: string[];
}): void {
  const { text, url = APP_URL, hashtags = APP_HASHTAGS } = params;

  const twitterUrl = new URL("https://twitter.com/intent/tweet");
  twitterUrl.searchParams.set("text", text);
  twitterUrl.searchParams.set("url", url);
  twitterUrl.searchParams.set("hashtags", hashtags.join(","));

  window.open(twitterUrl.toString(), "_blank", "width=550,height=420");
}

/**
 * Share certificate to Twitter
 */
export function shareCertificateToTwitter(params: {
  treeId?: string;
  speciesName?: string;
  location?: string;
  certificateUrl?: string;
}): void {
  const { treeId, speciesName = "tree", location, certificateUrl } = params;

  let text = `🌳 I just planted a ${speciesName} with ${APP_NAME}!`;
  
  if (location) {
    text += ` 📍 Location: ${location}`;
  }
  
  text += "\n\nJoin me in fighting climate change, one tree at a time! 🌍💚";

  if (treeId) {
    text += `\n\nTree ID: ${treeId}`;
  }

  shareToTwitter({
    text,
    url: certificateUrl || APP_URL,
    hashtags: ["LumaRoots", "TreePlanted", "ClimateAction", "Web3ForGood"],
  });
}

/**
 * Share achievement to Twitter
 */
export function shareAchievementToTwitter(params: {
  achievementName: string;
  achievementIcon: string;
  description?: string;
}): void {
  const { achievementName, achievementIcon, description } = params;

  let text = `${achievementIcon} Achievement Unlocked: "${achievementName}"!`;
  
  if (description) {
    text += `\n\n${description}`;
  }
  
  text += `\n\nEarn achievements by planting real trees with ${APP_NAME}! 🌳`;

  shareToTwitter({
    text,
    hashtags: ["LumaRoots", "Achievement", "TreePlanting", "Web3Gaming"],
  });
}

/**
 * Share impact stats to Twitter
 */
export function shareImpactToTwitter(params: {
  treesPlanted: number;
  co2Offset: number;
}): void {
  const { treesPlanted, co2Offset } = params;

  const text = `🌍 My ${APP_NAME} Impact:\n\n` +
    `🌳 ${treesPlanted} real trees planted\n` +
    `💨 ${co2Offset.toLocaleString()} kg CO₂ offset\n\n` +
    `Join me in fighting climate change with Web3! 💚`;

  shareToTwitter({
    text,
    hashtags: ["LumaRoots", "ClimateImpact", "Reforestation", "Web3ForGood"],
  });
}

/**
 * Share leaderboard position to Twitter
 */
export function shareLeaderboardToTwitter(params: {
  rank: number;
  metric: string;
  value: number | string;
}): void {
  const { rank, metric, value } = params;

  const medals: Record<number, string> = {
    1: "🥇",
    2: "🥈",
    3: "🥉",
  };

  const medal = medals[rank] || `#${rank}`;

  const text = `${medal} I'm ranked #${rank} on ${APP_NAME} Leaderboard!\n\n` +
    `📊 ${metric}: ${value}\n\n` +
    `Can you beat my score? Plant trees to climb the ranks! 🌳`;

  shareToTwitter({
    text,
    hashtags: ["LumaRoots", "Leaderboard", "TreePlanting", "Competition"],
  });
}

/**
 * Share generic message
 */
export function shareGenericToTwitter(message: string): void {
  shareToTwitter({
    text: message,
  });
}

/**
 * Share to other platforms (copy link with message)
 */
export function copyShareLink(params: {
  text: string;
  url?: string;
}): Promise<boolean> {
  const { text, url = APP_URL } = params;
  const shareText = `${text}\n\n${url}`;

  return navigator.clipboard
    .writeText(shareText)
    .then(() => true)
    .catch(() => false);
}

/**
 * Check if Web Share API is available (for mobile native share)
 */
export function canUseNativeShare(): boolean {
  return typeof navigator !== "undefined" && !!navigator.share;
}

/**
 * Use native share on mobile devices
 */
export async function nativeShare(params: {
  title: string;
  text: string;
  url?: string;
}): Promise<boolean> {
  if (!canUseNativeShare()) return false;

  try {
    await navigator.share({
      title: params.title,
      text: params.text,
      url: params.url || APP_URL,
    });
    return true;
  } catch {
    // User cancelled or error
    return false;
  }
}
