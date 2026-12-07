import React from 'react';

export default function EmptyState({ title, description, action }) {
  return (
    <div className="rounded-[6px] border border-dashed border-ink/35 bg-ivory p-10 text-center flex flex-col items-center justify-center">
      <h3 className="font-display text-lg font-semibold text-ink">{title}</h3>
      <p className="text-sm text-muted max-w-md mt-1.5 mb-5">{description}</p>
      {action}
    </div>
  );
}
