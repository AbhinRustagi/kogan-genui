"use client";

import { useThread } from "@openuidev/react-headless";
import { useInteractionStore } from "@/stores/interaction-store";

interface QuickFiltersProps {
  filters: Array<{ label: string; query: string }>;
}

export function QuickFilters({ filters }: QuickFiltersProps) {
  const { processMessage } = useThread();
  const { activeFilters, toggleFilter } = useInteractionStore();

  const handleClick = (filter: { label: string; query: string }) => {
    toggleFilter(filter.label);
    processMessage({ role: "user", content: filter.query });
  };

  return (
    <div className="flex flex-wrap gap-2 py-2">
      <span className="text-xs text-gray-500 self-center mr-1">Refine:</span>
      {filters.map((filter, i) => (
        <button
          key={i}
          onClick={() => handleClick(filter)}
          className={`
            px-3 py-1.5 rounded-full text-sm font-medium transition-all
            ${activeFilters.includes(filter.label)
              ? "bg-[#1A1A1A] text-white"
              : "bg-white border border-gray-200 text-gray-700 hover:border-[#E63329] hover:bg-red-50"
            }
          `}
        >
          {filter.label}
        </button>
      ))}
    </div>
  );
}
