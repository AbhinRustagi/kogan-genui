"use client";

import { useThread } from "@openuidev/react-headless";
import { useAppStore } from "@/stores/app-store";
import { useInteractionStore } from "@/stores/interaction-store";

export function Header() {
  const { extractedProducts, queryContext, view } = useAppStore();
  const resetApp = useAppStore((s) => s.reset);
  const resetInteraction = useInteractionStore((s) => s.reset);
  const { setMessages } = useThread();

  const handleReset = () => {
    setMessages([]);
    resetApp();
    resetInteraction();
  };

  return (
    <header className="flex items-center justify-between px-4 h-12 bg-white border-b border-gray-200 shrink-0">
      <button
        onClick={handleReset}
        className="flex items-center gap-2 hover:opacity-70 transition-opacity"
      >
        <div className="w-6 h-6 rounded bg-[#E63329]" />
        <span className="font-bold text-base tracking-tight text-[#1A1A1A]">
          Kogan
        </span>
      </button>

      {view === "canvas" && (
        <div className="flex items-center gap-3 text-xs font-mono text-gray-500">
          {queryContext && (
            <span className="hidden md:inline truncate max-w-[300px]">
              {queryContext}
            </span>
          )}
          {extractedProducts.length > 0 && (
            <span className="bg-red-50 text-[#E63329] font-semibold px-2 py-0.5 rounded-full">
              {extractedProducts.length} matches
            </span>
          )}
        </div>
      )}

      <span className="text-[10px] text-gray-400 hidden lg:inline">
        Built for React Meetup • Kogan HQ
      </span>
    </header>
  );
}
