"use client";

import { motion, AnimatePresence } from "framer-motion";
import { ShoppingBag, X, ExternalLink } from "lucide-react";
import { useState, useEffect } from "react";
import { useInteractionStore } from "@/stores/interaction-store";

interface ShoppingCartProps {
  items: Array<{ id: string; name: string; price: number }>;
  total: number;
}

export function ShoppingCart({ items, total }: ShoppingCartProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { cartItems, addToCart, removeFromCart, cartTotal } = useInteractionStore();

  // Sync LLM-provided items into the persistent Zustand store
  useEffect(() => {
    items.forEach((item) => addToCart(item));
  }, [items, addToCart]);

  const displayItems = cartItems;
  const displayTotal = cartTotal();

  if (displayItems.length === 0) return null;

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-24 right-4 z-50 w-12 h-12 bg-[#E63329] rounded-full shadow-lg flex items-center justify-center"
      >
        <ShoppingBag className="w-5 h-5 text-[#1A1A1A]" />
        <span className="absolute -top-1 -right-1 bg-[#1A1A1A] text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
          {displayItems.length}
        </span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-40 right-4 z-50 w-72 bg-white rounded-2xl shadow-xl border border-gray-200 p-4"
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-[#1A1A1A]">Your picks</h3>
              <button onClick={() => setIsOpen(false)}>
                <X className="w-4 h-4 text-gray-400" />
              </button>
            </div>

            <div className="space-y-2 max-h-48 overflow-y-auto">
              {displayItems.map((item) => (
                <div
                  key={item.id}
                  className="flex justify-between items-center text-sm py-1.5 border-b border-gray-50"
                >
                  <span className="truncate text-gray-700 flex-1 mr-2">{item.name}</span>
                  <span className="font-mono font-medium text-[#1A1A1A] flex-shrink-0">
                    ${item.price}
                  </span>
                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="ml-2 text-gray-300 hover:text-red-400 transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-3 pt-3 border-t border-gray-200 flex justify-between items-center">
              <span className="text-sm font-bold">Total</span>
              <span className="text-lg font-bold font-mono text-[#1A1A1A]">
                ${displayTotal}
              </span>
            </div>

            <a
              href="https://www.kogan.com"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 flex items-center justify-center gap-2 w-full bg-[#E63329] text-[#1A1A1A] font-bold text-sm py-2.5 rounded-xl hover:bg-red-600 transition-colors"
            >
              View on Kogan <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
