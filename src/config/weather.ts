/**
 * Weather System Configuration
 * Phase 1: Quick Engagement - Random Weather Events
 */

export interface WeatherCondition {
  id: string;
  name: string;
  emoji: string;
  description: string;
  probability: number; // 0-1, likelihood of occurrence
  bonusMultiplier: number; // Growth bonus multiplier
  duration: number; // Duration in seconds (for display)
  bgGradient: string; // CSS background gradient
  textColor: string; // Text color class
  effectColor: string; // Effect animation color
  rarity: WeatherRarity;
}

export type WeatherRarity = "common" | "uncommon" | "rare" | "legendary";

export interface WeatherState {
  currentWeather: WeatherCondition;
  startTime: number; // When current weather started
  nextWeatherChange: number; // When weather will change next
  weatherHistory: string[]; // IDs of experienced weather types
}

/**
 * All available weather conditions
 */
export const WEATHER_CONDITIONS: WeatherCondition[] = [
  // === COMMON WEATHER (70% chance) ===
  {
    id: "sunny",
    name: "Sunny",
    emoji: "☀️",
    description: "Perfect day for growing",
    probability: 0.4,
    bonusMultiplier: 1.0,
    duration: 300, // 5 minutes
    bgGradient: "from-yellow-200 to-orange-200",
    textColor: "text-orange-800 dark:text-orange-200",
    effectColor: "text-yellow-400",
    rarity: "common",
  },
  {
    id: "partly_cloudy",
    name: "Partly Cloudy",
    emoji: "⛅",
    description: "Nice and mild weather",
    probability: 0.3,
    bonusMultiplier: 1.0,
    duration: 240,
    bgGradient: "from-blue-100 to-gray-200",
    textColor: "text-gray-700 dark:text-gray-300",
    effectColor: "text-gray-400",
    rarity: "common",
  },

  // === UNCOMMON WEATHER (25% chance) ===
  {
    id: "rainy",
    name: "Rainy",
    emoji: "🌧️",
    description: "Extra hydration for plants!",
    probability: 0.15,
    bonusMultiplier: 1.5,
    duration: 180,
    bgGradient: "from-blue-300 to-indigo-400",
    textColor: "text-blue-800 dark:text-blue-200",
    effectColor: "text-blue-500",
    rarity: "uncommon",
  },
  {
    id: "windy",
    name: "Windy",
    emoji: "💨",
    description: "Fresh air circulation",
    probability: 0.1,
    bonusMultiplier: 1.2,
    duration: 200,
    bgGradient: "from-gray-200 to-slate-300",
    textColor: "text-slate-700 dark:text-slate-300",
    effectColor: "text-slate-400",
    rarity: "uncommon",
  },

  // === RARE WEATHER (4% chance) ===
  {
    id: "storm",
    name: "Thunderstorm",
    emoji: "⛈️",
    description: "Challenging but strengthening",
    probability: 0.02,
    bonusMultiplier: 0.7,
    duration: 120,
    bgGradient: "from-gray-600 to-purple-800",
    textColor: "text-purple-100 dark:text-purple-200",
    effectColor: "text-purple-400",
    rarity: "rare",
  },
  {
    id: "mist",
    name: "Misty",
    emoji: "🌫️",
    description: "Mysterious and humid",
    probability: 0.02,
    bonusMultiplier: 1.3,
    duration: 180,
    bgGradient: "from-gray-300 to-blue-200",
    textColor: "text-gray-600 dark:text-gray-400",
    effectColor: "text-gray-500",
    rarity: "rare",
  },

  // === LEGENDARY WEATHER (1% chance) ===
  {
    id: "rainbow",
    name: "Rainbow",
    emoji: "🌈",
    description: "RARE! Magical growth boost!",
    probability: 0.005,
    bonusMultiplier: 2.0,
    duration: 90,
    bgGradient: "from-pink-200 via-purple-200 to-indigo-200",
    textColor: "text-purple-800 dark:text-purple-200",
    effectColor: "text-rainbow",
    rarity: "legendary",
  },
  {
    id: "snow",
    name: "Snowy",
    emoji: "❄️",
    description: "RARE! Peaceful winter wonder",
    probability: 0.005,
    bonusMultiplier: 1.8,
    duration: 150,
    bgGradient: "from-blue-50 to-indigo-100",
    textColor: "text-indigo-800 dark:text-indigo-200", 
    effectColor: "text-blue-300",
    rarity: "legendary",
  },
];

