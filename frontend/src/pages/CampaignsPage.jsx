import React, { useState, useEffect } from 'react';
import { CalendarDays, Sparkles, Save, Trash2, CheckCircle2, Clock } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

const CAMPAIGN_TYPES = [
  { id: 'launch', label: 'Product Launch' },
  { id: 'festival', label: 'Festival / Seasonal' },
  { id: 'loyalty', label: 'Customer Loyalty' },
  { id: 'clearance', label: 'Stock Clearance' },
];

export default function CampaignsPage() {
  const { business } = useAuth();
  const { addToast } = useToast();

  const [productName, setProductName] = useState('');
  const [audience, setAudience] = useState('');
  const [campaignType, setCampaignType] = useState('launch');

  const [suggesting, setSuggesting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState(null);

  const [loadingList, setLoadingList] = useState(true);
  const [campaigns, setCampaigns] = useState([]);
  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => {
    if (business) {
      if (business.products?.length && !productName) setProductName(business.products[0].name);
      if (business.target_audience && !audience) setAudience(business.target_audience);
    }
  }, [business]);

  const fetchCampaigns = async () => {
    setLoadingList(true);
    try {
      const res = await api.get('/campaigns');
      const list = res.campaigns || [];
      setCampaigns(list);
      if (list.length > 0 && !selectedId) {
        setSelectedId(list[0].id);
      }
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    if (business) fetchCampaigns();
  }, [business?.id]);

  const handleSuggest = async (e) => {
    e.preventDefault();
    setSuggesting(true);
    try {
      const res = await api.post('/campaigns/suggest', {
        product_name: productName || business?.products?.[0]?.name || 'Featured Product',
        target_audience: audience || business?.target_audience || 'Local customers',
        campaign_type: campaignType,
      });
      setDraft(res.suggestion);
      addToast('7-day campaign plan ready! Review and save it below.');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSuggesting(false);
    }
  };

  const handleSaveDraft = async () => {
    if (!draft) return;
    setSaving(true);
    try {
      const res = await api.post('/campaigns', { ...draft, status: 'Active' });
      setCampaigns((prev) => [res.campaign, ...prev]);
      setSelectedId(res.campaign.id);
      setDraft(null);
      addToast('Campaign saved & added to Analytics!');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      const res = await api.patch(`/campaigns/${id}`, { status });
      setCampaigns((prev) => prev.map((c) => (c.id === id ? res.campaign : c)));
      addToast(`Campaign marked as ${status}`);
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.del(`/campaigns/${id}`);
      const remaining = campaigns.filter((c) => c.id !== id);
      setCampaigns(remaining);
      if (selectedId === id) setSelectedId(remaining[0]?.id || null);
      addToast('Campaign deleted');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const selectedCampaign = campaigns.find((c) => c.id === selectedId) || null;
  const products = business?.products || [];

  return (
    <div className="space-y-6">
      {/* AI Planner Form */}
      <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <CalendarDays className="w-5 h-5 text-indigo-600" />
          <div>
            <h2 className="text-base font-bold text-slate-900">AI 7-Day Campaign Planner</h2>
            <p className="text-xs text-slate-500">
              Generate a full week of channel-by-channel marketing posts without hiring an agency
            </p>
          </div>
        </div>

        <form onSubmit={handleSuggest} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-3">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Product / Offer</label>
            {products.length > 0 ? (
              <select
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.name}>
                    {p.name}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                placeholder="Product name"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            )}
          </div>

          <div className="md:col-span-4">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Target Audience</label>
            <input
              type="text"
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              placeholder="e.g., College students & office commuters"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Campaign Goal</label>
            <select
              value={campaignType}
              onChange={(e) => setCampaignType(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            >
              {CAMPAIGN_TYPES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={suggesting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 text-white py-2.5 px-4 text-sm font-semibold hover:bg-indigo-700 transition disabled:opacity-60"
            >
              <Sparkles className="w-4 h-4" />
              {suggesting ? 'Planning...' : 'Suggest Plan'}
            </button>
          </div>
        </form>
      </div>

      {/* Draft Preview */}
      {suggesting && <LoadingSpinner label="Building your custom 7-day marketing calendar..." />}

      {draft && !suggesting && (
        <div className="rounded-2xl border-2 border-indigo-200 bg-indigo-50/40 p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
                AI Draft Preview • {draft.campaign_type}
              </span>
              <input
                type="text"
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                className="block w-full text-lg font-extrabold text-slate-900 bg-transparent border-b border-indigo-200 focus:outline-none focus:border-indigo-500 mt-0.5"
              />
              <p className="text-xs text-slate-600 mt-1">{draft.summary}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setDraft(null)}
                className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Discard
              </button>
              <button
                onClick={handleSaveDraft}
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 text-white px-4 py-2 text-xs font-bold hover:bg-emerald-700 transition shadow-sm"
              >
                <Save className="w-4 h-4" />
                {saving ? 'Saving...' : 'Save Campaign'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
            {draft.plan.map((step) => (
              <div key={step.day} className="rounded-xl bg-white border border-slate-200 p-4 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-extrabold text-indigo-700">Day {step.day}</span>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                    {step.channel}
                  </span>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed mb-2">{step.post_idea}</p>
                <div className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {step.timing}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Saved Campaigns */}
      {loadingList ? (
        <LoadingSpinner label="Loading saved campaigns..." />
      ) : campaigns.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title="No campaigns saved yet"
          description="Use the AI 7-Day Campaign Planner above to generate and save your first local marketing campaign."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Saved Campaigns ({campaigns.length})
            </h3>
            {campaigns.map((c) => (
              <div
                key={c.id}
                onClick={() => setSelectedId(c.id)}
                className={`cursor-pointer rounded-2xl border p-4 transition ${
                  selectedId === c.id
                    ? 'border-indigo-500 bg-indigo-50/40 shadow-sm'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <h4 className="font-bold text-sm text-slate-900">{c.title}</h4>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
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
                  {c.product_name} • {c.campaign_type}
                </p>
              </div>
            ))}
          </div>

          <div className="lg:col-span-8">
            {selectedCampaign && (
              <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <div>
                    <h3 className="text-lg font-extrabold text-slate-900">{selectedCampaign.title}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">{selectedCampaign.summary}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      value={selectedCampaign.status}
                      onChange={(e) => handleStatusChange(selectedCampaign.id, e.target.value)}
                      className="rounded-xl border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-700"
                    >
                      <option value="Active">Active</option>
                      <option value="Draft">Draft</option>
                      <option value="Completed">Completed</option>
                    </select>
                    <button
                      onClick={() => handleDelete(selectedCampaign.id)}
                      className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                      title="Delete campaign"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {selectedCampaign.plan.map((step) => (
                    <div
                      key={step.day}
                      className="rounded-xl border border-slate-200 p-4 flex flex-col justify-between bg-slate-50/50"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="inline-flex items-center gap-1 text-xs font-extrabold text-indigo-700">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Day {step.day}
                          </span>
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700">
                            {step.channel}
                          </span>
                        </div>
                        <p className="text-xs text-slate-700 leading-relaxed">{step.post_idea}</p>
                      </div>
                      <p className="text-[11px] text-slate-400 font-medium mt-3 flex items-center gap-1">
                        <Clock className="w-3 h-3" /> Best time: {step.timing}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
