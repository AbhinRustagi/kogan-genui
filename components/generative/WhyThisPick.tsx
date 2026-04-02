"use client";

import { CheckCircle2, AlertCircle, MinusCircle } from "lucide-react";

interface WhyThisPickProps {
  productName: string;
  productImage: string;
  standoutReason: string;
  needsMatch: Array<{
    need: string;
    feature: string;
    strength: "strong" | "moderate" | "weak";
  }>;
  tradeoffs: string[];
}

const strengthConfig = {
  strong: { icon: CheckCircle2, color: "text-green-500", bg: "bg-green-50" },
  moderate: { icon: MinusCircle, color: "text-red-500", bg: "bg-red-50" },
  weak: { icon: AlertCircle, color: "text-red-400", bg: "bg-red-50" },
};

export function WhyThisPick({
  productName,
  standoutReason,
  needsMatch,
  tradeoffs,
}: WhyThisPickProps) {
  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
      <div className="flex items-start gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-[#E63329]/10 flex items-center justify-center shrink-0">
          <span className="text-lg">🏆</span>
        </div>
        <div>
          <h3 className="text-sm font-bold text-[#1A1A1A]">
            Why {productName}
          </h3>
          <p className="text-[15px] text-gray-600 leading-relaxed mt-0.5">
            {standoutReason}
          </p>
        </div>
      </div>

      <div className="space-y-2 mb-4">
        {needsMatch.map((match, i) => {
          const config = strengthConfig[match.strength];
          const Icon = config.icon;
          return (
            <div
              key={i}
              className={`flex items-start gap-2.5 p-2.5 rounded-lg ${config.bg}`}
            >
              <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${config.color}`} />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#1A1A1A]">{match.need}</p>
                <p className="text-[15px] text-gray-600">{match.feature}</p>
              </div>
            </div>
          );
        })}
      </div>

      {tradeoffs.length > 0 && (
        <div className="border-t border-gray-100 pt-3">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-1.5">
            Worth considering
          </p>
          {tradeoffs.map((tradeoff, i) => (
            <p key={i} className="text-sm text-gray-500 leading-relaxed">
              • {tradeoff}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}
