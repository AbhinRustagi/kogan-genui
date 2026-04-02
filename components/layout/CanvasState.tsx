"use client";

import { Renderer } from "@openuidev/react-lang";
import { motion, AnimatePresence } from "framer-motion";
import { useRef, useEffect } from "react";
import type { Library } from "@openuidev/react-lang";

interface CanvasStateProps {
  message: { id: string; content: string | unknown } | undefined;
  isStreaming: boolean;
  toolProgress: string | null;
  library: Library;
}

function normalizeRootArgs(text: string): string {
  return text.replace(
    /^(root\s*=\s*Root)\((?!\[)([\w][\w\d_]*(?:\s*,\s*[\w][\w\d_]*)*)\)/m,
    "$1([$2])",
  );
}

export function CanvasState({
  message,
  isStreaming,
  toolProgress,
  library,
}: CanvasStateProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isStreaming && scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [message?.content, isStreaming]);

  const rawContent = message
    ? typeof message.content === "string"
      ? message.content
      : Array.isArray(message.content)
        ? (message.content as Array<{ type: string; text?: string }>)
            .filter((p) => p.type === "text")
            .map((p) => p.text)
            .join("")
        : String(message.content)
    : "";

  const content = normalizeRootArgs(rawContent);
  const showSkeleton = isStreaming && toolProgress && !content;
  const showContent = !!message && !!content;
  const doneStreaming = showContent && !isStreaming;

  return (
    <div ref={scrollRef} className="panel panel-center">
      <div className="px-6 py-6">
        <AnimatePresence mode="wait">
          {showSkeleton ? (
            <motion.div
              key="skeleton"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <GenerationSkeleton statusMessage={toolProgress} />
            </motion.div>
          ) : !message ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-20"
            >
              <div className="flex gap-1.5 mb-3">
                <div className="w-2.5 h-2.5 rounded-full bg-[#E63329] animate-bounce [animation-delay:0ms]" />
                <div className="w-2.5 h-2.5 rounded-full bg-[#E63329] animate-bounce [animation-delay:150ms]" />
                <div className="w-2.5 h-2.5 rounded-full bg-[#E63329] animate-bounce [animation-delay:300ms]" />
              </div>
              <p className="text-sm text-gray-400">Getting ready...</p>
            </motion.div>
          ) : (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <Renderer
                response={content}
                library={library}
                isStreaming={isStreaming}
              />

              {isStreaming && (
                <div className="flex items-center gap-2 pt-3 mt-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#E63329] animate-pulse" />
                  <span className="text-xs text-gray-400">Streaming...</span>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

/**
 * Kogan-shaped skeleton: 1 large block (product spotlight) + 3 small blocks
 * (comparison rows), with a pulsing status line at top.
 */
function GenerationSkeleton({ statusMessage }: { statusMessage: string }) {
  return (
    <div className="space-y-4">
      {/* Status line */}
      <div className="flex items-center gap-2.5">
        <div className="w-2 h-2 rounded-full bg-[#E63329] animate-pulse" />
        <AnimatePresence mode="wait">
          <motion.span
            key={statusMessage}
            initial={{ opacity: 0, x: 4 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -4 }}
            transition={{ duration: 0.15 }}
            className="text-sm font-medium text-gray-500"
          >
            {statusMessage}
          </motion.span>
        </AnimatePresence>
      </div>

      {/* Large block — product spotlight */}
      <div className="rounded-xl border border-gray-100 bg-gray-50/50 p-5 space-y-3 animate-pulse">
        <div className="h-4 w-32 bg-gray-200/60 rounded" />
        <div className="h-6 w-3/4 bg-gray-200/60 rounded" />
        <div className="h-28 w-full bg-gray-100 rounded-lg" />
        <div className="flex gap-3">
          <div className="h-4 w-20 bg-gray-200/60 rounded" />
          <div className="h-4 w-16 bg-gray-200/60 rounded" />
          <div className="h-4 w-24 bg-gray-200/60 rounded" />
        </div>
      </div>

      {/* 3 small blocks — comparison rows */}
      <div className="flex gap-3">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="flex-1 rounded-xl border border-gray-100 bg-gray-50/30 p-4 space-y-2 animate-pulse"
            style={{ animationDelay: `${i * 150}ms` }}
          >
            <div className="h-16 w-full bg-gray-100 rounded-lg" />
            <div className="h-3 w-2/3 bg-gray-200/60 rounded" />
            <div className="h-3 w-1/2 bg-gray-200/60 rounded" />
            <div className="h-5 w-16 bg-gray-200/40 rounded mt-1" />
          </div>
        ))}
      </div>

      {/* Small analysis block */}
      <div className="rounded-xl border border-gray-100 bg-gray-50/30 p-4 space-y-2 animate-pulse">
        <div className="h-3 w-40 bg-gray-200/60 rounded" />
        <div className="h-3 w-full bg-gray-200/40 rounded" />
        <div className="h-3 w-5/6 bg-gray-200/40 rounded" />
      </div>
    </div>
  );
}

