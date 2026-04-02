"use client";

import { useState } from "react";
import { Star, ShoppingBag, Eye, ChevronDown } from "lucide-react";
import { ProductDetail } from "./ProductDetail";
import { useInteractionStore } from "@/stores/interaction-store";

interface GridProduct {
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
}

interface ProductGridProps {
  products: GridProduct[];
  title: string;
  initialVisible?: number;
  topPickId?: string;
}

export function ProductGrid({
  products,
  title,
  initialVisible = 6,
  topPickId,
}: ProductGridProps) {
  const [expanded, setExpanded] = useState(false);
  const [detailProductId, setDetailProductId] = useState<string | null>(null);
  const { addToCart } = useInteractionStore();

  if (!products || products.length === 0) return null;

  const visible = expanded ? products : products.slice(0, initialVisible);
  const hasMore = products.length > initialVisible;

  const detailProduct = detailProductId
    ? products.find((p) => p.id === detailProductId) ?? null
    : null;

  return (
    <div className="space-y-3">
      <h3 className="text-base font-semibold text-[#1A1A1A]">{title}</h3>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {visible.map((product) => {
          const discount = product.originalPrice
            ? Math.round(
                ((product.originalPrice - product.price) /
                  product.originalPrice) *
                  100,
              )
            : 0;
          const isTopPick = product.id === topPickId;

          return (
            <div
              key={product.id}
              className={`bg-white rounded-xl border overflow-hidden transition-all ${
                isTopPick
                  ? "border-[#E63329] ring-1 ring-[#E63329]/20"
                  : "border-gray-200"
              }`}
            >
              <button
                onClick={() => setDetailProductId(product.id)}
                className="relative w-full h-28 bg-gray-50 flex items-center justify-center group"
              >
                {product.image && product.image.startsWith("http") ? (
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-3xl opacity-20">📦</div>
                )}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 text-white text-xs font-medium bg-black/50 px-2 py-1 rounded-full">
                    <Eye className="w-3 h-3" />
                    Details
                  </span>
                </div>
                {isTopPick && (
                  <span className="absolute top-1.5 left-1.5 bg-[#E63329] text-white text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-full">
                    Top Pick
                  </span>
                )}
                {discount > 0 && (
                  <span className="absolute top-1.5 right-1.5 bg-green-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                    -{discount}%
                  </span>
                )}
              </button>

              <div className="p-2.5">
                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
                  {product.brand}
                </p>
                <h4 className="text-xs font-bold text-[#1A1A1A] leading-tight mt-0.5 line-clamp-2">
                  {product.name}
                </h4>

                <div className="flex items-baseline gap-1.5 mt-1.5">
                  <span className="text-sm font-mono font-bold text-[#1A1A1A]">
                    ${product.price}
                  </span>
                  {product.originalPrice && (
                    <span className="text-[10px] font-mono text-gray-400 line-through">
                      ${product.originalPrice}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1 mt-1">
                  <Star className="w-2.5 h-2.5 fill-[#E63329] text-[#E63329]" />
                  <span className="text-[11px] text-gray-600">
                    {product.rating} ({product.reviewCount})
                  </span>
                </div>

                <button
                  onClick={() =>
                    addToCart({
                      id: product.id,
                      name: product.name,
                      price: product.price,
                    })
                  }
                  className="mt-2 w-full flex items-center justify-center gap-1 py-1.5 rounded-lg text-xs font-semibold bg-[#E63329] text-white hover:bg-red-600 active:scale-[0.97] transition-all"
                >
                  <ShoppingBag className="w-3 h-3" />
                  Add
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {hasMore && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-1.5 mx-auto text-sm font-medium text-gray-500 hover:text-[#1A1A1A] transition-colors"
        >
          <ChevronDown
            className={`w-4 h-4 transition-transform ${expanded ? "rotate-180" : ""}`}
          />
          {expanded
            ? "Show less"
            : `Show ${products.length - initialVisible} more`}
        </button>
      )}

      {detailProduct && (
        <ProductDetail
          product={detailProduct}
          isTopPick={detailProduct.id === topPickId}
          open={true}
          onClose={() => setDetailProductId(null)}
        />
      )}
    </div>
  );
}
