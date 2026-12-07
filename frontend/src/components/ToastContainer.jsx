import React from 'react';
import { X } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export default function ToastContainer() {
  const { toasts, removeToast } = useToast();

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
    >
      {toasts.map((t) => {
        const isError = t.type === 'error';
        return (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-start gap-3 rounded-[6px] border px-4 py-3 shadow-hard-sm transition-all ${
              isError
                ? 'bg-[#FEF2F2] border-[#991B1B] text-[#7F1D1D]'
                : 'bg-ivory border-ink text-ink'
            }`}
          >
            <span
              className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${
                isError ? 'bg-[#991B1B]' : 'bg-forest'
              }`}
              aria-hidden="true"
            />
            <p className="text-sm font-medium flex-1">{t.message}</p>
            <button
              onClick={() => removeToast(t.id)}
              className="text-muted hover:text-ink"
              aria-label="Close notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
