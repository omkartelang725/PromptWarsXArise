import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

/**
 * Accessible inline error banner/card with an optional retry button.
 */
export default function ErrorState({
  title = 'Could not load this section',
  message = 'Please check your connection and try again.',
  onRetry,
}) {
  return (
    <div
      role="alert"
      aria-live="assertive"
      className="rounded-[6px] border border-[#991B1B]/40 bg-[#FEF2F2] p-6 text-center max-w-xl mx-auto my-6"
    >
      <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#FEE2E2] text-[#991B1B] mb-3">
        <AlertTriangle className="w-5 h-5" aria-hidden="true" />
      </div>
      <h2 className="font-display text-lg font-bold text-ink">{title}</h2>
      <p className="text-sm text-muted mt-1">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="btn-secondary mt-4 inline-flex items-center gap-2 text-xs"
        >
          <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
          Retry
        </button>
      )}
    </div>
  );
}
