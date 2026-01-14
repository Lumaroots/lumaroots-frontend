import type { ReactNode } from "react";
import { useTheme } from "@/hooks/useTheme";

interface GameLayoutProps {
  children: ReactNode;
}

export function GameLayout({ children }: GameLayoutProps) {
  const { isDark } = useTheme();

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      isDark 
        ? "bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900" 
        : "bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50"
    }`}>
      {/* Static background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div
          className={`absolute top-20 left-10 w-64 h-64 rounded-full blur-3xl ${
            isDark ? "bg-green-900/20" : "bg-green-200/40"
          }`}
        />
        <div
          className={`absolute bottom-20 right-10 w-80 h-80 rounded-full blur-3xl ${
            isDark ? "bg-emerald-900/20" : "bg-emerald-200/30"
          }`}
        />
        <div
          className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full blur-3xl ${
            isDark ? "bg-teal-900/10" : "bg-teal-100/40"
          }`}
        />
      </div>

      {/* Content */}
      <div className="relative z-10 min-h-screen py-8 px-4">
        {children}
      </div>
    </div>
  );
}
