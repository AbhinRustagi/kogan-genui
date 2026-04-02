"use client";

interface ConciergeMessageProps {
  text: string;
  tone: "greeting" | "recommendation" | "clarification" | "insight" | "followup";
  emphasis?: string;
}

const styles: Record<ConciergeMessageProps["tone"], string> = {
  greeting: "bg-gradient-to-br from-red-50 to-amber-50/60 border-red-100",
  recommendation: "bg-white border-gray-100 shadow-sm",
  clarification: "bg-blue-50/40 border-blue-100",
  insight: "bg-teal-50/40 border-teal-100",
  followup: "bg-gray-50 border-gray-100",
};

const labels: Record<ConciergeMessageProps["tone"], string | null> = {
  greeting: null,
  recommendation: "My take",
  clarification: "Quick question",
  insight: "Worth knowing",
  followup: null,
};

function highlightText(text: string, emphasis: string) {
  const parts = text.split(emphasis);
  return parts.map((part, i, arr) => (
    <span key={i}>
      {part}
      {i < arr.length - 1 && (
        <span className="font-semibold bg-red-100 text-[#1A1A1A] px-1 rounded">
          {emphasis}
        </span>
      )}
    </span>
  ));
}

export function ConciergeMessage({ text, tone, emphasis }: ConciergeMessageProps) {
  const label = labels[tone];

  return (
    <div className={`rounded-2xl border p-4 ${styles[tone]}`}>
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-full bg-[#1A1A1A] flex items-center justify-center shrink-0 mt-0.5">
          <div className="w-3 h-3 rounded-sm bg-[#E63329]" />
        </div>
        <div className="flex-1 min-w-0">
          {label && (
            <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-1">
              {label}
            </p>
          )}
          <p className="text-base text-[#1A1A1A] leading-relaxed">
            {emphasis ? highlightText(text, emphasis) : text}
          </p>
        </div>
      </div>
    </div>
  );
}
