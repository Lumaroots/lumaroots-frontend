import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "elevated" | "glass";
  children?: ReactNode;
}

const variantStyles = {
  default: "bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700",
  elevated: "bg-white dark:bg-gray-800 shadow-xl shadow-gray-200/50 dark:shadow-black/20",
  glass: "bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg border border-gray-200/50 dark:border-gray-700/50",
};

export function Card({
  variant = "default",
  className,
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl p-6",
        variantStyles[variant],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
