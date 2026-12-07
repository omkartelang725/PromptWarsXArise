import React, { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

const CHART_COLORS = ['#14532D', '#D97706', '#5E5A52', '#9A8F7D', '#2D6A4F'];

export default function CustomersPage() {
  const { business } = useAuth();
  const { addToast } = useToast();
  const [segments, setSegments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function load() {
      if (!business) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const res = await api.get('/segments');
        if (mounted) setSegments(res.segments || []);
      } catch (err) {
        addToast(err.message, 'error');
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, [business?.id]);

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

  if (loading) return <LoadingSpinner label="Loading buyer groups..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-rule">
        <div>
          <h2 className="font-display text-2xl font-bold text-ink">
            Who buys from <span className="marker-hl">{business?.name}</span>
          </h2>
          <p className="text-sm text-muted mt-1">
            Neighborhood buyer groups mapped to their best channel and peak visiting hours.
          </p>
        </div>
        <button onClick={handleGenerate} disabled={generating} className="btn-primary shrink-0">
          {generating ? 'Analyzing...' : 'Refresh Segments'}
        </button>
      </div>

      {generating ? (
        <LoadingSpinner label="Mapping local buyer groups..." />
      ) : segments.length === 0 ? (
        <EmptyState
          title="No customer groups mapped yet"
          description="Generate local customer segments from your shop location, menu, and audience notes."
          action={
            <button onClick={handleGenerate} className="btn-primary">
              Identify Buyer Groups
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 card-surface p-6 flex flex-col justify-between">
            <div>
              <span className="label-caps">Estimated Walk-In &amp; Order Share</span>
              <h3 className="font-display text-lg font-bold text-ink mt-0.5">
                Segment Distribution
              </h3>
            </div>
            <div className="h-72 w-full my-2" role="img" aria-label="Customer segment distribution pie chart">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={segments}
                    dataKey="size_percent"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={82}
                    stroke="#FFFDF8"
                    strokeWidth={2}
                    label={({ name, size_percent }) => `${name.split(' ')[0]} ${size_percent}%`}
                    labelLine={false}
                  >
                    {segments.map((entry, idx) => (
                      <Cell key={entry.id || idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val) => `${val}%`} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="divide-y divide-rule border-t border-rule pt-2">
              {segments.map((seg, idx) => (
                <div key={seg.id || idx} className="py-2 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-[2px] shrink-0"
                      style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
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
              <div key={seg.id || idx} className="card-surface p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2.5 border-b border-rule">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-3 h-3 rounded-[2px] shrink-0"
                      style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
                    />
                    <h4 className="font-display text-lg font-bold text-ink">{seg.name}</h4>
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
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
