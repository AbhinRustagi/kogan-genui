"use client";

import { motion } from "framer-motion";
import { Send } from "lucide-react";

const SUGGESTED_PROMPTS = [
  {
    emoji: "💻",
    title: "Uni laptop",
    color: "amber",
    prompt:
      "I need a laptop for my kid starting uni, budget around $800, needs to be light enough to carry every day",
  },
  {
    emoji: "📺",
    title: "Living room TV",
    color: "blue",
    prompt:
      "Looking for a 55-65 inch TV for our living room, mainly for streaming Netflix and sports on weekends",
  },
  {
    emoji: "🎧",
    title: "WFH headphones",
    color: "teal",
    prompt:
      "Need noise cancelling headphones for working from home, lots of video calls, comfortable for long wear",
  },
  {
    emoji: "🍳",
    title: "Kitchen upgrade",
    color: "pink",
    prompt:
      "We just moved into a new apartment and need a good air fryer, what do you recommend?",
  },
];

const colorMap: Record<string, string> = {
  amber: "bg-amber-50 border-amber-100",
  blue: "bg-blue-50 border-blue-100",
  teal: "bg-teal-50 border-teal-100",
  pink: "bg-pink-50 border-pink-100",
};

interface WelcomeStateProps {
  onSubmit: (text: string) => void;
}

export function WelcomeState({ onSubmit }: WelcomeStateProps) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center max-w-md w-full"
      >
        <h1 className="text-3xl font-bold text-[#1A1A1A] mb-2">Welcome back</h1>
        <p className="text-gray-500 text-sm mb-8">
          What are you looking for today?
        </p>

        {/* Centered input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const input = e.currentTarget.querySelector(
              "input",
            ) as HTMLInputElement;
            if (input.value.trim()) {
              onSubmit(input.value.trim());
            }
          }}
          className="mb-6"
        >
          <div className="relative">
            <motion.input
              layoutId="main-input"
              autoFocus
              placeholder="I need a laptop for uni..."
              className="
                w-full px-4 py-3 rounded-xl
                bg-white border border-gray-200
                text-sm text-[#1A1A1A] placeholder:text-gray-400
                focus:outline-none focus:border-[#E63329] focus:ring-2 focus:ring-[#E63329]/20
                shadow-sm transition-all
              "
            />
            <button
              type="submit"
              className="
                absolute right-2 top-1/2 -translate-y-1/2
                w-8 h-8 rounded-lg bg-[#E63329] text-white flex items-center justify-center
                hover:bg-red-600 active:scale-95 transition-all
              "
            >
              <Send className="w-4 h-4 text-white" />
            </button>
          </div>
        </form>

        {/* Suggested prompt cards */}
        <div className="grid grid-cols-2 gap-3">
          {SUGGESTED_PROMPTS.map((prompt, i) => (
            <motion.button
              key={i}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.08 }}
              onClick={() => onSubmit(prompt.prompt)}
              className={`
                cursor-pointer text-left p-3.5 rounded-xl border transition-all
                hover:scale-[1.02] hover:shadow-sm active:scale-[0.98]
                ${colorMap[prompt.color]}
              `}
            >
              <span className="text-lg">{prompt.emoji}</span>
              <p className="text-sm font-semibold text-[#1A1A1A] mt-1">
                {prompt.title}
              </p>
            </motion.button>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
