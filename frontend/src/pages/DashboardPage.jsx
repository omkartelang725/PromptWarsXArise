import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

export default function DashboardPage({ onNavigate }) {
  const { business } = useAuth();
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState(null);
  const [campaigns, setCampaigns] = useState([]);
  const [segments, setSegments] = useState([]);
  const [insights, setInsights] = useState(null);

  useEffect(() => {
    let mounted = true;
    async function load() {
      if (!business) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const [aRes, cRes, sRes, iRes] = await Promise.all([
          api.get('/analytics'),
          api.get('/campaigns'),
          api.get('/segments'),
          api.get('/analytics/insights'),
        ]);
        if (mounted) {
          setAnalytics(aRes);
          setCampaigns(cRes.campaigns || []);
          setSegments(sRes.segments || []);
          setInsights(iRes.report || null);
        }
      } catch {
        setAnalytics(null);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, [business?.id]);

  if (loading) return <LoadingSpinner label="Opening shop ledger..." />;

  const summary = analytics?.summary || {
    reach: 0,
    clicks: 0,
    conversions: 0,
    revenue: 0,
    ctr: 0,
    engagement_rate: 0,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-rule">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink tracking-tight">
            {business?.name}&apos;s <span className="marker-hl">weekly</span> pulse
          </h2>
          <p className="text-sm text-muted mt-1">
            {business?.business_type} in {business?.location} · {business?.products?.length || 0} menu items · Tone: {business?.brand_tone}
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button onClick={() => onNavigate('content')} className="btn-primary">
            Write a Post
          </button>
          <button onClick={() => onNavigate('campaigns')} className="btn-secondary">
            Plan 7 Days
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 card-surface p-6 flex flex-col justify-between">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <span className="label-caps">Tracked Campaign Revenue</span>
              <p className="font-display text-4xl sm:text-5xl font-bold text-ink mt-1 font-mono tracking-tight">
                ₹{Math.round(summary.revenue).toLocaleString('en-IN')}
              </p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-[4px] bg-forest-soft text-forest border border-forest/20">
              {campaigns.length} campaigns tracked
            </span>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-5 mt-6 border-t border-rule">
            <div>
              <span className="label-caps">Total Reach</span>
              <p className="font-mono text-lg font-semibold text-ink mt-0.5">
                {summary.reach.toLocaleString('en-IN')}
              </p>
              <p className="text-xs text-muted">{summary.engagement_rate}% engagement</p>
            </div>
            <div className="border-l border-rule pl-4">
              <span className="label-caps">Clicks &amp; CTR</span>
              <p className="font-mono text-lg font-semibold text-ink mt-0.5">
                {summary.clicks.toLocaleString('en-IN')}
              </p>
              <p className="text-xs text-muted">{summary.ctr || 0}% click rate</p>
            </div>
            <div className="border-l border-rule pl-4">
              <span className="label-caps">Orders</span>
              <p className="font-mono text-lg font-semibold text-forest mt-0.5">
                {summary.conversions.toLocaleString('en-IN')}
              </p>
              <p className="text-xs text-muted">Walk-ins &amp; WhatsApp</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-[6px] border border-ink bg-ledger p-6 flex flex-col justify-between">
          <div>
            <span className="label-caps text-ink">This Week&apos;s Note</span>
            <h3 className="font-display text-lg font-bold text-ink mt-1">
              {insights?.suggestions?.[0]?.title || 'Review campaign performance'}
            </h3>
            <p className="text-sm text-ink/85 mt-2 leading-relaxed">
              {insights?.suggestions?.[0]?.action ||
                'Add or update your campaign metrics in Analytics to get specific timing and offer tips for your shop.'}
            </p>
          </div>
          <div className="pt-4 mt-4 border-t border-rule flex items-center justify-between">
            <span className="font-mono text-xs font-semibold text-forest">
              {insights?.suggestions?.[0]?.expected_lift || 'Ready to analyze'}
            </span>
            <button
              onClick={() => onNavigate('analytics')}
              className="text-xs font-bold text-ink underline underline-offset-4 hover:text-forest"
            >
              Open Analytics →
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 card-surface overflow-hidden">
          <div className="px-5 py-3.5 border-b border-rule flex items-center justify-between bg-ledger/60">
            <h3 className="text-sm font-bold text-ink uppercase tracking-wider">
              Campaign Ledger
            </h3>
            <button
              onClick={() => onNavigate('campaigns')}
              className="text-xs font-semibold text-forest hover:underline"
            >
              Manage all →
            </button>
          </div>

          {campaigns.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted">
              No campaigns yet.{' '}
              <button
                onClick={() => onNavigate('campaigns')}
                className="font-semibold text-forest underline"
              >
                Create your first 7-day plan
              </button>
              .
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-rule text-[11px] uppercase tracking-wider text-muted bg-paper/50">
                    <th className="py-2.5 px-5 font-semibold">Campaign</th>
                    <th className="py-2.5 px-3 font-semibold">Goal</th>
                    <th className="py-2.5 px-3 font-semibold">Status</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Reach</th>
                    <th className="py-2.5 px-5 font-semibold text-right">Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-rule">
                  {campaigns.map((c) => (
                    <tr
                      key={c.id}
                      tabIndex={0}
                      role="link"
                      aria-label={`Open campaign ${c.title}`}
                      onClick={() => onNavigate('campaigns')}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onNavigate('campaigns');
                        }
                      }}
                      className="hover:bg-paper/70 focus:bg-paper/70 focus:outline-none cursor-pointer transition-colors"
                    >
                      <td className="py-3 px-5">
                        <div className="font-semibold text-ink">{c.title}</div>
                        <div className="text-xs text-muted">{c.product_name}</div>
                      </td>
                      <td className="py-3 px-3 capitalize text-xs text-muted">{c.campaign_type}</td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-block text-[11px] font-semibold px-2 py-0.5 rounded-[4px] border ${
                            c.status === 'Active'
                              ? 'bg-forest-soft text-forest border-forest/25'
                              : c.status === 'Completed'
                              ? 'bg-ledger text-ink border-rule'
                              : 'bg-turmeric-soft text-ink border-turmeric/40'
                          }`}
                        >
                          {c.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-xs text-ink">
                        {c.analytics ? c.analytics.reach.toLocaleString('en-IN') : '—'}
                      </td>
                      <td className="py-3 px-5 text-right font-mono text-xs font-semibold text-forest">
                        {c.analytics
                          ? `₹${Math.round(c.analytics.revenue).toLocaleString('en-IN')}`
                          : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="lg:col-span-4 card-surface p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4 pb-2.5 border-b border-rule">
              <h3 className="text-sm font-bold text-ink uppercase tracking-wider">
                Local Segments
              </h3>
              <button
                onClick={() => onNavigate('customers')}
                className="text-xs font-semibold text-forest hover:underline"
              >
                View
              </button>
            </div>
            {segments.length === 0 ? (
              <p className="text-xs text-muted">
                Open Customers to map your neighborhood buyer groups.
              </p>
            ) : (
              <div className="space-y-3.5">
                {segments.slice(0, 4).map((s) => (
                  <div key={s.id}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-semibold text-ink truncate pr-2">{s.name}</span>
                      <span className="font-mono font-semibold text-ink">{s.size_percent}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-ledger rounded-[2px] overflow-hidden">
                      <div
                        className="h-full bg-forest"
                        style={{ width: `${s.size_percent}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() => onNavigate('offers')}
            className="btn-secondary w-full mt-5 text-xs"
          >
            Check Active Offers →
          </button>
        </div>
      </div>
    </div>
  );
}
