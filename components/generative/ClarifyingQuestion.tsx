"use client";

import { useThread } from "@openuidev/react-headless";

interface ClarifyingQuestionProps {
  question: string;
  options: Array<{
    label: string;
    description?: string;
    value: string;
  }>;
  allowCustom: boolean;
}

export function ClarifyingQuestion({ question, options, allowCustom }: ClarifyingQuestionProps) {
  const { processMessage } = useThread();

  const handleOptionClick = (value: string) => {
    processMessage({ role: "user", content: value });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-start gap-3 bg-blue-50/40 border border-blue-100 rounded-2xl p-4">
        <div className="w-8 h-8 rounded-full bg-[#1A1A1A] flex items-center justify-center shrink-0 mt-0.5">
          <div className="w-3 h-3 rounded-sm bg-[#E63329]" />
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-1">
            Quick question
          </p>
          <p className="text-base text-[#1A1A1A] leading-relaxed">{question}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 pl-11">
        {options.map((option, i) => (
          <button
            key={i}
            onClick={() => handleOptionClick(option.value)}
            className="
              text-left p-3 rounded-xl border border-gray-200 bg-white
              hover:border-[#E63329] hover:bg-red-50
              active:scale-[0.97] transition-all
            "
          >
            <p className="text-sm font-medium text-[#1A1A1A]">{option.label}</p>
            {option.description && (
              <p className="text-[13px] text-gray-500 mt-0.5">{option.description}</p>
            )}
          </button>
        ))}
      </div>

      {allowCustom && (
        <p className="text-[13px] text-gray-400 pl-11">
          Or type your own answer below
        </p>
      )}
    </div>
  );
}
