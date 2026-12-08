import React, { useState, useEffect, useCallback } from 'react';
import { Trash2 } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';

const CAMPAIGN_TYPES = [
  { id: 'launch', label: 'Product Launch' },
  { id: 'festival', label: 'Festival / Diwali Push' },
  { id: 'loyalty', label: 'Regulars Loyalty' },
  { id: 'clearance', label: 'Weekend Stock-Out' },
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
  const [error, setError] = useState('');
  const [campaigns, setCampaigns] = useState([]);
  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => {
    if (business) {
      if (business.products?.length) {
        setProductName((prev) => prev || business.products[0].name);
      }
      if (business.target_audience) {
        setAudience((prev) => prev || business.target_audience);
      }
    }
  }, [business]);

  const fetchCampaigns = useCallback(async () => {
    setLoadingList(true);
    setError('');
    try {
      const res = await api.get('/campaigns');
      const list = res.campaigns || [];
      setCampaigns(list);
      if (list.length > 0) {
        setSelectedId((prev) => prev || list[0].id);
      }
    } catch (err) {
      setError(err.message || 'Could not load campaigns.');
      addToast(err.message, 'error');
    } finally {
      setLoadingList(false);
    }
  }, [addToast]);

  useEffect(() => {
    if (business) {
      fetchCampaigns();
    } else {
      setLoadingList(false);
    }
  }, [business, fetchCampaigns]);

  const handleSuggest = async (e) => {
    e.preventDefault();
    setSuggesting(true);
    try {
      const res = await api.post('/campaigns/suggest', {
        product_name: productName || business?.products?.[0]?.name || 'Signature Item',
        target_audience: audience || business?.target_audience || 'Local regulars',
        campaign_type: campaignType,
      });
      setDraft(res.suggestion);
      addToast('7-day plan generated. Review and save below.');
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
      addToast('Campaign saved.');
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
      addToast(`Marked ${status}.`);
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
      addToast('Campaign deleted.');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const selectedCampaign = campaigns.find((c) => c.id === selectedId) || null;
  const products = business?.products || [];

  if (!business) {
    return (
      <ErrorState
        title="Campaign Planner unavailable"
        message="Click Try Demo or sign in to create and save 7-day marketing campaigns."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-rule">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink">
          Campaign <span className="marker-hl">Planner</span>
        </h1>
        <p className="text-sm text-muted mt-1">
          Build a week of posts and in-store prompts around a festival, launch, or slow weekday slot.
        </p>
      </div>
      {error && <ErrorState title="Could not load campaigns" message={error} onRetry={fetchCampaigns} />}

      <form
        onSubmit={handleSuggest}
        className="card-surface p-5 grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end"
      >
        <div className="md:col-span-3">
          <label htmlFor="camp-product" className="label-caps mb-1">Featured Item</label>
          {products.length > 0 ? (
            <select
              id="camp-product"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              className="input-field"
            >
              {products.map((p) => (
                <option key={p.id} value={p.name}>
                  {p.name}
                </option>
              ))}
            </select>
          ) : (
            <input
              id="camp-product"
              type="text"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              placeholder="Product name"
              className="input-field"
            />
          )}
        </div>

        <div className="md:col-span-4">
          <label htmlFor="camp-audience" className="label-caps mb-1">Target Crowd</label>
          <input
            id="camp-audience"
            type="text"
            value={audience}
            onChange={(e) => setAudience(e.target.value)}
            placeholder="Students near campus, Friday lunch crowd"
            className="input-field"
          />
        </div>

        <div className="md:col-span-3">
          <label htmlFor="camp-type" className="label-caps mb-1">Campaign Type</label>
          <select
            id="camp-type"
            value={campaignType}
            onChange={(e) => setCampaignType(e.target.value)}
            className="input-field"
          >
            {CAMPAIGN_TYPES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <button type="submit" disabled={suggesting} className="btn-primary w-full">
            {suggesting ? 'Planning...' : 'Suggest Plan'}
          </button>
        </div>
      </form>

      {suggesting && <LoadingSpinner label="Drafting 7-day schedule..." />}

      {draft && !suggesting && (
        <div className="rounded-[6px] border-2 border-ink bg-turmeric-soft/50 p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-rule">
            <div className="flex-1">
              <span className="label-caps text-ink">Draft Plan · {draft.campaign_type}</span>
              <input
                type="text"
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                className="font-display text-xl font-bold text-ink bg-transparent border-b border-ink/30 focus:border-ink focus:outline-none w-full mt-0.5"
              />
              <p className="text-xs text-muted mt-1">{draft.summary}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button type="button" onClick={() => setDraft(null)} className="btn-secondary text-xs">
                Discard
              </button>
              <button type="button" onClick={handleSaveDraft} disabled={saving} className="btn-primary text-xs">
                {saving ? 'Saving...' : 'Save Campaign'}
              </button>
            </div>
          </div>

          <div className="divide-y divide-rule bg-ivory border border-rule rounded-[4px]">
            {draft.plan.map((step) => (
              <div key={step.day} className="px-4 py-3 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center text-sm">
                <div className="sm:col-span-2 font-mono text-xs font-semibold text-forest">
                  Day {step.day} · {step.timing}
                </div>
                <div className="sm:col-span-2">
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-[4px] bg-ledger border border-rule text-ink">
                    {step.channel}
                  </span>
                </div>
                <div className="sm:col-span-8 text-xs text-ink">{step.post_idea}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {loadingList ? (
        <LoadingSpinner label="Loading campaigns..." />
      ) : campaigns.length === 0 ? (
        <EmptyState
          title="No campaigns saved yet"
          description="Use the planner above to draft and save your first 7-day shop campaign."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 card-surface overflow-hidden h-fit">
            <div className="px-4 py-3 border-b border-rule bg-ledger/60">
              <h3 className="text-xs font-bold uppercase tracking-wider text-ink">
                Saved Campaigns ({campaigns.length})
              </h3>
            </div>
            <div className="divide-y divide-rule">
              {campaigns.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setSelectedId(c.id)}
                  className={`w-full text-left px-4 py-3.5 transition ${
                    selectedId === c.id ? 'bg-ledger border-l-2 border-forest' : 'hover:bg-paper'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-semibold text-sm text-ink">{c.title}</span>
                    <span className="font-mono text-[10px] px-1.5 py-0.5 rounded-[3px] border border-rule bg-ivory text-ink shrink-0">
                      {c.status}
                    </span>
                  </div>
                  <p className="text-xs text-muted mt-1">
                    {c.product_name} · {c.campaign_type}
                  </p>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-8">
            {selectedCampaign && (
              <div className="card-surface overflow-hidden">
                <div className="px-6 py-4 border-b border-rule flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-ledger/40">
                  <div>
                    <h3 className="font-display text-xl font-bold text-ink">
                      {selectedCampaign.title}
                    </h3>
                    <p className="text-xs text-muted mt-0.5">{selectedCampaign.summary}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      value={selectedCampaign.status}
                      onChange={(e) => handleStatusChange(selectedCampaign.id, e.target.value)}
                      className="input-field py-1.5 text-xs w-auto"
                    >
                      <option value="Active">Active</option>
                      <option value="Draft">Draft</option>
                      <option value="Completed">Completed</option>
                    </select>
                    <button
                      onClick={() => handleDelete(selectedCampaign.id)}
                      className="p-2 rounded-[4px] border border-rule text-muted hover:text-[#991B1B] hover:border-[#991B1B]"
                      title="Delete campaign"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="divide-y divide-rule">
                  {selectedCampaign.plan.map((step) => (
                    <div
                      key={step.day}
                      className="px-6 py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-2 items-start text-sm"
                    >
                      <div className="sm:col-span-2">
                        <span className="font-mono text-xs font-bold text-forest block">
                          Day {step.day}
                        </span>
                        <span className="font-mono text-[11px] text-muted">{step.timing}</span>
                      </div>
                      <div className="sm:col-span-2">
                        <span className="inline-block text-[11px] font-semibold px-2 py-0.5 rounded-[4px] border border-rule bg-paper text-ink">
                          {step.channel}
                        </span>
                      </div>
                      <div className="sm:col-span-8 text-sm text-ink leading-relaxed">
                        {step.post_idea}
                      </div>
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
