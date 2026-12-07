import React, { useEffect, useState } from 'react';
import {
  TrendingUp,
  MousePointerClick,
  ShoppingBag,
  IndianRupee,
  Sparkles,
  CalendarDays,
  ArrowRight,
  Users,
  Lightbulb,
} from 'lucide-react';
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
      if (!business) return;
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
        // Handled cleanly by empty defaults
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, [business?.id]);

  if (loading) return <LoadingSpinner label="Loading your marketing command center..." />;

  const summary = analytics?.summary || {
    reach: 0,
    clicks: 0,
    conversions: 0,
    revenue: 0,
    engagement_rate: 0,
  };

  const kpis = [
    {
      label: 'Total Reach',
      value: summary.reach.toLocaleString('en-IN'),
      sub: `${summary.engagement_rate}% avg engagement`,
      icon: TrendingUp,
      color: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Total Clicks',
      value: summary.clicks.toLocaleString('en-IN'),
      sub: `${summary.ctr || 0}% click-through rate`,
      icon: MousePointerClick,
      color: 'bg-sky-50 text-sky-600',
    },
    {
      label: 'Conversions',
      value: summary.conversions.toLocaleString('en-IN'),
      sub: `${campaigns.length} saved campaigns`,
      icon: ShoppingBag,
      color: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Campaign Revenue',
      value: `₹${Math.round(summary.revenue).toLocaleString('en-IN')}`,
      sub: 'Tracked local sales',
      icon: IndianRupee,
      color: 'bg-amber-50 text-amber-600',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-violet-700 p-6 sm:p-8 text-white shadow-lg">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider bg-white/15 px-3 py-1 rounded-full mb-3">
              <Sparkles className="w-3.5 h-3.5" /> AI Marketing Studio
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome back, {business?.name}!
            </h2>
            <p className="text-indigo-100 text-sm sm:text-base mt-1.5 max-w-2xl">
              {business?.business_type} in {business?.location} • {business?.products?.length || 0} products configured • Tone: {business?.brand_tone}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => onNavigate('content')}
              className="inline-flex items-center gap-2 rounded-xl bg-white text-indigo-700 px-4 py-2.5 text-sm font-bold hover:bg-indigo-50 transition shadow-sm"
            >
              <Sparkles className="w-4 h-4" /> Create AI Post
            </button>
            <button
              onClick={() => onNavigate('campaigns')}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-500/40 border border-white/25 text-white px-4 py-2.5 text-sm font-bold hover:bg-indigo-500/60 transition"
            >
              <CalendarDays className="w-4 h-4" /> Plan 7-Day Campaign
            </button>
          </div>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div
              key={k.label}
              className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm flex items-start justify-between"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {k.label}
                </p>
                <p className="text-2xl font-extrabold text-slate-900 mt-1">{k.value}</p>
                <p className="text-xs text-slate-500 mt-1">{k.sub}</p>
              </div>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${k.color}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Two-Column Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Campaigns List */}
        <div className="lg:col-span-2 rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-slate-900">Your Campaigns</h3>
            <button
              onClick={() => onNavigate('campaigns')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
            >
              Manage all <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {campaigns.length === 0 ? (
            <div className="text-center py-8 text-slate-500 text-sm">
              No campaigns saved yet. Click{' '}
              <button
                onClick={() => onNavigate('campaigns')}
                className="text-indigo-600 font-semibold underline"
              >
                Plan 7-Day Campaign
              </button>{' '}
              to launch your first one!
            </div>
          ) : (
            <div className="space-y-3">
              {campaigns.slice(0, 3).map((c) => (
                <div
                  key={c.id}
                  className="rounded-xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-indigo-200 transition"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900">{c.title}</span>
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                          c.status === 'Active'
                            ? 'bg-emerald-100 text-emerald-700'
                            : c.status === 'Completed'
                            ? 'bg-slate-100 text-slate-700'
                            : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {c.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      Product: {c.product_name} • Type: {c.campaign_type} • Audience: {c.target_audience}
                    </p>
                  </div>
                  {c.analytics && (
                    <div className="flex items-center gap-4 text-xs shrink-0">
                      <div>
                        <span className="text-slate-400 block">Reach</span>
                        <span className="font-bold text-slate-800">
                          {c.analytics.reach.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Revenue</span>
                        <span className="font-bold text-emerald-700">
                          ₹{Math.round(c.analytics.revenue).toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Segments & AI Coach */}
        <div className="space-y-6">
          <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Users className="w-4 h-4 text-indigo-600" /> Top Segments
              </h3>
              <button
                onClick={() => onNavigate('customers')}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
              >
                Explore
              </button>
            </div>
            {segments.length === 0 ? (
              <p className="text-xs text-slate-500">
                No segments analyzed yet. Visit Customers to generate AI segments.
              </p>
            ) : (
              <div className="space-y-2.5">
                {segments.slice(0, 4).map((s) => (
                  <div key={s.id} className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700 truncate pr-2">{s.name}</span>
                    <span className="font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                      {s.size_percent}%
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-5">
            <div className="flex items-center gap-2 text-amber-900 font-bold text-sm mb-2">
              <Lightbulb className="w-4 h-4 text-amber-600" /> AI Coach Highlight
            </div>
            <p className="text-xs text-amber-900/90 leading-relaxed">
              {insights?.suggestions?.[0]?.action ||
                'Run your campaigns and open Analytics to receive personalized AI recommendations on posting times, weak channels, and offers.'}
            </p>
            <button
              onClick={() => onNavigate('analytics')}
              className="mt-3 text-xs font-bold text-amber-800 hover:text-amber-950 inline-flex items-center gap-1"
            >
              Open Analytics & Insights <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
