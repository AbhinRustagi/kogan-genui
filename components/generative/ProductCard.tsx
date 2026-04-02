"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Star, ChevronDown, ShoppingBag, Eye } from "lucide-react";
import { Sparkline } from "@/components/ui/Sparkline";
import { useInteractionStore } from "@/stores/interaction-store";

interface ProductCardProps {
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
  requirements: string[];
  isTopPick: boolean;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onViewDetails: () => void;
}

export function ProductCard({
  product,
  requirements,
  isTopPick,
  isExpanded,
  onToggleExpand,
  onViewDetails,
}: ProductCardProps) {
  const { addToCart } = useInteractionStore();

  const discount = product.originalPrice
    ? Math.round(
        ((product.originalPrice - product.price) / product.originalPrice) * 100,
      )
    : 0;

  return (
    <div
      className={`
        bg-white rounded-2xl border overflow-hidden transition-all
        ${isTopPick ? "border-[#E63329] shadow-md ring-1 ring-[#E63329]/20" : "border-gray-200 shadow-sm"}
      `}
    >
      {/* Top pick banner */}
      {isTopPick && (
        <div className="bg-[#E63329] text-white text-xs font-bold uppercase tracking-widest text-center py-1">
          Top Pick
        </div>
      )}

      {/* Product image — click to view details */}
      <button
        onClick={onViewDetails}
        className="relative w-full h-36 bg-gray-50 flex items-center justify-center border-b border-gray-100 cursor-pointer group"
      >
        {product.image && product.image.startsWith("http") ? (
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="text-4xl opacity-30">📦</div>
        )}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
          <span className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1.5 text-white text-sm font-medium bg-black/50 px-3 py-1.5 rounded-full">
            <Eye className="w-3.5 h-3.5" />
            View details
          </span>
        </div>
      </button>

      <div className="p-3.5">
        {/* Brand + Name */}
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
          {product.brand}
        </p>
        <h3 className="text-sm font-bold text-[#1A1A1A] leading-tight mt-0.5 line-clamp-2">
          {product.name}
        </h3>

        {/* Price */}
        <div className="flex items-baseline gap-2 mt-2">
          <span className="text-lg font-mono font-bold text-[#1A1A1A]">
            ${product.price}
          </span>
          {product.originalPrice && (
            <span className="text-xs font-mono text-gray-400 line-through">
              ${product.originalPrice}
            </span>
          )}
          {discount > 0 && (
            <span className="text-xs font-bold text-green-600 bg-green-50 px-1.5 py-0.5 rounded-full">
              -{discount}%
            </span>
          )}
        </div>

        {/* Rating */}
        <div className="flex items-center gap-1 mt-1.5">
          <Star className="w-3 h-3 fill-[#E63329] text-[#E63329]" />
          <span className="text-[13px] font-medium text-gray-700">
            {product.rating}
          </span>
          <span className="text-xs text-gray-400">({product.reviewCount})</span>
        </div>

        {/* Sparkline */}
        <div className="flex items-center gap-2 mt-2">
          <Sparkline data={product.priceHistory} width={60} height={16} />
          <span className="text-[11px] text-gray-400">6mo price</span>
        </div>

        {/* Highlights */}
        <div className="mt-3 space-y-1">
          {product.highlights.slice(0, 2).map((h, i) => (
            <p
              key={i}
              className="text-[13px] text-gray-600 flex items-start gap-1"
            >
              <span className="text-[#E63329] mt-px">●</span>
              {h}
            </p>
          ))}
        </div>

        {/* Expand toggle */}
        <button
          onClick={onToggleExpand}
          className="flex items-center gap-1 mt-2 text-[13px] text-gray-500 hover:text-[#1A1A1A] transition-colors"
        >
          <ChevronDown
            className={`w-3 h-3 transition-transform ${isExpanded ? "rotate-180" : ""}`}
          />
          {isExpanded ? "Less" : "All specs"}
        </button>

        {/* Expanded specs */}
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="mt-2 pt-2 border-t border-gray-100 space-y-1">
                {Object.entries(product.specs).map(([key, value]) => (
                  <div key={key} className="flex justify-between text-[13px]">
                    <span className="text-gray-400">{key}</span>
                    <span className="text-gray-700 font-medium">{value}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Add to cart */}
        <button
          onClick={() =>
            addToCart({
              id: product.id,
              name: product.name,
              price: product.price,
            })
          }
          className="
            mt-3 w-full flex items-center justify-center gap-1.5
            py-2 rounded-xl text-sm font-semibold
            bg-[#E63329] text-white
            hover:bg-red-600 active:scale-[0.97] transition-all
          "
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          Add to picks
        </button>
      </div>
    </div>
  );
}
