"use client";

import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Star,
  ShoppingBag,
  TrendingDown,
  ExternalLink,
  Check,
} from "lucide-react";
import { Sparkline } from "@/components/ui/Sparkline";
import { useInteractionStore } from "@/stores/interaction-store";

interface ProductDetailProps {
  product: {
    id: string;
    name: string;
    brand: string;
    price: number;
    originalPrice?: number;
    rating: number;
    reviewCount: number;
    image: string;
    specs: Record<string, string>;
    highlights: string[];
    priceHistory: number[];
  };
  isTopPick: boolean;
  open: boolean;
  onClose: () => void;
}

export function ProductDetail({
  product,
  isTopPick,
  open,
  onClose,
}: ProductDetailProps) {
  const { addToCart } = useInteractionStore();
  const backdropRef = useRef<HTMLDivElement>(null);

  const discount = product.originalPrice
    ? Math.round(
        ((product.originalPrice - product.price) / product.originalPrice) * 100,
      )
    : 0;

  const priceTrend =
    product.priceHistory.length >= 2
      ? product.priceHistory[product.priceHistory.length - 1] -
        product.priceHistory[0]
      : 0;

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={backdropRef}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === backdropRef.current) onClose();
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.97 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="
              relative w-full max-w-lg max-h-[90dvh] overflow-y-auto
              bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl
            "
          >
            {/* Close button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-white/80 backdrop-blur flex items-center justify-center shadow-sm hover:bg-white transition-colors"
            >
              <X className="w-4 h-4 text-gray-600" />
            </button>

            {/* Hero image */}
            <div className="relative h-56 bg-gray-50 flex items-center justify-center overflow-hidden">
              {product.image && product.image.startsWith("http") ? (
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="text-6xl opacity-20">📦</div>
              )}
              {isTopPick && (
                <div className="absolute top-4 left-4 bg-[#E63329] text-white text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full">
                  Top Pick
                </div>
              )}
              {discount > 0 && (
                <div className="absolute top-4 left-4 mt-8 bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                  {discount}% off
                </div>
              )}
            </div>

            {/* Content */}
            <div className="p-6 space-y-5">
              {/* Header */}
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  {product.brand}
                </p>
                <h2 className="text-xl font-bold text-[#1A1A1A] mt-0.5 leading-snug">
                  {product.name}
                </h2>

                <div className="flex items-baseline gap-3 mt-2">
                  <span className="text-2xl font-mono font-bold text-[#1A1A1A]">
                    ${product.price}
                  </span>
                  {product.originalPrice && (
                    <span className="text-base font-mono text-gray-400 line-through">
                      ${product.originalPrice}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 mt-2">
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-4 h-4 ${
                          star <= Math.round(product.rating)
                            ? "fill-[#E63329] text-[#E63329]"
                            : "fill-gray-200 text-gray-200"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-sm font-medium text-gray-700">
                    {product.rating}
                  </span>
                  <span className="text-sm text-gray-400">
                    ({product.reviewCount.toLocaleString()} reviews)
                  </span>
                </div>
              </div>

              {/* Highlights */}
              <div>
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Highlights
                </h3>
                <div className="space-y-1.5">
                  {product.highlights.map((h, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                      <span className="text-sm text-gray-700">{h}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Price history */}
              <div>
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Price History (6 months)
                </h3>
                <div className="flex items-center gap-4 bg-gray-50 rounded-xl p-3">
                  <Sparkline
                    data={product.priceHistory}
                    width={180}
                    height={48}
                  />
                  <div className="text-right">
                    {priceTrend < 0 ? (
                      <div className="flex items-center gap-1 text-green-600">
                        <TrendingDown className="w-4 h-4" />
                        <span className="text-sm font-semibold">
                          ${Math.abs(priceTrend)} drop
                        </span>
                      </div>
                    ) : (
                      <span className="text-sm text-gray-500">Stable</span>
                    )}
                    <p className="text-xs text-gray-400 mt-0.5">
                      Low: ${Math.min(...product.priceHistory)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Specs */}
              <div>
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Specifications
                </h3>
                <div className="rounded-xl border border-gray-100 overflow-hidden">
                  {Object.entries(product.specs).map(([key, value], i) => (
                    <div
                      key={key}
                      className={`flex justify-between px-4 py-2.5 text-sm ${
                        i % 2 === 0 ? "bg-gray-50/50" : "bg-white"
                      }`}
                    >
                      <span className="text-gray-500">{key}</span>
                      <span className="text-gray-800 font-medium text-right">
                        {value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-2 pb-2">
                <button
                  onClick={() => {
                    addToCart({
                      id: product.id,
                      name: product.name,
                      price: product.price,
                    });
                    onClose();
                  }}
                  className="
                    flex-1 flex items-center justify-center gap-2
                    py-3 rounded-xl text-base font-semibold
                    bg-[#E63329] text-white
                    hover:bg-red-600 active:scale-[0.98] transition-all
                  "
                >
                  <ShoppingBag className="w-4 h-4" />
                  Add to picks
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
