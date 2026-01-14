import { Button } from "@/components/ui/Button";
import type { WaterStatus } from "@/types";
import { WaterDropIcon, HourglassIcon, RefreshIcon } from "@/components/ui/Icons";

interface WaterButtonProps {
  status: WaterStatus;
  onWater: () => void;
  isLoading: boolean;
}

export function WaterButton({ status, onWater, isLoading }: WaterButtonProps) {
  const getButtonConfig = () => {
    switch (status) {
      case "ready":
        return {
          text: "Water Plant",
          icon: <WaterDropIcon size={24} />,
          variant: "primary" as const,
          disabled: false,
        };
      case "cooling":
        return {
          text: "Already Watered",
          icon: <HourglassIcon size={24} />,
          variant: "ghost" as const,
          disabled: true,
        };
      case "waiting":
        return {
          text: "Loading...",
          icon: <RefreshIcon size={24} className="animate-spin" />,
          variant: "ghost" as const,
          disabled: true,
        };
      default:
        return {
          text: "Water Plant",
          icon: <WaterDropIcon size={24} />,
          variant: "primary" as const,
          disabled: false,
        };
    }
  };

  const config = getButtonConfig();

  return (
    <div className="w-full">
      <Button
        size="lg"
        variant={config.variant}
        onClick={onWater}
        disabled={config.disabled}
        isLoading={isLoading}
        className="w-full py-4 text-xl"
      >
        <span className="mr-2">{config.icon}</span>
        {config.text}
      </Button>
    </div>
  );
}
