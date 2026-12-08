import { useEffect, useState } from 'react';

/**
 * Debounce a rapidly changing value to avoid redundant renders or requests.
 * @template T
 * @param {T} value
 * @param {number} [delayMs=250]
 * @returns {T}
 */
export function useDebounce(value, delayMs = 250) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
