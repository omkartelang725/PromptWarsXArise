import React, { useState, useEffect } from 'react';
import { Users, Sparkles, Radio, Clock } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

const COLORS = ['#4f46e5', '#0ea5e9', '#10b981', '#f59e0b', '#ec4899'];

export default function CustomersPage() {
  const { business } = useAuth();
  const { addToast } = useToast();
  const [segments, setSegments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function load() {
      if (!business) return;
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
      addToast('Customer segments updated using your business profile!');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setGenerating(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading customer segments..." />;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">AI Customer Segmentation</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Discover who buys from {business?.name}, what they care about, and where to reach them
          </p>
        </div>
        <button
          onClick={handleGenerate}
          disabled={generating}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 text-white px-4 py-2.5 text-sm font-semibold hover:bg-indigo-700 transition disabled:opacity-60 shrink-0"
        >
          <Sparkles className="w-4 h-4" />
          {generating ? 'Analyzing Audience...' : 'Identify Segments with AI'}
        </button>
      </div>

      {generating ? (
        <LoadingSpinner label="Identifying your local customer groups..." />
      ) : segments.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No customer segments yet"
          description="Let MarketMate AI analyze your products and neighborhood to identify your highest-potential customer groups."
          action={
            <button
              onClick={handleGenerate}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 text-white px-4 py-2 text-sm font-semibold hover:bg-indigo-700"
            >
              <Sparkles className="w-4 h-4" /> Analyze My Customers
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Pie Chart */}
          <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 p-6 shadow-sm flex flex-col">
            <h3 className="text-base font-bold text-slate-900 mb-1">Audience Share</h3>
            <p className="text-xs text-slate-500 mb-4">Estimated local customer breakdown</p>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={segments}
                    dataKey="size_percent"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={95}
                    paddingAngle={3}
                  >
                    {segments.map((entry, idx) => (
                      <Cell key={entry.id || idx} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val) => `${val}%`} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Segment Cards */}
          <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-4">
            {segments.map((seg, idx) => (
              <div
                key={seg.id || idx}
                className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                      />
                      <h4 className="font-bold text-sm text-slate-900">{seg.name}</h4>
                    </div>
                    <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 shrink-0">
                      {seg.size_percent}% (~{seg.estimated_count})
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed mb-3">{seg.description}</p>

                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {(seg.interests || []).map((tag, i) => (
                      <span
                        key={i}
                        className="text-[11px] font-medium bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1 font-semibold text-indigo-700">
                    <Radio className="w-3.5 h-3.5" /> {seg.best_channel}
                  </span>
                  <span className="inline-flex items-center gap-1 text-slate-500">
                    <Clock className="w-3.5 h-3.5" /> {seg.peak_time}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
