"use client";

import { Lightbulb } from "lucide-react";

interface InsightCardProps {
  title: string;
  body: string;
  type: "tip" | "context" | "warning" | "savings";
}

const backgroundStyles: Record<InsightCardProps["type"], string> = {
  tip: "bg-amber-50/60 border-amber-100",
  context: "bg-purple-50/40 border-purple-100",
  warning: "bg-red-50/40 border-red-100",
  savings: "bg-green-50/40 border-green-100",
};

const iconColors: Record<InsightCardProps["type"], string> = {
  tip: "text-amber-600",
  context: "text-purple-600",
  warning: "text-red-600",
  savings: "text-green-600",
};

export function InsightCard({ title, body, type }: InsightCardProps) {
  return (
    <div className={`rounded-xl border p-3.5 ${backgroundStyles[type]}`}>
      <div className="flex items-start gap-2.5">
        <Lightbulb className={`w-4 h-4 mt-0.5 shrink-0 ${iconColors[type]}`} />
        <div>
          <p className="text-[15px] font-semibold text-[#1A1A1A]">{title}</p>
          <p className="text-sm text-gray-600 leading-relaxed mt-0.5">{body}</p>
        </div>
      </div>
    </div>
  );
}
