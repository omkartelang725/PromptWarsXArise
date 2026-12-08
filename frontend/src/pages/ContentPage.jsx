import React, { useState, useEffect, useMemo } from 'react';
import { Copy, Check, RefreshCw } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useDebounce } from '../hooks/useDebounce';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorState from '../components/ErrorState';

const PLATFORMS = ['WhatsApp', 'Instagram', 'Facebook'];
const TONES = ['Warm & Friendly', 'Witty & Playful', 'Premium & Minimal', 'Bold & Energetic'];

export default function ContentPage() {
  const { business } = useAuth();
  const { addToast } = useToast();

  const [productName, setProductName] = useState('');
  const [platform, setPlatform] = useState('WhatsApp');
  const [tone, setTone] = useState('Warm & Friendly');
  const [seed, setSeed] = useState(0);

  const [generating, setGenerating] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [error, setError] = useState('');
  const [current, setCurrent] = useState(null);
  const [history, setHistory] = useState([]);
  const [historyFilter, setHistoryFilter] = useState('');
  const debouncedFilter = useDebounce(historyFilter, 200);
  const [copiedKey, setCopiedKey] = useState('');

  const filteredHistory = useMemo(() => {
    const q = debouncedFilter.trim().toLowerCase();
    if (!q) return history;
    return history.filter(
      (item) =>
        item.product_name.toLowerCase().includes(q) ||
        item.platform.toLowerCase().includes(q) ||
        item.tone.toLowerCase().includes(q),
    );
  }, [history, debouncedFilter]);

  useEffect(() => {
    if (business) {
      if (business.products?.length) {
        setProductName((prev) => prev || business.products[0].name);
      }
      if (business.brand_tone) {
        setTone(business.brand_tone);
      }
    }
  }, [business]);

  useEffect(() => {
    let mounted = true;
    async function loadHistory() {
      if (!business) {
        setLoadingHistory(false);
        return;
      }
      setLoadingHistory(true);
      setError('');
      try {
        const res = await api.get('/content');
        if (mounted) {
          const items = res.items || [];
          setHistory(items);
          if (items.length > 0) setCurrent(items[0]);
        }
      } catch (err) {
        if (mounted) {
          setHistory([]);
          setError(err.message || 'Could not load content history.');
        }
      } finally {
        if (mounted) setLoadingHistory(false);
      }
    }
    loadHistory();
    return () => {
      mounted = false;
    };
  }, [business]);

  const handleGenerate = async (nextSeed = seed) => {
    const targetProduct = productName || business?.products?.[0]?.name || business?.name || 'Special Item';
    setGenerating(true);
    try {
      const res = await api.post('/content/generate', {
        product_name: targetProduct,
        platform,
        tone,
        variation_seed: nextSeed,
      });
      setCurrent(res.content);
      setHistory((prev) => [res.content, ...prev]);
      addToast('Draft ready.');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setGenerating(false);
    }
  };

  const copyText = async (text, key) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      addToast('Copied to clipboard.');
      setTimeout(() => setCopiedKey(''), 1600);
    } catch {
      addToast('Copy failed — select text manually.', 'error');
    }
  };

  const products = business?.products || [];

  if (!business) {
    return (
      <ErrorState
        title="AI Content Generator unavailable"
        message="Click Try Demo or sign in to generate social media captions and promotional content."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-rule">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink">
          AI Content <span className="marker-hl">Generator</span>
        </h1>
        <p className="text-sm text-muted mt-1">
          Pick an item from your menu, choose where you are posting, and copy a draft.
        </p>
      </div>
      {error && <ErrorState title="Could not load saved drafts" message={error} />}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-5">
          <div className="card-surface p-5 space-y-4">
            <div>
              <label htmlFor="content-product" className="label-caps mb-1">Product / Service</label>
              {products.length > 0 ? (
                <select
                  id="content-product"
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  className="input-field"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.name}>
                      {p.name} (₹{p.price})
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  id="content-product"
                  type="text"
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  placeholder="Enter product name"
                  className="input-field"
                />
              )}
            </div>

            <div>
              <span id="channel-group-label" className="label-caps mb-1.5">Channel</span>
              <div role="group" aria-labelledby="channel-group-label" className="grid grid-cols-3 gap-1.5">
                {PLATFORMS.map((pl) => (
                  <button
                    key={pl}
                    type="button"
                    onClick={() => setPlatform(pl)}
                    className={`py-2 px-2 rounded-[4px] text-xs font-semibold border transition ${platform === pl
                      ? 'bg-forest text-ivory border-ink'
                      : 'bg-ivory text-ink border-rule hover:bg-ledger'
                      }`}
                  >
                    {pl}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="content-tone" className="label-caps mb-1">Voice Tone</label>
              <select
                id="content-tone"
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="input-field"
              >
                {TONES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => handleGenerate(seed)}
                disabled={generating}
                className="btn-primary flex-1"
              >
                {generating ? 'Writing...' : 'Generate Drafts'}
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = seed + 1;
                  setSeed(next);
                  handleGenerate(next);
                }}
                disabled={generating}
                title="Regenerate"
                className="btn-secondary px-3"
                aria-label="Regenerate variation"
              >
                <RefreshCw className={`w-4 h-4 ${generating ? 'animate-spin' : ''}`} aria-hidden="true" />
              </button>
            </div>
          </div>

          {history.length > 0 && (
            <div className="card-surface p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="history-search" className="label-caps">Recent Drafts</label>
                <span className="text-[11px] font-mono text-muted">{filteredHistory.length}</span>
              </div>
              <input
                id="history-search"
                type="search"
                value={historyFilter}
                onChange={(e) => setHistoryFilter(e.target.value)}
                placeholder="Filter by item or channel..."
                className="input-field py-1.5 text-xs"
              />
              <div className="divide-y divide-rule max-h-56 overflow-y-auto">
                {filteredHistory.slice(0, 6).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCurrent(item)}
                    className={`w-full text-left py-2.5 px-2 transition ${current?.id === item.id ? 'bg-ledger font-semibold' : 'hover:bg-paper'
                      }`}
                  >
                    <div className="text-xs text-ink truncate">{item.product_name}</div>
                    <div className="text-[11px] text-muted">
                      {item.platform} · {item.tone}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-8" aria-live="polite">
          {loadingHistory || generating ? (
            <div className="card-surface p-8">
              <LoadingSpinner label={generating ? 'Drafting captions...' : 'Loading drafts...'} />
            </div>
          ) : !current ? (
            <div className="card-surface p-10 text-center">
              <h3 className="font-display text-lg font-bold text-ink">No drafts yet</h3>
              <p className="text-sm text-muted mt-1 mb-4">
                Pick a product on the left and click Generate Drafts to get 3 captions, hashtags, and a promo blurb.
              </p>
              <button onClick={() => handleGenerate(0)} className="btn-primary">
                Generate First Draft
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-rule">
                <div>
                  <span className="label-caps">
                    {current.platform} · {current.tone}
                  </span>
                  <h3 className="font-display text-xl font-bold text-ink">{current.product_name}</h3>
                </div>
                <span className="font-mono text-[11px] px-2 py-0.5 rounded-[4px] border border-rule bg-ledger text-muted">
                  {current.ai_mode === 'gemini' ? 'Gemini API' : 'Local Engine'}
                </span>
              </div>

              <div className="space-y-3">
                {current.captions.map((cap, idx) => {
                  const key = `cap-${idx}`;
                  return (
                    <div
                      key={key}
                      className="card-surface p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                    >
                      <div className="flex-1">
                        <span className="font-mono text-[11px] font-semibold uppercase text-forest">
                          Caption 0{idx + 1}
                        </span>
                        <p className="text-sm text-ink whitespace-pre-line leading-relaxed mt-1">
                          {cap}
                        </p>
                      </div>
                      <button
                        onClick={() => copyText(cap, key)}
                        className="btn-secondary text-xs py-1.5 px-3 shrink-0"
                      >
                        {copiedKey === key ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-forest" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" /> Copy
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-7 rounded-[6px] border border-rule bg-[#ECE5DD] p-4">
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#075E54]">
                      WhatsApp Broadcast Preview
                    </span>
                    <button
                      onClick={() => copyText(current.promo_text, 'promo')}
                      className="text-xs font-semibold text-[#075E54] hover:underline"
                    >
                      {copiedKey === 'promo' ? 'Copied' : 'Copy message'}
                    </button>
                  </div>
                  <div className="bg-[#DCF8C6] border border-[#B7DF9B] rounded-[6px] rounded-tr-none p-3.5 shadow-sm max-w-md ml-auto">
                    <p className="text-xs font-bold text-[#075E54] mb-1">{business?.name}</p>
                    <p className="text-sm text-ink leading-relaxed">{current.promo_text}</p>
                    <p className="text-[10px] text-muted text-right mt-1 font-mono">11:15 AM ✓✓</p>
                  </div>
                </div>

                <div className="md:col-span-5 card-surface p-4 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2.5">
                      <span className="label-caps">Hashtags</span>
                      <button
                        onClick={() => copyText(current.hashtags.join(' '), 'tags')}
                        className="text-xs font-semibold text-forest hover:underline"
                      >
                        {copiedKey === 'tags' ? 'Copied' : 'Copy all'}
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {current.hashtags.map((tag, i) => (
                        <span
                          key={i}
                          className="font-mono text-[11px] bg-ledger border border-rule text-ink px-2 py-0.5 rounded-[4px]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
