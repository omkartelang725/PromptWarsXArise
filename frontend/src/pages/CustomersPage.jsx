import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import LoadingSkeleton from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';

const SegmentChart = lazy(() => import('../components/SegmentChart'));
const CHART_COLORS = ['#14532D', '#92400E', '#5E5A52', '#7C6F5B', '#2D6A4F'];

/**
 * Customer Segmentation page identifying local buyer groups, best channels, and peak hours.
 */
export default function CustomersPage() {
  const { business } = useAuth();
  const { addToast } = useToast();
  const [segments, setSegments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [generating, setGenerating] = useState(false);

  const loadSegments = useCallback(async () => {
    if (!business) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/segments');
      setSegments(res.segments || []);
    } catch (err) {
      setError(err.message || 'Could not load customer segments.');
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [business, addToast]);

  useEffect(() => {
    loadSegments();
  }, [loadSegments]);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const res = await api.post('/segments/generate');
      setSegments(res.segments || []);
      addToast('Customer groups updated.');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setGenerating(false);
    }
  };

  if (loading) return <LoadingSkeleton label="Loading customer segmentation..." rows={3} />;
  if (error) return <ErrorState title="Could not load segments" message={error} onRetry={loadSegments} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-rule">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink">
            Customer <span className="marker-hl">Segmentation</span>
          </h1>
          <p className="text-sm text-muted mt-1">
            Neighborhood buyer groups for {business?.name || 'your shop'} mapped to their best channel and peak hours.
          </p>
        </div>
        <button type="button" onClick={handleGenerate} disabled={generating} className="btn-primary shrink-0">
          {generating ? 'Analyzing...' : 'Refresh Segments'}
        </button>
      </div>

      <div aria-live="polite">
        {generating ? (
          <LoadingSkeleton label="Mapping local buyer groups..." rows={3} />
        ) : segments.length === 0 ? (
          <EmptyState
            title="No customer groups mapped yet"
            description="Generate local customer segments from your shop location, menu, and audience notes."
            action={
              <button type="button" onClick={handleGenerate} className="btn-primary">
                Identify Buyer Groups
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 card-surface p-6 flex flex-col justify-between">
              <div>
                <span className="label-caps">Estimated Walk-In &amp; Order Share</span>
                <h2 className="font-display text-lg font-bold text-ink mt-0.5">
                  Segment Distribution
                </h2>
              </div>
              <div className="my-2">
                <Suspense fallback={<LoadingSkeleton label="Loading chart..." rows={1} />}>
                  <SegmentChart segments={segments} />
                </Suspense>
              </div>
              <div className="divide-y divide-rule border-t border-rule pt-2">
                {segments.map((seg, idx) => (
                  <div key={seg.id || idx} className="py-2 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-[2px] shrink-0"
                        style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
                        aria-hidden="true"
                      />
                      <span className="font-medium text-ink">{seg.name}</span>
                    </div>
                    <span className="font-mono font-semibold text-ink">
                      {seg.size_percent}% (~{seg.estimated_count})
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              {segments.map((seg, idx) => (
                <article key={seg.id || idx} className="card-surface p-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2.5 border-b border-rule">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-3 h-3 rounded-[2px] shrink-0"
                        style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
                        aria-hidden="true"
                      />
                      <h2 className="font-display text-lg font-bold text-ink">{seg.name}</h2>
                    </div>
                    <span className="font-mono text-xs font-semibold text-forest">
                      {seg.size_percent}% share · ~{seg.estimated_count} locals
                    </span>
                  </div>

                  <p className="text-sm text-ink/90 mt-2.5 leading-relaxed">{seg.description}</p>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-rule/70">
                    <div className="flex flex-wrap gap-1.5">
                      {(seg.interests || []).map((tag, i) => (
                        <span
                          key={i}
                          className="text-[11px] font-medium bg-ledger border border-rule text-ink px-2 py-0.5 rounded-[4px]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <div className="font-mono text-xs text-muted">
                      Best: <strong className="text-ink">{seg.best_channel}</strong> · {seg.peak_time}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
