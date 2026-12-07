import React, { useState, useEffect } from 'react';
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
} from 'recharts';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

const CHANNEL_COLORS = ['#14532D', '#D97706', '#5E5A52'];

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
    if (business) {
      loadAll();
    } else {
      setLoading(false);
    }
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
      addToast('Metrics saved and charts updated.');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSavingMetrics(false);
    }
  };

  const handleGenerateInsights = async () => {
    setAnalyzing(true);
    try {
      const payload = insightScope === 'all' ? {} : { campaign_id: Number(insightScope) };
      const res = await api.post('/analytics/insights', payload);
      setReport(res.report);
      addToast('Improvement suggestions updated from latest numbers.');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setAnalyzing(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading campaign numbers..." />;

  const campaigns = data?.campaigns || [];
  const summary = data?.summary || {
    reach: 0,
    clicks: 0,
    engagement: 0,
    conversions: 0,
    revenue: 0,
    ctr: 0,
    engagement_rate: 0,
  };

  if (campaigns.length === 0) {
    return (
      <EmptyState
        title="No campaign numbers yet"
        description="Save a campaign in the Campaigns tab first so its reach, clicks, and revenue appear here."
      />
    );
  }

  const barData = campaigns.map((c) => ({
    name: c.campaign_title.length > 18 ? c.campaign_title.slice(0, 18) + '…' : c.campaign_title,
    Clicks: c.clicks,
    Conversions: c.conversions,
  }));

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-rule">
        <h2 className="font-display text-2xl font-bold text-ink">
          Campaign <span className="marker-hl">results</span> &amp; next steps
        </h2>
        <p className="text-sm text-muted mt-1">
          Log real walk-in and click numbers below to refresh charts and get tailored tweaks.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 card-surface overflow-hidden">
        <div className="lg:col-span-4 p-5 bg-ledger/60 border-b lg:border-b-0 lg:border-r border-rule">
          <span className="label-caps">Total Revenue</span>
          <p className="font-display text-3xl sm:text-4xl font-bold text-ink mt-1 font-mono">
            ₹{Math.round(summary.revenue).toLocaleString('en-IN')}
          </p>
          <p className="text-xs text-muted mt-1">Across {campaigns.length} tracked campaigns</p>
        </div>
        <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-rule">
          <div className="p-5">
            <span className="label-caps">Reach</span>
            <p className="font-mono text-xl font-semibold text-ink mt-1">
              {summary.reach.toLocaleString('en-IN')}
            </p>
          </div>
          <div className="p-5">
            <span className="label-caps">Clicks</span>
            <p className="font-mono text-xl font-semibold text-ink mt-1">
              {summary.clicks.toLocaleString('en-IN')}
            </p>
            <p className="text-[11px] text-muted font-mono">{summary.ctr}% CTR</p>
          </div>
          <div className="p-5">
            <span className="label-caps">Engagement</span>
            <p className="font-mono text-xl font-semibold text-ink mt-1">
              {summary.engagement.toLocaleString('en-IN')}
            </p>
            <p className="text-[11px] text-muted font-mono">{summary.engagement_rate}% rate</p>
          </div>
          <div className="p-5">
            <span className="label-caps">Orders</span>
            <p className="font-mono text-xl font-semibold text-forest mt-1">
              {summary.conversions.toLocaleString('en-IN')}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 card-surface p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
            <div>
              <h3 className="font-display text-lg font-bold text-ink">Weekly Reach &amp; Revenue</h3>
              <p className="text-xs text-muted">Direct comparison without area fills</p>
            </div>
            <div className="flex items-center gap-4 text-xs font-mono">
              <span className="inline-flex items-center gap-1.5 text-forest font-semibold">
                <span className="w-3 h-0.5 bg-forest inline-block" /> Reach
              </span>
              <span className="inline-flex items-center gap-1.5 text-turmeric font-semibold">
                <span className="w-3 h-0.5 bg-turmeric inline-block" /> Revenue (₹)
              </span>
            </div>
          </div>
          <div className="h-64 w-full" role="img" aria-label="Weekly reach and revenue line chart">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.daily_trend || []}>
                <CartesianGrid strokeDasharray="2 4" stroke="#D9D0C1" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#5E5A52' }} axisLine={{ stroke: '#D9D0C1' }} tickLine={false} />
                <YAxis yAxisId="left" tick={{ fontSize: 11, fill: '#5E5A52' }} axisLine={false} tickLine={false} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fill: '#5E5A52' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFDF8',
                    borderColor: '#1A1916',
                    borderRadius: '4px',
                    fontSize: '12px',
                  }}
                />
                <Line yAxisId="left" type="monotone" dataKey="reach" name="Reach" stroke="#14532D" strokeWidth={2} dot={{ r: 2.5, fill: '#14532D' }} />
                <Line yAxisId="right" type="monotone" dataKey="revenue" name="Revenue (₹)" stroke="#D97706" strokeWidth={2} dot={{ r: 2.5, fill: '#D97706' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 card-surface p-6 flex flex-col justify-between">
          <div>
            <h3 className="font-display text-lg font-bold text-ink">Channel Split</h3>
            <p className="text-xs text-muted mb-2">Where clicks are coming from</p>
          </div>
          <div className="h-56 w-full" role="img" aria-label="Channel click contribution pie chart">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.channel_share || []}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={42}
                  outerRadius={74}
                  stroke="#FFFDF8"
                  strokeWidth={2}
                  label={({ name, value }) => `${name} ${value}%`}
                  labelLine={false}
                >
                  {(data.channel_share || []).map((entry, idx) => (
                    <Cell key={entry.name} fill={CHANNEL_COLORS[idx % CHANNEL_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => `${v}%`} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 card-surface p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
            <div>
              <h3 className="font-display text-lg font-bold text-ink">Clicks vs Conversions</h3>
              <p className="text-xs text-muted">Per campaign totals</p>
            </div>
            <div className="flex items-center gap-4 text-xs font-mono">
              <span className="inline-flex items-center gap-1.5 text-forest font-semibold">
                <span className="w-2.5 h-2.5 bg-forest inline-block rounded-[2px]" /> Clicks
              </span>
              <span className="inline-flex items-center gap-1.5 text-turmeric font-semibold">
                <span className="w-2.5 h-2.5 bg-turmeric inline-block rounded-[2px]" /> Orders
              </span>
            </div>
          </div>
          <div className="h-64 w-full" role="img" aria-label="Campaign clicks and conversions bar chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} barGap={4}>
                <CartesianGrid strokeDasharray="2 4" stroke="#D9D0C1" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#5E5A52' }} axisLine={{ stroke: '#D9D0C1' }} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#5E5A52' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFDF8',
                    borderColor: '#1A1916',
                    borderRadius: '4px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="Clicks" fill="#14532D" radius={[3, 3, 0, 0]} />
                <Bar dataKey="Conversions" fill="#D97706" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <form onSubmit={handleUpdateMetrics} className="lg:col-span-5 card-surface p-6 space-y-3.5">
          <div className="pb-2.5 border-b border-rule">
            <h3 className="font-display text-lg font-bold text-ink">Update Numbers</h3>
            <p className="text-xs text-muted">Edit any campaign&apos;s actual count below</p>
          </div>

          <div>
            <label htmlFor="ana-campaign" className="label-caps mb-1">Campaign</label>
            <select
              id="ana-campaign"
              value={selectedCampaignId}
              onChange={(e) => handleSelectCampaign(e.target.value)}
              className="input-field"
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
              <label htmlFor="ana-reach" className="label-caps mb-1">Reach</label>
              <input
                id="ana-reach"
                type="number"
                min="0"
                value={metricsForm.reach}
                onChange={(e) => setMetricsForm({ ...metricsForm, reach: e.target.value })}
                className="input-field font-mono"
              />
            </div>
            <div>
              <label htmlFor="ana-clicks" className="label-caps mb-1">Clicks</label>
              <input
                id="ana-clicks"
                type="number"
                min="0"
                value={metricsForm.clicks}
                onChange={(e) => setMetricsForm({ ...metricsForm, clicks: e.target.value })}
                className="input-field font-mono"
              />
            </div>
            <div>
              <label htmlFor="ana-engagement" className="label-caps mb-1">Engagement</label>
              <input
                id="ana-engagement"
                type="number"
                min="0"
                value={metricsForm.engagement}
                onChange={(e) => setMetricsForm({ ...metricsForm, engagement: e.target.value })}
                className="input-field font-mono"
              />
            </div>
            <div>
              <label htmlFor="ana-conversions" className="label-caps mb-1">Conversions</label>
              <input
                id="ana-conversions"
                type="number"
                min="0"
                value={metricsForm.conversions}
                onChange={(e) => setMetricsForm({ ...metricsForm, conversions: e.target.value })}
                className="input-field font-mono"
              />
            </div>
          </div>

          <div>
            <label htmlFor="ana-revenue" className="label-caps mb-1">Revenue (₹)</label>
            <input
              id="ana-revenue"
              type="number"
              min="0"
              step="10"
              value={metricsForm.revenue}
              onChange={(e) => setMetricsForm({ ...metricsForm, revenue: e.target.value })}
              className="input-field font-mono"
            />
          </div>

          <button type="submit" disabled={savingMetrics} className="btn-primary w-full">
            {savingMetrics ? 'Updating...' : 'Save Updated Metrics'}
          </button>
        </form>
      </div>

      <div className="card-surface p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-rule">
          <div>
            <h3 className="font-display text-xl font-bold text-ink">Improvement Suggestions</h3>
            <p className="text-xs text-muted mt-0.5">
              Generated directly from the campaign numbers above
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={insightScope}
              onChange={(e) => setInsightScope(e.target.value)}
              className="input-field py-1.5 text-xs w-auto"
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
              className="btn-primary text-xs py-2"
            >
              {analyzing ? 'Analyzing...' : 'Refresh AI Insights'}
            </button>
          </div>
        </div>

        {analyzing ? (
          <LoadingSpinner label="Reviewing channel performance..." />
        ) : report ? (
          <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-[6px] border border-forest/30 bg-forest-soft p-4">
                <span className="label-caps text-forest">What Worked</span>
                <p className="text-sm text-ink mt-1.5 leading-relaxed">{report.worked_summary}</p>
              </div>
              <div className="rounded-[6px] border border-turmeric/40 bg-turmeric-soft p-4">
                <span className="label-caps text-ink">What Needs Work</span>
                <p className="text-sm text-ink mt-1.5 leading-relaxed">{report.didnt_work_summary}</p>
              </div>
            </div>

            <div className="divide-y divide-rule border border-rule rounded-[6px]">
              {(report.suggestions || []).map((s, idx) => (
                <div key={idx} className="p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4 bg-ivory">
                  <div className="flex items-start gap-3.5">
                    <span className="font-mono text-xs font-semibold text-muted mt-0.5">
                      0{idx + 1}
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-ink bg-ledger px-2 py-0.5 rounded-[3px]">
                          {s.category}
                        </span>
                        <span className="text-[11px] font-mono text-muted">
                          {s.priority} Priority
                        </span>
                      </div>
                      <h5 className="font-bold text-sm text-ink">{s.title}</h5>
                      <p className="text-xs text-muted mt-1 leading-relaxed">{s.action}</p>
                    </div>
                  </div>
                  <span className="font-mono text-xs font-semibold text-forest shrink-0">
                    {s.expected_lift}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted text-center py-6">
            Click Refresh AI Insights to analyze your latest metrics.
          </p>
        )}
      </div>
    </div>
  );
}
