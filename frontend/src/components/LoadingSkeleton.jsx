import React from 'react';

/**
 * Accessible loading skeleton for page views.
 */
export default function LoadingSkeleton({ label = 'Loading...', rows = 3 }) {
  return (
    <div
      className="space-y-4 py-4"
      role="status"
      aria-busy="true"
      aria-live="polite"
      aria-label={label}
    >
      <div className="h-8 w-64 rounded-[4px] bg-ledger animate-pulse" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {Array.from({ length: rows }).map((_, idx) => (
          <div
            key={idx}
            className="card-surface p-5 space-y-3"
          >
            <div className="h-3 w-24 rounded bg-ledger animate-pulse" />
            <div className="h-6 w-32 rounded bg-ledger animate-pulse" />
            <div className="h-3 w-full rounded bg-ledger animate-pulse" />
          </div>
        ))}
      </div>
      <span className="sr-only">{label}</span>
    </div>
  );
}
