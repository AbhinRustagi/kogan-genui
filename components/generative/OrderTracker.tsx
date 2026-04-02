"use client";

import { motion } from "framer-motion";
import {
  Package,
  CheckCircle2,
  Truck,
  MapPin,
  CircleDot,
  Clock,
  Copy,
  Check,
} from "lucide-react";
import { useState } from "react";
import type { OrderStatus } from "@/lib/types";

const STATUS_STEPS: { key: OrderStatus; label: string; icon: typeof Package }[] = [
  { key: "placed", label: "Placed", icon: Package },
  { key: "confirmed", label: "Confirmed", icon: CheckCircle2 },
  { key: "processing", label: "Processing", icon: CircleDot },
  { key: "shipped", label: "Shipped", icon: Truck },
  { key: "out_for_delivery", label: "Out for Delivery", icon: MapPin },
  { key: "delivered", label: "Delivered", icon: CheckCircle2 },
];

interface OrderTrackerProps {
  orderId: string;
  items: Array<{ name: string; quantity: number; price: number; image: string }>;
  total: number;
  currentStatus: OrderStatus;
  statusHistory: Array<{
    status: OrderStatus;
    timestamp: string;
    description: string;
  }>;
  estimatedDelivery: string;
  trackingNumber?: string;
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-AU", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

function formatTimestamp(isoStr: string): string {
  const date = new Date(isoStr);
  return date.toLocaleString("en-AU", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      onClick={handleCopy}
      className="ml-1.5 text-gray-400 hover:text-gray-600 transition-colors"
      title="Copy tracking number"
    >
      {copied ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
    </button>
  );
}

export function OrderTracker({
  orderId,
  items,
  total,
  currentStatus,
  statusHistory,
  estimatedDelivery,
  trackingNumber,
}: OrderTrackerProps) {
  const currentStepIndex = STATUS_STEPS.findIndex((s) => s.key === currentStatus);
  const completedStatuses = new Set(statusHistory.map((e) => e.status));
  const historyByStatus = new Map(statusHistory.map((e) => [e.status, e]));

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden"
    >
      {/* Header */}
      <div className="px-4 pt-4 pb-3 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500 font-medium">Order</p>
            <p className="text-sm font-bold text-[#1A1A1A] font-mono">{orderId}</p>
          </div>
          <StatusBadge status={currentStatus} />
        </div>
        {trackingNumber && (
          <div className="mt-2 flex items-center text-xs text-gray-500">
            <Truck className="w-3.5 h-3.5 mr-1.5" />
            <span className="font-mono">{trackingNumber}</span>
            <CopyButton text={trackingNumber} />
          </div>
        )}
      </div>

      {/* Items */}
      <div className="px-4 py-3 border-b border-gray-100">
        <div className="space-y-2">
          {items.map((item, i) => (
            <div key={i} className="flex items-center gap-3">
              <img
                src={item.image}
                alt={item.name}
                className="w-10 h-10 rounded-lg object-cover bg-gray-100"
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-[#1A1A1A] font-medium truncate">{item.name}</p>
                <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
              </div>
              <p className="text-sm font-mono font-medium text-[#1A1A1A]">${item.price}</p>
            </div>
          ))}
        </div>
        <div className="mt-2 pt-2 border-t border-gray-50 flex justify-between">
          <span className="text-xs text-gray-500">Total</span>
          <span className="text-sm font-bold font-mono text-[#1A1A1A]">${total}</span>
        </div>
      </div>

      {/* Timeline */}
      <div className="px-4 py-3">
        <div className="flex items-center gap-1.5 mb-3">
          <Clock className="w-3.5 h-3.5 text-gray-400" />
          <span className="text-xs text-gray-500">
            {currentStatus === "delivered"
              ? "Delivered"
              : `Est. delivery: ${formatDate(estimatedDelivery)}`}
          </span>
        </div>

        <div className="relative">
          {STATUS_STEPS.map((step, i) => {
            const isCompleted = completedStatuses.has(step.key);
            const isCurrent = step.key === currentStatus;
            const historyEvent = historyByStatus.get(step.key);
            const isPast = i <= currentStepIndex;
            const Icon = step.icon;

            return (
              <div key={step.key} className="flex gap-3 relative">
                {/* Connector line */}
                {i < STATUS_STEPS.length - 1 && (
                  <div
                    className={`absolute left-[13px] top-[26px] w-0.5 h-[calc(100%-2px)] ${
                      isPast && i < currentStepIndex ? "bg-[#E63329]" : "bg-gray-200"
                    }`}
                  />
                )}

                {/* Icon */}
                <div
                  className={`relative z-10 flex items-center justify-center w-[26px] h-[26px] rounded-full shrink-0 ${
                    isCurrent
                      ? "bg-[#E63329] text-white ring-4 ring-red-50"
                      : isCompleted
                        ? "bg-[#E63329] text-white"
                        : "bg-gray-100 text-gray-400"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </div>

                {/* Text */}
                <div className={`pb-4 ${i === STATUS_STEPS.length - 1 ? "pb-0" : ""}`}>
                  <p
                    className={`text-sm font-medium ${
                      isCurrent
                        ? "text-[#1A1A1A]"
                        : isCompleted
                          ? "text-gray-700"
                          : "text-gray-400"
                    }`}
                  >
                    {step.label}
                  </p>
                  {historyEvent && (
                    <p className="text-xs text-gray-500 mt-0.5">
                      {historyEvent.description} · {formatTimestamp(historyEvent.timestamp)}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}

function StatusBadge({ status }: { status: OrderStatus }) {
  const styles: Record<OrderStatus, string> = {
    placed: "bg-blue-50 text-blue-700",
    confirmed: "bg-indigo-50 text-indigo-700",
    processing: "bg-amber-50 text-amber-700",
    shipped: "bg-purple-50 text-purple-700",
    out_for_delivery: "bg-orange-50 text-orange-700",
    delivered: "bg-green-50 text-green-700",
  };

  const labels: Record<OrderStatus, string> = {
    placed: "Placed",
    confirmed: "Confirmed",
    processing: "Processing",
    shipped: "Shipped",
    out_for_delivery: "Out for Delivery",
    delivered: "Delivered",
  };

  return (
    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${styles[status]}`}>
      {labels[status]}
    </span>
  );
}
