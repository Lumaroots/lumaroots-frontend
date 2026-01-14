import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { HourglassIcon } from "./Icons";

type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "success" | "warning";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  icon?: ReactNode;
  children: ReactNode;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary: "bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg",
  secondary: "bg-secondary hover:bg-secondary/90 text-secondary-foreground shadow-lg",
  outline: "border-2 border-primary text-primary hover:bg-accent",
  ghost: "text-foreground hover:bg-accent hover:text-accent-foreground",
  success: "bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg",
  warning: "bg-amber-500 hover:bg-amber-600 text-white shadow-lg",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "px-3 py-1.5 text-sm",
  md: "px-4 py-2 text-base",
  lg: "px-6 py-3 text-lg",
};

export function Button({
  variant = "primary",
  size = "md",
  isLoading = false,
  icon,
  children,
  className,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "rounded-xl font-semibold transition-all flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98]",
        variantStyles[variant],
        sizeStyles[size],
        (disabled || isLoading) && "opacity-50 cursor-not-allowed hover:scale-100 active:scale-100",
        className
      )}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <span className="inline-block animate-spin"><HourglassIcon size={16} /></span>
      ) : icon ? (
        <span>{icon}</span>
      ) : null}
      {children}
    </button>
  );
}
