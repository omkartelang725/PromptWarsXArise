import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  MousePointerClick,
  Heart,
  ShoppingBag,
  IndianRupee,
  Save,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

const PIE_COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#0ea5e9'];

export default function AnalyticsPage() {
  const { business } = useAuth();
  const { addToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [selectedCampaignId, setSelectedCampaignId] = useState('');
  const [metricsForm, setMetricsForm] = useState({
    reach: 0,
    clicks: 0,
    engagement: 0,
    conversions: 0,
    revenue: 0,
  });
  const [savingMetrics, setSavingMetrics] = useState(false);

  const [insightScope, setInsightScope] = useState('all');
  const [report, setReport] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [aRes, iRes] = await Promise.all([
        api.get('/analytics'),
        api.get('/analytics/insights'),
      ]);
      setData(aRes);
      setReport(iRes.report || null);
      if (aRes.campaigns?.length > 0) {
        const first = aRes.campaigns[0];
        setSelectedCampaignId(String(first.campaign_id));
        setMetricsForm({
          reach: first.reach,
          clicks: first.clicks,
          engagement: first.engagement,
          conversions: first.conversions,
          revenue: first.revenue,
        });
      }
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (business) loadAll();
  }, [business?.id]);

  const handleSelectCampaign = (cid) => {
    setSelectedCampaignId(cid);
    const found = data?.campaigns?.find((c) => String(c.campaign_id) === String(cid));
    if (found) {
      setMetricsForm({
        reach: found.reach,
        clicks: found.clicks,
        engagement: found.engagement,
        conversions: found.conversions,
        revenue: found.revenue,
      });
    }
  };

  const handleUpdateMetrics = async (e) => {
    e.preventDefault();
    if (!selectedCampaignId) return;
    setSavingMetrics(true);
    try {
      await api.put(`/analytics/${selectedCampaignId}`, {
        reach: Number(metricsForm.reach),
        clicks: Number(metricsForm.clicks),
        engagement: Number(metricsForm.engagement),
        conversions: Number(metricsForm.conversions),
        revenue: Number(metricsForm.revenue),
      });
      const updated = await api.get('/analytics');
      setData(updated);
      addToast('Campaign metrics updated! Charts recalculated.');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSavingMetrics(false);
    }
  };

  const handleGenerateInsights = async () => {
    setAnalyzing(true);
    try {
      const payload =
        insightScope === 'all' ? {} : { campaign_id: Number(insightScope) };
      const res = await api.post('/analytics/insights', payload);
      setReport(res.report);
      addToast('AI performance suggestions refreshed!');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setAnalyzing(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading analytics & AI insights..." />;

  const campaigns = data?.campaigns || [];
  const summary = data?.summary || {
    reach: 0,
    clicks: 0,
    engagement: 0,
    conversions: 0,
    revenue: 0,
    engagement_rate: 0,
  };

  if (campaigns.length === 0) {
    return (
      <EmptyState
        icon={TrendingUp}
        title="No campaign analytics yet"
        description="Save a campaign in the Campaigns tab first—analytics and AI improvement suggestions will appear here automatically."
      />
    );
  }

  const kpis = [
    { label: 'Total Reach', value: summary.reach.toLocaleString('en-IN'), icon: TrendingUp, cls: 'bg-indigo-50 text-indigo-600' },
    { label: 'Total Clicks', value: summary.clicks.toLocaleString('en-IN'), icon: MousePointerClick, cls: 'bg-sky-50 text-sky-600' },
    { label: 'Engagement', value: `${summary.engagement.toLocaleString('en-IN')} (${summary.engagement_rate}%)`, icon: Heart, cls: 'bg-rose-50 text-rose-600' },
    { label: 'Conversions', value: summary.conversions.toLocaleString('en-IN'), icon: ShoppingBag, cls: 'bg-emerald-50 text-emerald-600' },
    { label: 'Revenue', value: `₹${Math.round(summary.revenue).toLocaleString('en-IN')}`, icon: IndianRupee, cls: 'bg-amber-50 text-amber-600' },
  ];

  const barData = campaigns.map((c) => ({
    name: c.campaign_title.length > 18 ? c.campaign_title.slice(0, 18) + '…' : c.campaign_title,
    Reach: c.reach,
    Clicks: c.clicks,
    Engagement: c.engagement,
    Conversions: c.conversions,
  }));

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {k.label}
                </span>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${k.cls}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <p className="text-xl font-extrabold text-slate-900">{k.value}</p>
            </div>
          );
        })}
      </div>

      {/* Charts Row: Line + Pie */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
          <h3 className="text-base font-bold text-slate-900">7-Day Performance Trend</h3>
          <p className="text-xs text-slate-500 mb-4">Daily reach, clicks & revenue across campaigns</p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.daily_trend || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                <YAxis yAxisId="left" tick={{ fontSize: 12 }} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line yAxisId="left" type="monotone" dataKey="reach" name="Reach" stroke="#4f46e5" strokeWidth={2.5} dot={{ r: 3 }} />
                <Line yAxisId="left" type="monotone" dataKey="clicks" name="Clicks" stroke="#0ea5e9" strokeWidth={2.5} dot={{ r: 3 }} />
                <Line yAxisId="right" type="monotone" dataKey="revenue" name="Revenue (₹)" stroke="#10b981" strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
          <h3 className="text-base font-bold text-slate-900">Channel Contribution</h3>
          <p className="text-xs text-slate-500 mb-4">Traffic share by platform (%)</p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.channel_share || []}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={88}
                  paddingAngle={3}
                >
                  {(data.channel_share || []).map((entry, idx) => (
                    <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => `${v}%`} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bar Chart + Live Update Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
          <h3 className="text-base font-bold text-slate-900">Campaign Comparison</h3>
          <p className="text-xs text-slate-500 mb-4">Clicks, engagement & conversions by campaign</p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="Clicks" fill="#4f46e5" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Engagement" fill="#0ea5e9" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Conversions" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Update Campaign Numbers */}
        <form
          onSubmit={handleUpdateMetrics}
          className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-4"
        >
          <div>
            <h3 className="text-base font-bold text-slate-900">Update Campaign Numbers</h3>
            <p className="text-xs text-slate-500">
              Log latest reach, clicks, conversions & sales to update charts and AI advice
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Select Campaign</label>
            <select
              value={selectedCampaignId}
              onChange={(e) => handleSelectCampaign(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            >
              {campaigns.map((c) => (
                <option key={c.campaign_id} value={c.campaign_id}>
                  {c.campaign_title}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Reach</label>
              <input
                type="number"
                min="0"
                value={metricsForm.reach}
                onChange={(e) => setMetricsForm({ ...metricsForm, reach: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Clicks</label>
              <input
                type="number"
                min="0"
                value={metricsForm.clicks}
                onChange={(e) => setMetricsForm({ ...metricsForm, clicks: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Engagement</label>
              <input
                type="number"
                min="0"
                value={metricsForm.engagement}
                onChange={(e) => setMetricsForm({ ...metricsForm, engagement: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Conversions</label>
              <input
                type="number"
                min="0"
                value={metricsForm.conversions}
                onChange={(e) => setMetricsForm({ ...metricsForm, conversions: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Revenue (₹)</label>
            <input
              type="number"
              min="0"
              step="10"
              value={metricsForm.revenue}
              onChange={(e) => setMetricsForm({ ...metricsForm, revenue: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={savingMetrics}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 text-white py-2.5 text-sm font-semibold hover:bg-indigo-700 transition disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            {savingMetrics ? 'Updating...' : 'Save Updated Metrics'}
          </button>
        </form>
      </div>

      {/* Feature 7: AI Improvement Suggestions */}
      <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Lightbulb className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                AI Improvement Suggestions
              </h3>
              <p className="text-xs text-slate-500">
                Actionable next steps generated directly from your campaign numbers
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={insightScope}
              onChange={(e) => setInsightScope(e.target.value)}
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700"
            >
              <option value="all">All Campaigns Combined</option>
              {campaigns.map((c) => (
                <option key={c.campaign_id} value={c.campaign_id}>
                  {c.campaign_title}
                </option>
              ))}
            </select>
            <button
              onClick={handleGenerateInsights}
              disabled={analyzing}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 text-white px-4 py-2 text-xs font-bold hover:bg-amber-600 transition disabled:opacity-60"
            >
              <Sparkles className="w-4 h-4" />
              {analyzing ? 'Analyzing...' : 'Generate Fresh AI Insights'}
            </button>
          </div>
        </div>

        {analyzing ? (
          <LoadingSpinner label="Reviewing conversion funnels & channel ROI..." />
        ) : report ? (
          <div className="space-y-5">
            {/* What Worked / What Didn't */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5 mb-1.5">
                  <CheckCircle2 className="w-4 h-4" /> What Worked
                </h4>
                <p className="text-sm text-emerald-950 leading-relaxed">{report.worked_summary}</p>
              </div>
              <div className="rounded-xl bg-rose-50 border border-rose-200 p-4">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-rose-800 flex items-center gap-1.5 mb-1.5">
                  <AlertTriangle className="w-4 h-4" /> What Didn't Work
                </h4>
                <p className="text-sm text-rose-950 leading-relaxed">{report.didnt_work_summary}</p>
              </div>
            </div>

            {/* Actionable Suggestions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(report.suggestions || []).map((s, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200 p-4 bg-slate-50/60 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full">
                        {s.category}
                      </span>
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                          s.priority === 'High'
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {s.priority} Priority
                      </span>
                    </div>
                    <h5 className="font-bold text-sm text-slate-900">{s.title}</h5>
                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{s.action}</p>
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-slate-200/70 text-xs font-bold text-emerald-700">
                    Expected Lift: {s.expected_lift}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-sm text-slate-500 text-center py-6">
            Click "Generate Fresh AI Insights" to inspect what worked and get tailored recommendations.
          </p>
        )}
      </div>
    </div>
  );
}
