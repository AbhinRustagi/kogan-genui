"use client";

import { Star } from "lucide-react";
import { useAppStore } from "@/stores/app-store";
import type { ExtractedProduct } from "@/stores/app-store";

export function MatchesPanel() {
  const { extractedProducts, selectedProductId, setSelectedProductId, view } =
    useAppStore();

  if (view === "welcome") {
    return (
      <div className="panel panel-left p-4">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
          Matches
        </p>
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="text-3xl mb-2 opacity-20">🔍</div>
          <p className="text-sm text-gray-400">
            Ask a question to see product matches here
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="panel panel-left p-3">
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 px-1">
        Matches
        {extractedProducts.length > 0 && (
          <span className="ml-1.5 text-[#E63329]">
            {extractedProducts.length}
          </span>
        )}
      </p>

      {extractedProducts.length === 0 ? (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-20 rounded-lg bg-gray-100 animate-pulse"
              style={{ animationDelay: `${i * 100}ms` }}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-1.5">
          {extractedProducts.map((product) => (
            <MatchCard
              key={product.id}
              product={product}
              isSelected={selectedProductId === product.id}
              onSelect={() =>
                setSelectedProductId(
                  selectedProductId === product.id ? null : product.id,
                )
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}

function MatchCard({
  product,
  isSelected,
  onSelect,
}: {
  product: ExtractedProduct;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const discount = product.originalPrice
    ? Math.round(
        ((product.originalPrice - product.price) / product.originalPrice) * 100,
      )
    : 0;

  return (
    <button
      onClick={onSelect}
      className={`
        w-full text-left rounded-lg p-2.5 transition-all duration-150
        ${
          isSelected
            ? "bg-white border-l-2 border-[#E63329] shadow-sm pl-2"
            : "bg-transparent hover:bg-white/70 border-l-2 border-transparent"
        }
      `}
    >
      <div className="flex gap-2.5">
        {/* Thumbnail */}
        <div className="w-12 h-12 rounded-md bg-gray-100 overflow-hidden shrink-0">
          {product.image && product.image.startsWith("http") ? (
            <img
              src={product.image}
              alt=""
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-lg opacity-20">
              📦
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider leading-none">
            {product.brand}
          </p>
          <p className="text-xs font-semibold text-[#1A1A1A] leading-tight mt-0.5 line-clamp-2">
            {product.name}
          </p>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-sm font-mono font-bold text-[#1A1A1A]">
              ${product.price}
            </span>
            {discount > 0 && (
              <span className="text-[9px] font-bold text-green-600 bg-green-50 px-1 py-0.5 rounded">
                -{discount}%
              </span>
            )}
            {product.rating > 0 && (
              <span className="flex items-center gap-0.5 text-[10px] text-gray-400">
                <Star className="w-2.5 h-2.5 fill-[#E63329] text-[#E63329]" />
                {product.rating}
              </span>
            )}
          </div>
        </div>
      </div>
    </button>
  );
}
