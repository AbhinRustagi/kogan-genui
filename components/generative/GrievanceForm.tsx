"use client";

import { motion } from "framer-motion";
import { Send, AlertTriangle } from "lucide-react";
import { useState } from "react";
import { useToastStore } from "@/stores/toast-store";

const ISSUE_TYPES = [
  "Delivery Issue",
  "Product Defect",
  "Wrong Item Received",
  "Billing / Refund",
  "Order Cancellation",
  "Other",
] as const;

const PRIORITIES = ["Low", "Medium", "High"] as const;

interface GrievanceFormProps {
  orderId?: string;
  issueType?: string;
  subject?: string;
  description?: string;
  customerName?: string;
  customerEmail?: string;
}

export function GrievanceForm({
  orderId = "",
  issueType = "",
  subject = "",
  description = "",
  customerName = "",
  customerEmail = "",
}: GrievanceFormProps) {
  const addToast = useToastStore((s) => s.addToast);

  const [form, setForm] = useState({
    orderId,
    issueType: issueType || ISSUE_TYPES[0],
    subject,
    description,
    customerName,
    customerEmail,
    priority: "Medium" as (typeof PRIORITIES)[number],
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const update = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    // Simulate API call
    setTimeout(() => {
      setSubmitting(false);
      setSubmitted(true);
      addToast(
        `Issue #KOG-GR-${Date.now().toString(36).toUpperCase()} submitted. We'll get back to you within 24 hours.`,
        "success",
      );
    }, 1200);
  };

  if (submitted) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-green-50/60 border border-green-200 rounded-2xl p-6 text-center"
      >
        <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-3">
          <Send className="w-4.5 h-4.5 text-green-600" />
        </div>
        <p className="text-sm font-semibold text-[#1A1A1A]">Issue submitted</p>
        <p className="text-sm text-gray-500 mt-1">
          Our support team will review your case and respond within 24 hours.
        </p>
      </motion.div>
    );
  }

  return (
    <motion.form
      onSubmit={handleSubmit}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden"
    >
      {/* Header */}
      <div className="px-4 pt-4 pb-3 border-b border-gray-100 flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-full bg-amber-50 flex items-center justify-center">
          <AlertTriangle className="w-4 h-4 text-amber-600" />
        </div>
        <div>
          <p className="text-sm font-bold text-[#1A1A1A]">Raise an Issue</p>
          <p className="text-xs text-gray-500">We'll investigate and get back to you</p>
        </div>
      </div>

      <div className="p-4 space-y-3.5">
        {/* Row: Order ID + Issue Type */}
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Order ID (optional)">
            <input
              type="text"
              value={form.orderId}
              onChange={(e) => update("orderId", e.target.value)}
              placeholder="e.g. KOG-20260328-001"
              className="form-input"
            />
          </FormField>
          <FormField label="Issue Type">
            <select
              value={form.issueType}
              onChange={(e) => update("issueType", e.target.value)}
              className="form-input"
            >
              {ISSUE_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </FormField>
        </div>

        {/* Row: Name + Email */}
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Your Name">
            <input
              type="text"
              value={form.customerName}
              onChange={(e) => update("customerName", e.target.value)}
              placeholder="Jane Smith"
              className="form-input"
            />
          </FormField>
          <FormField label="Email">
            <input
              type="email"
              value={form.customerEmail}
              onChange={(e) => update("customerEmail", e.target.value)}
              placeholder="jane@example.com"
              className="form-input"
            />
          </FormField>
        </div>

        {/* Subject */}
        <FormField label="Subject">
          <input
            type="text"
            value={form.subject}
            onChange={(e) => update("subject", e.target.value)}
            placeholder="Brief summary of your issue"
            className="form-input"
          />
        </FormField>

        {/* Description */}
        <FormField label="Description">
          <textarea
            value={form.description}
            onChange={(e) => update("description", e.target.value)}
            rows={3}
            placeholder="Please describe your issue in detail..."
            className="form-input resize-none"
          />
        </FormField>

        {/* Priority */}
        <FormField label="Priority">
          <div className="flex gap-2">
            {PRIORITIES.map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => update("priority", level)}
                className={`flex-1 py-1.5 text-xs font-medium rounded-lg border transition-all ${
                  form.priority === level
                    ? level === "High"
                      ? "bg-red-50 border-red-300 text-red-700"
                      : level === "Medium"
                        ? "bg-amber-50 border-amber-300 text-amber-700"
                        : "bg-blue-50 border-blue-300 text-blue-700"
                    : "bg-white border-gray-200 text-gray-500 hover:border-gray-300"
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </FormField>

        {/* Submit */}
        <button
          type="submit"
          disabled={submitting || !form.subject.trim()}
          className="w-full flex items-center justify-center gap-2 bg-[#E63329] text-white font-semibold text-sm py-2.5 rounded-xl hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {submitting ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Submitting...
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              Submit Issue
            </>
          )}
        </button>
      </div>
    </motion.form>
  );
}

function FormField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-500 mb-1">{label}</label>
      {children}
    </div>
  );
}
