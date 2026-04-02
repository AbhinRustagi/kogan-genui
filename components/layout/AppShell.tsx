"use client";

import { Suspense, useRef, useEffect, useMemo } from "react";
import {
  ChatProvider,
  useThread,
  openAIAdapter,
} from "@openuidev/react-headless";
import { koganLibrary } from "@/lib/component-library";
import { useAppStore } from "@/stores/app-store";
import {
  extractProductsFromResponse,
  extractBriefFromMessages,
} from "@/lib/extract-products";
import { Header } from "./Header";
import { MatchesPanel } from "./MatchesPanel";
import { CanvasState } from "./CanvasState";
import { BriefPanel } from "./BriefPanel";
import { WelcomeState } from "./WelcomeState";
import { BottomBar } from "./BottomBar";
import { ToastContainer } from "@/components/ui/ToastContainer";

function syntheticErrorResponse(): Response {
  const errorLang = [
    `root = Root([errMsg])`,
    `errMsg = InsightCard("Couldn't complete your request", "Our systems are a bit busy right now. Please try again in a moment.", "warning")`,
  ].join("\n");
  const ssePayload = `data: ${JSON.stringify({ choices: [{ delta: { content: errorLang }, index: 0 }] })}\n\ndata: [DONE]\n\n`;
  return new Response(ssePayload, {
    headers: { "Content-Type": "text/event-stream" },
  });
}

function interceptProgressEvents(response: Response): Response {
  if (!response.body) return response;

  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  let buffer = "";

  const transform = new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, controller) {
      buffer += decoder.decode(chunk, { stream: true });

      const parts = buffer.split("\n\n");
      buffer = parts.pop()!;

      for (const part of parts) {
        const trimmed = part.trim();
        if (!trimmed) continue;

        const dataMatch = trimmed.match(/^data:\s*(.+)$/m);
        if (dataMatch) {
          try {
            const parsed = JSON.parse(dataMatch[1]);
            if ("__progress" in parsed) {
              useAppStore.getState().setToolProgress(parsed.__progress);
              continue;
            }
          } catch {
            // Not JSON or not a progress event
          }
        }

        controller.enqueue(encoder.encode(trimmed + "\n\n"));
      }
    },
    flush(controller) {
      if (buffer.trim()) {
        controller.enqueue(encoder.encode(buffer));
      }
    },
  });

  const newBody = response.body.pipeThrough(transform);
  return new Response(newBody, {
    headers: response.headers,
    status: response.status,
  });
}

export default function AppShell() {
  return (
    <ChatProvider
      streamProtocol={openAIAdapter()}
      processMessage={async ({ messages, abortController }) => {
        useAppStore.getState().setToolProgress("Connecting...");

        try {
          const response = await fetch("/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              messages: messages.map((m) => ({
                role: m.role,
                content:
                  typeof m.content === "string" ? m.content : String(m.content),
              })),
            }),
            signal: abortController.signal,
          });

          if (!response.ok) {
            useAppStore.getState().setToolProgress(null);
            console.error(
              "Chat API error:",
              response.status,
              await response.text().catch(() => ""),
            );
            return syntheticErrorResponse();
          }

          return interceptProgressEvents(response);
        } catch (err) {
          useAppStore.getState().setToolProgress(null);
          if (err instanceof DOMException && err.name === "AbortError")
            throw err;
          console.error("Chat fetch error:", err);
          return syntheticErrorResponse();
        }
      }}
    >
      <Suspense>
        <AppInner />
      </Suspense>
    </ChatProvider>
  );
}

