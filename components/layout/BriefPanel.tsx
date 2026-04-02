"use client";

import { ShoppingBag, X, MessageSquare, ChevronRight } from "lucide-react";
import { useAppStore } from "@/stores/app-store";
import { useInteractionStore } from "@/stores/interaction-store";

interface BriefPanelProps {
  messages: Array<{ id: string; role: string; content: string | unknown }>;
}

export function BriefPanel({ messages }: BriefPanelProps) {
  const { userBrief, view, canvasMessageIndex, setCanvasMessageIndex } = useAppStore();
  const { cartItems, removeFromCart } = useInteractionStore();

  if (view === "welcome") {
    return (
      <div className="panel panel-right p-4">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
          Your Brief
        </p>
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="text-3xl mb-2 opacity-20">📋</div>
          <p className="text-sm text-gray-400">
            Your requirements will appear here
          </p>
        </div>
      </div>
    );
  }

  const cartTotal = cartItems.reduce((sum, item) => sum + item.price, 0);

  // Find assistant message indices for conversation links
  const assistantIndices = messages
    .map((m, i) => (m.role === "assistant" ? i : -1))
    .filter((i) => i >= 0);
  const lastAssistantIndex = assistantIndices[assistantIndices.length - 1] ?? null;
  const activeIndex = canvasMessageIndex ?? lastAssistantIndex;

  return (
    <div className="panel panel-right p-3 space-y-4">
      {/* Brief section */}
      <div>
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
          Your Brief
        </p>

        {userBrief.budget && (
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs text-gray-400">Budget</span>
            <span className="text-sm font-mono font-bold text-[#1A1A1A]">
              {userBrief.budget}
            </span>
          </div>
        )}

        {userBrief.needs.length > 0 && (
          <div className="space-y-1">
            <span className="text-xs text-gray-400">Needs</span>
            {userBrief.needs.map((need, i) => (
              <p
                key={i}
                className="text-xs text-gray-600 flex items-start gap-1.5"
              >
                <span className="text-[#E63329] mt-px shrink-0">·</span>
                <span className="line-clamp-2">{need}</span>
              </p>
            ))}
          </div>
        )}

        {!userBrief.budget && userBrief.needs.length === 0 && (
          <p className="text-xs text-gray-400 italic">
            Ask a question to build your brief
          </p>
        )}
      </div>

      {/* Divider */}
      <div className="h-px bg-gray-200" />

      {/* Cart section */}
      <div>
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
          <ShoppingBag className="w-3 h-3 inline mr-1" />
          Picks
          {cartItems.length > 0 && (
            <span className="ml-1 text-[#E63329]">{cartItems.length}</span>
          )}
        </p>

        {cartItems.length === 0 ? (
          <p className="text-xs text-gray-400 italic">No picks yet</p>
        ) : (
          <div className="space-y-1.5">
            {cartItems.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between text-xs bg-white rounded-md px-2 py-1.5"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-[#1A1A1A] truncate">
                    {item.name}
                  </p>
                  <p className="font-mono text-gray-500">${item.price}</p>
                </div>
                <button
                  onClick={() => removeFromCart(item.id)}
                  className="text-gray-300 hover:text-red-500 shrink-0 ml-1"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
            <div className="flex justify-between text-xs font-semibold border-t border-gray-200 pt-1.5">
              <span className="text-gray-500">Total</span>
              <span className="font-mono text-[#1A1A1A]">${cartTotal}</span>
            </div>
          </div>
        )}
      </div>

      {/* Divider */}
      <div className="h-px bg-gray-200" />

      {/* Conversation history */}
      <div>
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
          Conversation
        </p>
        <div className="space-y-1">
          {messages.slice(-8).map((msg, i) => {
            const globalIndex = messages.length - 8 + i;
            const actualIndex = globalIndex < 0 ? i : globalIndex;
            const isUser = msg.role === "user";
            const isActive = !isUser && actualIndex === activeIndex;
            const rawText =
              typeof msg.content === "string"
                ? msg.content
                : String(msg.content);
            const snippet = rawText.slice(0, 40) + (rawText.length > 40 ? "..." : "");

            return (
              <button
                key={msg.id}
                onClick={() => !isUser && setCanvasMessageIndex(actualIndex)}
                disabled={isUser}
                className={`
                  w-full text-left text-[10px] px-2 py-1 rounded transition-colors flex items-start gap-1.5
                  ${isUser ? "text-gray-400" : "text-gray-600 hover:bg-white cursor-pointer"}
                  ${isActive ? "bg-red-50 text-[#E63329] font-medium" : ""}
                `}
              >
                {!isUser && (
                  <MessageSquare className="w-2.5 h-2.5 mt-0.5 shrink-0" />
                )}
                <span className="line-clamp-1">{isUser ? `You: ${snippet}` : snippet}</span>
                {isActive && <ChevronRight className="w-2.5 h-2.5 mt-0.5 shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
