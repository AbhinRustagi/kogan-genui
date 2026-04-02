"use client";

import { motion } from "framer-motion";
import { useRef, useEffect } from "react";
import { useAppStore } from "@/stores/app-store";
import { MessageSquare, ChevronRight } from "lucide-react";

interface ChatPanelProps {
  messages: Array<{ id: string; role: string; content: string | unknown }>;
  side: "left" | "right";
}

/**
 * Extract a human-readable summary from OpenUI Lang output.
 * Looks for the first ConciergeMessage text, or falls back to
 * any quoted string after a recognizable component name.
 */
function extractSummary(raw: string): string {
  // Try to find the first ConciergeMessage text arg
  const conciergeMatch = raw.match(/ConciergeMessage\("([^"\\]*(?:\\.[^"\\]*)*)"/);
  if (conciergeMatch) {
    return conciergeMatch[1].replace(/\\"/g, '"').replace(/\\n/g, " ");
  }

  // Fallback: first InsightCard title
  const insightMatch = raw.match(/InsightCard\("([^"\\]*(?:\\.[^"\\]*)*)"/);
  if (insightMatch) {
    return insightMatch[1].replace(/\\"/g, '"');
  }

  // Fallback: first ClarifyingQuestion
  const questionMatch = raw.match(/ClarifyingQuestion\("([^"\\]*(?:\\.[^"\\]*)*)"/);
  if (questionMatch) {
    return questionMatch[1].replace(/\\"/g, '"');
  }

  // Last resort: first quoted string in the response
  const anyQuote = raw.match(/"([^"\\]{10,}(?:\\.[^"\\]*)*)"/);
  if (anyQuote) {
    return anyQuote[1].replace(/\\"/g, '"').replace(/\\n/g, " ");
  }

  return "AI response";
}

function getRawText(content: string | unknown): string {
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return (content as Array<{ type: string; text?: string }>)
      .filter((p) => p.type === "text")
      .map((p) => p.text)
      .join("");
  }
  return String(content);
}

export function ChatPanel({ messages, side }: ChatPanelProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { canvasMessageIndex, setCanvasMessageIndex } = useAppStore();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages.length]);

  // Find assistant message indices for highlighting
  const assistantIndices = messages
    .map((m, i) => (m.role === "assistant" ? i : -1))
    .filter((i) => i >= 0);

  // The last assistant message is selected by default (when canvasMessageIndex is null)
  const lastAssistantIndex = assistantIndices[assistantIndices.length - 1] ?? null;
  const activeIndex = canvasMessageIndex ?? lastAssistantIndex;

  return (
    <motion.div
      initial={{ width: 0, opacity: 0 }}
      animate={{ width: 280, opacity: 1 }}
      exit={{ width: 0, opacity: 0 }}
      transition={{ duration: 0.25, ease: "easeInOut" }}
      className={`
        shrink-0 overflow-hidden bg-[#fafafa]
        ${side === "left" ? "border-r" : "border-l"} border-gray-200
      `}
    >
      <div ref={scrollRef} className="h-full overflow-y-auto p-4 space-y-3">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
          Conversation
        </p>

        {messages.map((message, index) => {
          const isUser = message.role === "user";
          const raw = getRawText(message.content);
          const isActive = !isUser && index === activeIndex;

          if (isUser) {
            const displayText = raw.length > 100 ? raw.slice(0, 100) + "..." : raw;
            return (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, x: side === "right" ? 12 : -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.03 }}
              >
                <div className="rounded-xl px-3 py-2 text-sm leading-relaxed bg-[#1A1A1A] text-white rounded-br-sm ml-4">
                  {displayText}
                </div>
              </motion.div>
            );
          }

          // Assistant message — show extracted summary, clickable
          const summary = extractSummary(raw);
          const truncated = summary.length > 100 ? summary.slice(0, 100) + "..." : summary;

          return (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, x: side === "right" ? 12 : -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.03 }}
              className="cursor-pointer group"
              onClick={() => setCanvasMessageIndex(index)}
            >
              <div
                className={`
                  rounded-xl px-3 py-2.5 text-sm leading-relaxed rounded-bl-sm mr-4
                  transition-all duration-150
                  ${isActive
                    ? "bg-red-50 border border-[#E63329]/30 text-gray-700 shadow-sm"
                    : "bg-white border border-gray-100 text-gray-500 group-hover:border-gray-200 group-hover:shadow-sm"
                  }
                `}
              >
                <div className="flex items-start gap-2">
                  <MessageSquare className={`w-3 h-3 mt-0.5 shrink-0 ${isActive ? "text-[#E63329]" : "text-gray-300"}`} />
                  <span className="flex-1">{truncated}</span>
                </div>
                {isActive && (
                  <div className="flex items-center gap-1 mt-1.5 text-xs text-[#E63329] font-medium">
                    <span>Viewing</span>
                    <ChevronRight className="w-2.5 h-2.5" />
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
