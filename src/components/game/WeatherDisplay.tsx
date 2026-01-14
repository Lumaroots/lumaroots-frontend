import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/Card";
import { WEATHER_RARITY_CONFIG, getRemainingWeatherTime, type WeatherState } from "@/config/weather";
import { WindIcon } from "@/components/ui/Icons";

interface WeatherDisplayProps {
  weatherState: WeatherState;
  className?: string;
}

export function WeatherDisplay({ weatherState, className }: WeatherDisplayProps) {
  const [timeRemaining, setTimeRemaining] = useState(getRemainingWeatherTime(weatherState));
  const weather = weatherState.currentWeather;
  const rarityConfig = WEATHER_RARITY_CONFIG[weather.rarity];
  
  // Generate positions only when weather changes
  const [effectPositions] = useState(() => {
    const positions = [];
    for (let i = 0; i < 15; i++) {
      positions.push({
        left: Math.floor(Math.random() * 100),
        top: Math.floor(Math.random() * 100),
        height: 10 + Math.floor(Math.random() * 20),
        delay: Math.random() * 2,
      });
    }
    return positions;
  });
  
  // Update countdown timer
  useEffect(() => {
    const timer = setInterval(() => {
      const remaining = getRemainingWeatherTime(weatherState);
      setTimeRemaining(remaining);
    }, 1000);
    
    return () => clearInterval(timer);
  }, [weatherState]);
  
  // Format time as MM:SS
  const formatTime = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };
  
  return (
    <Card
      variant="glass"
      className={cn(
        "border-2 transition-all duration-500",
        rarityConfig.borderColor,
        `shadow-lg ${rarityConfig.glowColor}`,
        className
      )}
    >
      <div className={cn(
        "p-4 rounded-lg transition-all duration-700 relative overflow-hidden",
        `bg-linear-to-br ${weather.bgGradient}`
      )}>
        {/* Weather Icon & Name */}
        <div className="flex items-center justify-between mb-2 relative z-10">
          <div className="flex items-center gap-2">
            <span className="text-3xl animate-bounce" style={{ animationDuration: "3s" }}>
              {weather.emoji}
            </span>
            <div>
              <h3 className={cn("font-bold text-lg", weather.textColor)}>
                {weather.name}
              </h3>
              <p className={cn("text-sm opacity-80", weather.textColor)}>
                {weather.description}
              </p>
            </div>
          </div>
          
          {/* Rarity Badge */}
          <div className={cn(
            "px-2 py-1 rounded-full text-xs font-bold uppercase tracking-wide",
            "bg-black/10 dark:bg-white/10",
            weather.textColor
          )}>
            {weather.rarity}
          </div>
        </div>
        
        {/* Weather Effects */}
        <div className="flex items-center justify-between text-sm relative z-10">
          <div className={cn("flex items-center gap-1", weather.textColor)}>
            {weather.bonusMultiplier > 1.0 ? (
              <>
                <span>⬆️</span>
                <span className="font-medium">
                  +{Math.round((weather.bonusMultiplier - 1) * 100)}% Growth
                </span>
              </>
            ) : weather.bonusMultiplier < 1.0 ? (
              <>
                <span>⬇️</span>
                <span className="font-medium">
                  {Math.round((1 - weather.bonusMultiplier) * 100)}% Slower
                </span>
              </>
            ) : (
              <>
                <span>➡️</span>
                <span className="font-medium">Normal Growth</span>
              </>
            )}
          </div>
          
          {/* Countdown Timer */}
          <div className={cn("flex items-center gap-1", weather.textColor)}>
            <span>⏱️</span>
            <span className="font-mono font-medium">
              {formatTime(timeRemaining)}
            </span>
          </div>
        </div>
        
        {/* Weather Effects Animation */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-lg">
          {weather.id === "rainy" && (
            <RainEffect positions={effectPositions.slice(0, 10)} />
          )}
          {weather.id === "snow" && (
            <SnowEffect positions={effectPositions.slice(0, 8)} />
          )}
          {weather.id === "windy" && (
            <WindEffect />
          )}
          {weather.id === "rainbow" && (
            <RainbowEffect />
          )}
        </div>
      </div>
    </Card>
  );
}

// Weather Effect Components
interface EffectPosition {
  left: number;
  top: number;
  height: number;
  delay: number;
}

function RainEffect({ positions }: { positions: EffectPosition[] }) {
  return (
    <div className="absolute inset-0">
      {positions.map((pos, i) => (
        <div
          key={i}
          className="absolute w-0.5 bg-blue-400 animate-bounce opacity-60"
          style={{
            left: `${pos.left}%`,
            height: `${pos.height}px`,
            animationDelay: `${pos.delay}s`,
            animationDuration: "1s",
          }}
        />
      ))}
    </div>
  );
}

function SnowEffect({ positions }: { positions: EffectPosition[] }) {
  return (
    <div className="absolute inset-0">
      {positions.map((pos, i) => (
        <div
          key={i}
          className="absolute w-2 h-2 bg-white rounded-full animate-bounce opacity-80"
          style={{
            left: `${pos.left}%`,
            top: `${pos.top}%`,
            animationDelay: `${pos.delay}s`,
            animationDuration: "3s",
          }}
        />
      ))}
    </div>
  );
}

function WindEffect() {
  return (
    <div className="absolute inset-0">
      {[0, 1, 2, 3, 4].map((i) => (
        <div
          key={i}
          className="absolute text-gray-400 opacity-40 animate-ping"
          style={{
            left: `${15 + i * 15}%`,
            top: `${30 + (i % 2) * 20}%`,
            animationDelay: `${i * 0.3}s`,
            animationDuration: "2s",
          }}
        >
          <WindIcon size={16} />
        </div>
      ))}
    </div>
  );
}

function RainbowEffect() {
  return (
    <div className="absolute inset-0 bg-linear-to-r from-red-200 to-purple-200 opacity-20 animate-pulse" />
  );
}

// Compact weather indicator for header/corner
interface WeatherIndicatorProps {
  weatherState: WeatherState;
  onClick?: () => void;
}

export function WeatherIndicator({ weatherState, onClick }: WeatherIndicatorProps) {
  const weather = weatherState.currentWeather;
  const timeRemaining = getRemainingWeatherTime(weatherState);
  const rarityConfig = WEATHER_RARITY_CONFIG[weather.rarity];
  
  return (
    <div
      className={cn(
        "flex items-center gap-2 px-3 py-2 rounded-lg border cursor-pointer transition-all",
        rarityConfig.borderColor,
        `hover:shadow-md ${rarityConfig.glowColor}`,
        `bg-linear-to-r ${weather.bgGradient}`,
        onClick && "hover:scale-105"
      )}
      onClick={onClick}
      title={`${weather.name}: ${weather.description}`}
    >
      <span className="text-xl">{weather.emoji}</span>
      <div className="text-xs">
        <div className={cn("font-medium", weather.textColor)}>
          {weather.name}
        </div>
        <div className={cn("font-mono", weather.textColor)}>
          {Math.floor(timeRemaining / 60)}m
        </div>
      </div>
    </div>
  );
}