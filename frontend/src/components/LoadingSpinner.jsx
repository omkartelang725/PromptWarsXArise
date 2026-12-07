import React from 'react';

export default function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div className="flex items-center justify-center py-12 text-muted gap-3">
      <span className="w-4 h-4 rounded-full border-2 border-rule border-t-forest animate-spin" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}
