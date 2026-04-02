"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, CheckCircle2, AlertCircle, Info } from "lucide-react";
import { useToastStore } from "@/stores/toast-store";
import type { Toast } from "@/stores/toast-store";

const toastStyles: Record<Toast["type"], { bg: string; icon: typeof CheckCircle2; iconColor: string }> = {
  success: { bg: "bg-green-50 border-green-200", icon: CheckCircle2, iconColor: "text-green-600" },
  error: { bg: "bg-red-50 border-red-200", icon: AlertCircle, iconColor: "text-red-600" },
  info: { bg: "bg-blue-50 border-blue-200", icon: Info, iconColor: "text-blue-600" },
};

export function ToastContainer() {
  const { toasts, removeToast } = useToastStore();

  return (
    <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2 max-w-sm">
      <AnimatePresence>
        {toasts.map((toast) => {
          const style = toastStyles[toast.type];
          const Icon = style.icon;
          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 40, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className={`flex items-start gap-2.5 px-4 py-3 rounded-xl border shadow-lg ${style.bg}`}
            >
              <Icon className={`w-4.5 h-4.5 mt-0.5 shrink-0 ${style.iconColor}`} />
              <p className="text-sm text-[#1A1A1A] flex-1">{toast.message}</p>
              <button
                onClick={() => removeToast(toast.id)}
                className="text-gray-400 hover:text-gray-600 transition-colors shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
