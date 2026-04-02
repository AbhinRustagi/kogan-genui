"use client";

import { useState } from "react";
import { useInteractionStore } from "@/stores/interaction-store";
import { ProductCard } from "./ProductCard";
import { ProductDetail } from "./ProductDetail";
import { BudgetMeter } from "./BudgetMeter";

interface ComparisonBoardProps {
  products: Array<{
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
  }>;
  requirements: string[];
  budget?: number;
  topPickId: string;
}

export function ComparisonBoard({
  products,
  requirements,
  budget,
  topPickId,
}: ComparisonBoardProps) {
  const { expandedCardId, setExpandedCard } = useInteractionStore();
  const [detailProductId, setDetailProductId] = useState<string | null>(null);

  if (!products || products.length === 0) {
    return <ComparisonBoardSkeleton />;
  }

  const detailProduct = detailProductId
    ? products.find((p) => p.id === detailProductId) ?? null
    : null;

  return (
    <div className="space-y-3">
      {budget && (
        <BudgetMeter
          budget={budget}
          products={products.map((p) => ({ name: p.name, price: p.price }))}
        />
      )}

      <div className="flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory scrollbar-hide">
        {products.map((product, index) => (
          <div key={product.id ?? index} className="snap-start flex-shrink-0 w-[280px]">
            <ProductCard
              product={product}
              requirements={requirements}
              isTopPick={product.id === topPickId}
              isExpanded={expandedCardId === product.id}
              onToggleExpand={() =>
                setExpandedCard(expandedCardId === product.id ? null : product.id)
              }
              onViewDetails={() => setDetailProductId(product.id)}
            />
          </div>
        ))}
      </div>

      {topPickId && (
        <div className="flex items-center gap-2 px-3 py-1.5 bg-red-50 border border-red-200 rounded-full w-fit">
          <span className="text-sm font-medium text-red-800">
            Top pick for your needs
          </span>
        </div>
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

function ComparisonBoardSkeleton() {
  return (
    <div className="space-y-3">
      <div className="h-8 w-48 rounded-full bg-red-50 animate-pulse" />
      <div className="flex gap-4 overflow-x-auto pb-2">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="flex-shrink-0 w-[280px] h-[360px] rounded-2xl bg-red-50/50 animate-pulse"
            style={{ animationDelay: `${i * 100}ms` }}
          />
        ))}
      </div>
    </div>
  );
}
