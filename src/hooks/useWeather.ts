import { useState, useEffect, useCallback, useRef } from "react";
import { 
  getInitialWeatherState, 
  updateWeatherState, 
  getRemainingWeatherTime,
  type WeatherState 
} from "@/config/weather";

// LocalStorage key for weather data
const WEATHER_STORAGE_KEY = "mantleroots_weather";

interface WeatherHookReturn {
  weatherState: WeatherState;
  timeUntilChange: number;
  updateWeather: () => void;
  resetWeather: () => void;
}

function loadWeatherState(): WeatherState {
  if (typeof window === "undefined") {
    return getInitialWeatherState();
  }
  
  try {
    const saved = localStorage.getItem(WEATHER_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      // Validate that the saved data is still valid
      if (parsed.currentWeather && parsed.startTime) {
        return parsed;
      }
    }
  } catch (error) {
    console.error("Failed to load weather data:", error);
  }
  
  return getInitialWeatherState();
}

function saveWeatherState(state: WeatherState) {
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(WEATHER_STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.error("Failed to save weather data:", error);
    }
  }
}

export function useWeather(isDemo: boolean = false): WeatherHookReturn {
  const [weatherState, setWeatherState] = useState<WeatherState>(loadWeatherState);
  const [timeUntilChange, setTimeUntilChange] = useState(0);
  const stateRef = useRef(weatherState);
  
  // Keep ref in sync
  useEffect(() => {
    stateRef.current = weatherState;
  }, [weatherState]);
  
  // Save to localStorage when state changes
  useEffect(() => {
    saveWeatherState(weatherState);
  }, [weatherState]);
  
  // Update time until change
  useEffect(() => {
    const timer = setInterval(() => {
      const remaining = getRemainingWeatherTime(stateRef.current);
      setTimeUntilChange(remaining);
    }, 1000);
    
    return () => clearInterval(timer);
  }, []);
  
  // Automatic weather updates
  useEffect(() => {
    const checkWeatherUpdate = () => {
      const currentState = stateRef.current;
      const updatedState = updateWeatherState(currentState, isDemo);
      
      if (updatedState !== currentState) {
        setWeatherState(updatedState);
      }
    };
    
    // Check every 30 seconds for weather changes
    const interval = setInterval(checkWeatherUpdate, 30000);
    
    // Check immediately on mount
    checkWeatherUpdate();
    
    return () => clearInterval(interval);
  }, [isDemo]);
  
  // Manual weather update
  const updateWeather = useCallback(() => {
    const currentState = stateRef.current;
    const updatedState = updateWeatherState(currentState, isDemo);
    setWeatherState(updatedState);
  }, [isDemo]);
  
  // Reset weather (for demo/testing)
  const resetWeather = useCallback(() => {
    setWeatherState(getInitialWeatherState());
  }, []);
  
  return {
    weatherState,
    timeUntilChange,
    updateWeather,
    resetWeather,
  };
}