'use client';

import React, { useEffect } from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';

interface SaveToastProps {
  message: string;
  variant?: 'success' | 'error';
  onDismiss: () => void;
  durationMs?: number;
}

/**
 * Floating confirmation popup that auto-dismisses after ~2.8 seconds.
 */
export default function SaveToast({
  message,
  variant = 'success',
  onDismiss,
  durationMs = 2800,
}: SaveToastProps) {
  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(onDismiss, durationMs);
    return () => window.clearTimeout(timer);
  }, [message, onDismiss, durationMs]);

  if (!message) return null;

  const isError = variant === 'error';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed right-5 top-5 z-[100] flex max-w-sm items-center gap-3 rounded-[14px] border px-4 py-3 shadow-lg transition-all duration-200 ${
        isError
          ? 'border-[#FCA5A5] bg-[#FEF2F2] text-[#991B1B]'
          : 'border-[#27272A] bg-[#111111] text-white'
      }`}
    >
      {isError ? (
        <AlertCircle size={18} className="shrink-0 text-[#DC2626]" />
      ) : (
        <CheckCircle2 size={18} className="shrink-0 text-[#22C55E]" />
      )}
      <div className="min-w-0 flex-1 text-[13px] font-medium leading-snug">
        {message}
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className={`shrink-0 rounded-md p-1 transition-colors ${
          isError
            ? 'text-[#991B1B]/70 hover:bg-[#FEE2E2] hover:text-[#991B1B]'
            : 'text-white/60 hover:bg-white/10 hover:text-white'
        }`}
      >
        <X size={14} />
      </button>
    </div>
  );
}
