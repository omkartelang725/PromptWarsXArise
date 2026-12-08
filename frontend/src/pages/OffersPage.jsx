import React, { useCallback, useEffect, useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import LoadingSkeleton from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';

/**
 * Offers & Discounts page recommending margin-safe BOGO, combo, first-order, and loyalty deals.
 */
export default function OffersPage() {
  const { business } = useAuth();
  const { addToast } = useToast();
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [generating, setGenerating] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  const loadOffers = useCallback(async () => {
    if (!business) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/offers');
      setOffers(res.offers || []);
    } catch (err) {
      setError(err.message || 'Could not load offers.');
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [business, addToast]);

  useEffect(() => {
    loadOffers();
  }, [loadOffers]);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const res = await api.post('/offers/generate');
      setOffers(res.offers || []);
      addToast('Fresh offers recommended.');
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
      addToast(res.offer.is_active ? 'Offer active.' : 'Offer paused.');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const copyCode = async (offer) => {
    try {
      await navigator.clipboard.writeText(offer.promo_code);
      setCopiedId(offer.id);
      addToast(`Copied ${offer.promo_code}.`);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      addToast('Copy failed.', 'error');
    }
  };

  if (loading) return <LoadingSkeleton label="Loading offers and discounts..." rows={4} />;
  if (error) return <ErrorState title="Could not load offers" message={error} onRetry={loadOffers} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-rule">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink">
            Offers &amp; <span className="marker-hl">Discounts</span>
          </h1>
          <p className="text-sm text-muted mt-1">
            Margin-safe BOGO, combo, first-order, and stamp-card deals matched to your buyer groups.
          </p>
        </div>
        <button type="button" onClick={handleGenerate} disabled={generating} className="btn-primary shrink-0">
          {generating ? 'Designing Offers...' : 'Recommend New Offers'}
        </button>
      </div>

      <div aria-live="polite">
        {generating ? (
          <LoadingSkeleton label="Matching offers to customer groups..." rows={4} />
        ) : offers.length === 0 ? (
          <EmptyState
            title="No offers saved yet"
            description="Generate BOGO, combo, first-order, and loyalty deals tailored to your shop's menu."
            action={
              <button type="button" onClick={handleGenerate} className="btn-primary">
                Recommend Offers
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {offers.map((offer) => (
              <article
                key={offer.id}
                className={`card-surface p-5 flex flex-col justify-between transition-opacity ${
                  offer.is_active ? '' : 'opacity-70 bg-paper'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-rule">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-[4px] bg-ledger border border-rule text-ink">
                        {offer.offer_type}
                      </span>
                      <span className="font-mono text-xs font-semibold text-turmeric-ink">
                        {offer.discount_percent}% value
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggle(offer)}
                      className={`text-xs font-semibold px-2.5 py-0.5 rounded-[4px] border transition ${
                        offer.is_active
                          ? 'bg-forest-soft text-forest border-forest/30'
                          : 'bg-paper text-muted border-rule'
                      }`}
                    >
                      {offer.is_active ? 'Active' : 'Paused'}
                    </button>
                  </div>

                  <h2 className="font-display text-lg font-bold text-ink mt-3">{offer.title}</h2>
                  <p className="text-xs font-semibold text-muted mt-0.5">
                    For: {offer.target_segment}
                  </p>
                  <p className="text-sm text-ink/90 mt-2.5 leading-relaxed">{offer.description}</p>
                </div>

                <div className="mt-5 pt-3.5 border-t border-rule flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-forest">
                    {offer.expected_impact}
                  </span>

                  <button
                    type="button"
                    onClick={() => copyCode(offer)}
                    aria-label={`Copy promo code ${offer.promo_code}`}
                    className="inline-flex items-center gap-1.5 rounded-[4px] border border-dashed border-ink bg-turmeric-soft px-3 py-1 font-mono text-xs font-semibold text-ink hover:bg-turmeric-light transition"
                  >
                    <span>{offer.promo_code}</span>
                    {copiedId === offer.id ? (
                      <Check className="w-3.5 h-3.5 text-forest" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