/**
 * Weather rarity colors for UI
 */
export const WEATHER_RARITY_CONFIG = {
  common: {
    borderColor: "border-gray-300 dark:border-gray-600",
    glowColor: "shadow-gray-500/20",
  },
  uncommon: {
    borderColor: "border-green-400 dark:border-green-500",
    glowColor: "shadow-green-500/30",
  },
  rare: {
    borderColor: "border-purple-400 dark:border-purple-500", 
    glowColor: "shadow-purple-500/40",
  },
  legendary: {
    borderColor: "border-yellow-400 dark:border-yellow-500",
    glowColor: "shadow-yellow-500/50",
  },
} as const;

/**
 * Get random weather based on probability weights
 */
export function generateRandomWeather(): WeatherCondition {
  const rand = Math.random();
  let cumulativeProbability = 0;
  
  for (const weather of WEATHER_CONDITIONS) {
    cumulativeProbability += weather.probability;
    if (rand <= cumulativeProbability) {
      return weather;
    }
  }
  
  // Fallback to sunny if something goes wrong
  return WEATHER_CONDITIONS[0];
}

/**
 * Get weather by ID
 */
export function getWeatherById(id: string): WeatherCondition | undefined {
  return WEATHER_CONDITIONS.find(weather => weather.id === id);
}

/**
 * Check if all weather types have been experienced (for achievement)
 */
export function hasExperiencedAllWeathers(weatherHistory: string[]): boolean {
  const uniqueWeathers = new Set(weatherHistory);
  return uniqueWeathers.size >= WEATHER_CONDITIONS.length;
}

/**
 * Get weather conditions by rarity
 */
export function getWeatherByRarity(rarity: WeatherRarity): WeatherCondition[] {
  return WEATHER_CONDITIONS.filter(weather => weather.rarity === rarity);
}

/**
 * Calculate weather change interval (in seconds)
 * More frequent changes in demo mode for testing
 */
export function getWeatherChangeInterval(isDemo: boolean = false): number {
  if (isDemo) {
    return 60; // 1 minute for demo
  }
  return 1800; // 30 minutes for production
}

/**
 * Default weather state
 */
export function getInitialWeatherState(): WeatherState {
  const initialWeather = WEATHER_CONDITIONS[0]; // Sunny
  const now = Date.now();
  
  return {
    currentWeather: initialWeather,
    startTime: now,
    nextWeatherChange: now + (getWeatherChangeInterval() * 1000),
    weatherHistory: [initialWeather.id],
  };
}

/**
 * Update weather state (called periodically)
 */
export function updateWeatherState(currentState: WeatherState, isDemo: boolean = false): WeatherState {
  const now = Date.now();
  
  // Check if it's time to change weather
  if (now >= currentState.nextWeatherChange) {
    const newWeather = generateRandomWeather();
    const changeInterval = getWeatherChangeInterval(isDemo);
    
    return {
      currentWeather: newWeather,
      startTime: now,
      nextWeatherChange: now + (changeInterval * 1000),
      weatherHistory: [...new Set([...currentState.weatherHistory, newWeather.id])],
    };
  }
  
  return currentState;
}

/**
 * Get remaining time for current weather (in seconds)
 */
export function getRemainingWeatherTime(weatherState: WeatherState): number {
  const now = Date.now();
  return Math.max(0, Math.floor((weatherState.nextWeatherChange - now) / 1000));
}