function AppInner() {
  const { messages, isRunning, processMessage } = useThread();
  const {
    view,
    setView,
    canvasMessageIndex,
    setCanvasMessageIndex,
    toolProgress,
    setExtractedProducts,
    setUserBrief,
    setQueryContext,
    mobileTab,
    setMobileTab,
  } = useAppStore();

  // Track generation start/complete
  const generationStartRef = useRef<number | null>(null);
  const prevIsRunning = useRef(false);

  useEffect(() => {
    if (isRunning && !prevIsRunning.current) {
      generationStartRef.current = Date.now();
    } else if (
      !isRunning &&
      prevIsRunning.current &&
      generationStartRef.current
    ) {
      generationStartRef.current = null;
    }
    prevIsRunning.current = isRunning;
  }, [isRunning]);

  const handleSubmit = (text: string) => {
    if (view === "welcome") {
      setView("canvas");
      setQueryContext(text.length > 50 ? text.slice(0, 47) + "..." : text);
    }
    processMessage({ role: "user", content: text });
  };

  // Reset to latest when new messages arrive
  const messageCount = messages.length;
  const prevCountRef = useRef(messageCount);
  if (messageCount !== prevCountRef.current) {
    prevCountRef.current = messageCount;
    if (canvasMessageIndex !== null) {
      setCanvasMessageIndex(null);
    }
  }

  // Get the canvas message (selected or latest assistant)
  const canvasMessage =
    canvasMessageIndex !== null
      ? messages[canvasMessageIndex]
      : [...messages].reverse().find((m) => m.role === "assistant");

  // Extract products from current canvas message
  const canvasContent = canvasMessage
    ? typeof canvasMessage.content === "string"
      ? canvasMessage.content
      : String(canvasMessage.content)
    : "";

  const extractedProducts = useMemo(
    () => extractProductsFromResponse(canvasContent),
    [canvasContent],
  );

  useEffect(() => {
    setExtractedProducts(extractedProducts);
  }, [extractedProducts, setExtractedProducts]);

  // Extract brief from user messages
  const userMsgTexts = useMemo(
    () =>
      messages
        .filter((m) => m.role === "user")
        .map((m) => ({
          role: "user",
          content:
            typeof m.content === "string" ? m.content : String(m.content),
        })),
    [messages],
  );

  const brief = useMemo(
    () => extractBriefFromMessages(userMsgTexts),
    [userMsgTexts],
  );

  useEffect(() => {
    setUserBrief(brief);
  }, [brief, setUserBrief]);

  // Update query context from latest user message
  useEffect(() => {
    const lastUser = [...messages].reverse().find((m) => m.role === "user");
    if (lastUser) {
      const text =
        typeof lastUser.content === "string"
          ? lastUser.content
          : String(lastUser.content);
      setQueryContext(text.length > 50 ? text.slice(0, 47) + "..." : text);
    }
  }, [messages, setQueryContext]);

  const typedMessages = messages as Array<{
    id: string;
    role: string;
    content: string | unknown;
  }>;

  return (
    <div className="app-grid">
      <ToastContainer />
      <Header />

      {view === "welcome" ? (
        <div className="flex items-center justify-center overflow-hidden bg-[#fafafa]">
          <WelcomeState onSubmit={handleSubmit} />
        </div>
      ) : (
        <>
          {/* Mobile tab bar */}
          <div className="flex md:hidden border-b border-gray-200 bg-white">
            {(["matches", "detail", "brief"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setMobileTab(tab)}
                className={`flex-1 py-2 text-xs font-medium text-center capitalize transition-colors
                  ${mobileTab === tab ? "text-[#E63329] border-b-2 border-[#E63329]" : "text-gray-400"}`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div
            className={`panel-grid ${
              mobileTab === "matches"
                ? "mobile-tab-left"
                : mobileTab === "brief"
                  ? "mobile-tab-right"
                  : ""
            }`}
          >
            <MatchesPanel />

            <CanvasState
              message={
                canvasMessage as
                  | { id: string; content: string | unknown }
                  | undefined
              }
              isStreaming={canvasMessageIndex === null && isRunning}
              toolProgress={toolProgress}
              library={koganLibrary}
            />

            <BriefPanel messages={typedMessages} />
          </div>
        </>
      )}

      <BottomBar
        onSubmit={handleSubmit}
        isStreaming={isRunning}
        showSuggestions={view === "canvas" && !!canvasMessage && !isRunning}
      />
    </div>
  );
}
