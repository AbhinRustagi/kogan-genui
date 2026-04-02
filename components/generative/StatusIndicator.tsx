"use client";

import { useThread } from "@openuidev/react-headless";

interface StatusIndicatorProps {
  status: "searching" | "comparing" | "analyzing" | "personalizing";
  detail?: string;
}

const config: Record<StatusIndicatorProps["status"], { label: string; icon: string }> = {
  searching: { label: "Searching the catalog", icon: "🔍" },
  comparing: { label: "Comparing options", icon: "⚖️" },
  analyzing: { label: "Analyzing your needs", icon: "🧠" },
  personalizing: { label: "Personalizing results", icon: "✨" },
};

export function StatusIndicator({ status, detail }: StatusIndicatorProps) {
  const { isRunning } = useThread();

  if (!isRunning) return null;

  const { label, icon } = config[status];

  return (
    <div className="flex items-center gap-3 bg-gray-50 border border-gray-100 rounded-2xl p-4">
      <div className="relative flex items-center justify-center w-7 h-7">
        <span className="text-lg">{icon}</span>
        <div
          className="absolute inset-[-4px] rounded-full border-2 border-[#E63329] border-t-transparent animate-spin"
        />
      </div>
      <div>
        <p className="text-sm font-medium text-[#1A1A1A]">{label}</p>
        {detail && <p className="text-[13px] text-gray-500 mt-0.5">{detail}</p>}
      </div>
    </div>
  );
}
