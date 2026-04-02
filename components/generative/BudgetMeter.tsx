"use client";

interface BudgetMeterProps {
  budget: number;
  products: Array<{ name: string; price: number }>;
}

export function BudgetMeter({ budget, products }: BudgetMeterProps) {
  const maxPrice = Math.max(...products.map((p) => p.price), budget);

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
          Budget
        </span>
        <span className="text-sm font-mono font-bold text-[#1A1A1A]">${budget}</span>
      </div>

      <div className="space-y-2">
        {products.map((product, i) => {
          const percentage = (product.price / maxPrice) * 100;
          const overBudget = product.price > budget;

          return (
            <div key={i} className="flex items-center gap-3">
              <span className="text-[13px] text-gray-600 w-28 truncate shrink-0">
                {product.name}
              </span>
              <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-700 ease-out ${
                    overBudget ? "bg-red-400" : "bg-[#E63329]"
                  }`}
                  style={{ width: `${percentage}%` }}
                />
              </div>
              <span
                className={`text-[13px] font-mono font-medium w-14 text-right ${
                  overBudget ? "text-red-500" : "text-gray-700"
                }`}
              >
                ${product.price}
              </span>
            </div>
          );
        })}
      </div>

      <div className="relative mt-2 ml-[7.5rem] mr-14">
        <div
          className="absolute top-0 h-full border-l-2 border-dashed border-[#1A1A1A]/30"
          style={{ left: `${(budget / maxPrice) * 100}%` }}
        />
      </div>
    </div>
  );
}
