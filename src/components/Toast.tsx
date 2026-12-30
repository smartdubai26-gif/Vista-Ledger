import React from 'react';
import { Check, X } from 'lucide-react';

interface ToastProps {
  message: string | null;
  onDismiss: () => void;
}

export const Toast: React.FC<ToastProps> = ({ message, onDismiss }) => {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 animate-toast-in max-w-sm"
    >
      <div className="flex items-center gap-3 rounded-lg bg-slate-900 text-white px-4 py-3 shadow-lg border border-slate-700/70">
        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-emerald-500 text-slate-950 shrink-0">
          <Check size={12} strokeWidth={3} />
        </span>
        <p className="text-sm font-medium leading-snug">{message}</p>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="ml-1 text-slate-400 hover:text-white cursor-pointer shrink-0"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
};
