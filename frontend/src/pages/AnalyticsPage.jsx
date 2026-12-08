import React, { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import LoadingSkeleton from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';

const AnalyticsCharts = lazy(() => import('../components/AnalyticsCharts'));

/**
 * Analytics Dashboard & Suggested Improvements page.
 */
export default function AnalyticsPage() {
  const { business } = useAuth();
  const { addToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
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

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError('');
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
      setError(err.message || 'Failed to load analytics.');
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    if (business) {
      loadAll();
    } else {
      setLoading(false);
    }
  }, [business, loadAll]);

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
      addToast('Suggested improvements updated from latest numbers.');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setAnalyzing(false);
    }
  };

  const campaigns = useMemo(() => data?.campaigns || [], [data]);
  const barData = useMemo(
    () =>
      campaigns.map((c) => ({
        name: c.campaign_title.length > 18 ? `${c.campaign_title.slice(0, 18)}…` : c.campaign_title,
        Clicks: c.clicks,
        Conversions: c.conversions,
      })),
    [campaigns],
  );

  if (loading) return <LoadingSkeleton label="Loading analytics dashboard..." rows={4} />;
  if (error) return <ErrorState title="Could not load analytics" message={error} onRetry={loadAll} />;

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
        description="Save a campaign in Campaign Planner first so its reach, clicks, and revenue appear here."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-rule">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink">
          Analytics <span className="marker-hl">Dashboard</span>
        </h1>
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

      <Suspense fallback={<LoadingSkeleton label="Loading charts..." rows={2} />}>
        <AnalyticsCharts
          dailyTrend={data.daily_trend || []}
          channelShare={data.channel_share || []}
          barData={barData}
        />
      </Suspense>

      <form onSubmit={handleUpdateMetrics} className="card-surface p-6 space-y-4">
        <div className="pb-2.5 border-b border-rule">
          <h2 className="font-display text-lg font-bold text-ink">Update Campaign Numbers</h2>
          <p className="text-xs text-muted">Edit any campaign&apos;s actual count below</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-6 gap-3 items-end">
          <div className="md:col-span-2">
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

        <div className="flex flex-wrap items-end gap-3">
          <div className="w-48">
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
          <button type="submit" disabled={savingMetrics} className="btn-primary">
            {savingMetrics ? 'Updating...' : 'Save Updated Metrics'}
          </button>
        </div>
      </form>

      <section aria-labelledby="improvements-heading" className="card-surface p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-rule">
          <div>
            <h2 id="improvements-heading" className="font-display text-xl font-bold text-ink">
              Suggested Improvements
            </h2>
            <p className="text-xs text-muted mt-0.5">
              AI recommendations generated directly from the campaign results above
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="insight-scope" className="sr-only">Select campaign scope</label>
            <select
              id="insight-scope"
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
              type="button"
              onClick={handleGenerateInsights}
              disabled={analyzing}
              className="btn-primary text-xs py-2"
            >
              {analyzing ? 'Analyzing...' : 'Refresh AI Insights'}
            </button>
          </div>
        </div>

        <div aria-live="polite">
          {analyzing ? (
            <LoadingSkeleton label="Reviewing channel performance..." rows={2} />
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
                  <div
                    key={idx}
                    className="p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4 bg-ivory"
                  >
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
                        <h3 className="font-bold text-sm text-ink">{s.title}</h3>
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
      </section>
    </div>
  );
}
