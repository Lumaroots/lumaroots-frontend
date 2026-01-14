import type { PlantStage } from "@/types";
import { cn } from "@/lib/utils";
import { WaterDropIcon } from "@/components/ui/Icons";

interface PlantDisplayProps {
  stage: PlantStage;
  isWatering: boolean;
}

export function PlantDisplay({ stage, isWatering }: PlantDisplayProps) {
  return (
    <div className="relative flex flex-col items-center min-h-[200px]">
      {/* Glowing background - static */}
      <div
        className={cn(
          "absolute w-32 h-32 rounded-full blur-3xl opacity-30",
          `bg-linear-to-b from-${stage.color}-400 to-${stage.color}-600`
        )}
      />

      {/* Plant emoji - static */}
      <div className={cn("relative z-10", stage.size)}>
        <span className="drop-shadow-2xl">{stage.emoji}</span>
      </div>

      {/* Plant name - static */}
      <p className="mt-4 text-lg font-medium text-gray-700 dark:text-gray-300">
        {stage.name}
      </p>

      {/* Water indicator */}
      {isWatering && (
        <p className="mt-2 text-blue-500 flex items-center gap-1">
          <WaterDropIcon size={18} className="animate-bounce" /> Watering...
        </p>
      )}
    </div>
  );
}
