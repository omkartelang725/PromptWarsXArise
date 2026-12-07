import React, { useState, useEffect } from 'react';
import { Tag, Sparkles, Copy, Check, TrendingUp, Power } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

const TYPE_STYLES = {
  BOGO: 'bg-violet-100 text-violet-800',
  Combo: 'bg-sky-100 text-sky-800',
  'First-Order Discount': 'bg-emerald-100 text-emerald-800',
  Loyalty: 'bg-amber-100 text-amber-800',
};

export default function OffersPage() {
  const { business } = useAuth();
  const { addToast } = useToast();
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    let mounted = true;
    async function load() {
      if (!business) return;
      setLoading(true);
      try {
        const res = await api.get('/offers');
        if (mounted) setOffers(res.offers || []);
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
      const res = await api.post('/offers/generate');
      setOffers(res.offers || []);
      addToast('AI generated tailored offers for your customer segments!');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setGenerating(false);
    }
  };

  const handleToggle = async (offer) => {
    try {
      const res = await api.patch(`/offers/${offer.id}`, { is_active: !offer.is_active });
      setOffers((prev) => prev.map((o) => (o.id === offer.id ? res.offer : o)));
      addToast(res.offer.is_active ? 'Offer activated' : 'Offer paused');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const copyCode = async (offer) => {
    try {
      await navigator.clipboard.writeText(offer.promo_code);
      setCopiedId(offer.id);
      addToast(`Promo code ${offer.promo_code} copied!`);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      addToast('Copy failed', 'error');
    }
  };

  if (loading) return <LoadingSpinner label="Loading promotional offers..." />;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">AI Offers & Discount Recommender</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Smart BOGO, Combo, First-Order & Loyalty deals matched to each customer segment
          </p>
        </div>
        <button
          onClick={handleGenerate}
          disabled={generating}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 text-white px-4 py-2.5 text-sm font-semibold hover:bg-indigo-700 transition disabled:opacity-60 shrink-0"
        >
          <Sparkles className="w-4 h-4" />
          {generating ? 'Recommending Offers...' : 'Recommend Offers with AI'}
        </button>
      </div>

      {generating ? (
        <LoadingSpinner label="Designing margin-safe offers for each customer segment..." />
      ) : offers.length === 0 ? (
        <EmptyState
          icon={Tag}
          title="No offers created yet"
          description="Generate AI-recommended BOGO, Combo, First-Order, and Loyalty offers tailored to your products and audience."
          action={
            <button
              onClick={handleGenerate}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 text-white px-4 py-2 text-sm font-semibold hover:bg-indigo-700"
            >
              <Sparkles className="w-4 h-4" /> Generate Offers
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {offers.map((offer) => (
            <div
              key={offer.id}
              className={`rounded-2xl border p-6 shadow-sm transition flex flex-col justify-between ${
                offer.is_active ? 'bg-white border-slate-200' : 'bg-slate-50 border-slate-200 opacity-75'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                        TYPE_STYLES[offer.offer_type] || 'bg-indigo-100 text-indigo-800'
                      }`}
                    >
                      {offer.offer_type}
                    </span>
                    <span className="text-xs font-extrabold text-rose-600 bg-rose-50 px-2.5 py-0.5 rounded-full">
                      {offer.discount_percent}% Value / Off
                    </span>
                  </div>
                  <button
                    onClick={() => handleToggle(offer)}
                    className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full transition ${
                      offer.is_active
                        ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                        : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                    }`}
                  >
                    <Power className="w-3 h-3" />
                    {offer.is_active ? 'Active' : 'Paused'}
                  </button>
                </div>

                <h3 className="text-base font-extrabold text-slate-900">{offer.title}</h3>
                <p className="text-xs font-semibold text-indigo-600 mt-0.5">
                  Target Segment: {offer.target_segment}
                </p>
                <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">{offer.description}</p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg">
                  <TrendingUp className="w-3.5 h-3.5" />
                  {offer.expected_impact}
                </div>

                <button
                  onClick={() => copyCode(offer)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-indigo-300 bg-indigo-50/70 px-3 py-1.5 text-xs font-extrabold text-indigo-700 hover:bg-indigo-100 transition"
                >
                  <span>Code: {offer.promo_code}</span>
                  {copiedId === offer.id ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
