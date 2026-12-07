import React, { useState, useEffect } from 'react';
import { Sparkles, Copy, RefreshCw, Hash, Megaphone, Check, Clock } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';

const PLATFORMS = ['Instagram', 'Facebook', 'WhatsApp'];
const TONES = ['Warm & Friendly', 'Witty & Playful', 'Premium & Minimal', 'Bold & Energetic'];

export default function ContentPage() {
  const { business } = useAuth();
  const { addToast } = useToast();

  const [productName, setProductName] = useState('');
  const [platform, setPlatform] = useState('Instagram');
  const [tone, setTone] = useState('Warm & Friendly');
  const [seed, setSeed] = useState(0);

  const [generating, setGenerating] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [current, setCurrent] = useState(null);
  const [history, setHistory] = useState([]);
  const [copiedKey, setCopiedKey] = useState('');

  useEffect(() => {
    if (business) {
      if (business.products?.length && !productName) {
        setProductName(business.products[0].name);
      }
      if (business.brand_tone) {
        setTone(business.brand_tone);
      }
    }
  }, [business]);

  useEffect(() => {
    let mounted = true;
    async function loadHistory() {
      setLoadingHistory(true);
      try {
        const res = await api.get('/content');
        if (mounted) {
          const items = res.items || [];
          setHistory(items);
          if (items.length > 0) setCurrent(items[0]);
        }
      } catch {
        // Ignore initial load error
      } finally {
        if (mounted) setLoadingHistory(false);
      }
    }
    loadHistory();
    return () => {
      mounted = false;
    };
  }, [business?.id]);

  const handleGenerate = async (nextSeed = seed) => {
    const targetProduct = productName || business?.products?.[0]?.name || business?.name || 'Special Offer';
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
      addToast('Fresh marketing content generated!');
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
      addToast('Copied to clipboard!');
      setTimeout(() => setCopiedKey(''), 1800);
    } catch {
      addToast('Copy failed — please select text manually', 'error');
    }
  };

  const products = business?.products || [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Controls */}
      <div className="lg:col-span-4 space-y-5">
        <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-600" />
            <h2 className="text-base font-bold text-slate-900">AI Content Generator</h2>
          </div>
          <p className="text-xs text-slate-500">
            Pick a product, platform, and voice tone to create ready-to-post social captions in seconds.
          </p>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Product / Service</label>
            {products.length > 0 ? (
              <select
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.name}>
                    {p.name} (₹{p.price})
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                placeholder="Enter product or service name"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Platform</label>
            <div className="grid grid-cols-3 gap-2">
              {PLATFORMS.map((pl) => (
                <button
                  key={pl}
                  type="button"
                  onClick={() => setPlatform(pl)}
                  className={`py-2 px-2 rounded-xl text-xs font-bold border transition ${
                    platform === pl
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {pl}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Tone</label>
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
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
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 text-white py-2.5 px-4 text-sm font-semibold hover:bg-indigo-700 transition disabled:opacity-60"
            >
              <Sparkles className="w-4 h-4" />
              {generating ? 'Generating...' : 'Generate Content'}
            </button>
            <button
              type="button"
              onClick={() => {
                const next = seed + 1;
                setSeed(next);
                handleGenerate(next);
              }}
              disabled={generating}
              title="Regenerate new variation"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition disabled:opacity-60"
            >
              <RefreshCw className={`w-4 h-4 ${generating ? 'animate-spin' : ''}`} />
              Regenerate
            </button>
          </div>
        </div>

        {/* Recent History */}
        {history.length > 0 && (
          <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" /> Recent Generations
            </h3>
            <div className="space-y-2 max-h-56 overflow-y-auto">
              {history.slice(0, 6).map((item) => (
                <button
                  key={item.id}
                  onClick={() => setCurrent(item)}
                  className={`w-full text-left p-2.5 rounded-xl border text-xs transition ${
                    current?.id === item.id
                      ? 'border-indigo-300 bg-indigo-50/70'
                      : 'border-slate-100 hover:bg-slate-50'
                  }`}
                >
                  <div className="font-bold text-slate-800 truncate">{item.product_name}</div>
                  <div className="text-slate-500">
                    {item.platform} • {item.tone}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Results Panel */}
      <div className="lg:col-span-8">
        {loadingHistory || generating ? (
          <div className="rounded-2xl bg-white border border-slate-200 p-8">
            <LoadingSpinner label={generating ? 'Crafting tailored captions with AI...' : 'Loading content...'} />
          </div>
        ) : !current ? (
          <div className="rounded-2xl bg-white border border-dashed border-slate-300 p-12 text-center">
            <Sparkles className="w-8 h-8 text-indigo-500 mx-auto mb-3" />
            <h3 className="font-bold text-slate-900">Ready to write your next post?</h3>
            <p className="text-sm text-slate-500 mt-1 mb-4">
              Select a product and click Generate Content to get 3 captions, hashtags, and a promo blurb.
            </p>
            <button
              onClick={() => handleGenerate(0)}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 text-white px-4 py-2 text-sm font-semibold hover:bg-indigo-700"
            >
              <Sparkles className="w-4 h-4" /> Generate First Post
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-slate-200 rounded-2xl px-5 py-3.5 shadow-sm">
              <div>
                <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wider">
                  {current.platform} • {current.tone}
                </span>
                <h3 className="text-base font-bold text-slate-900">{current.product_name}</h3>
              </div>
              <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
                Engine: {current.ai_mode === 'gemini' ? 'Gemini AI' : 'Smart Local Engine'}
              </span>
            </div>

            {/* 3 Captions */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                3 Ready-to-Post Captions
              </h4>
              {current.captions.map((cap, idx) => {
                const key = `cap-${idx}`;
                return (
                  <div
                    key={key}
                    className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                  >
                    <div className="space-y-1 flex-1">
                      <span className="text-[11px] font-bold text-indigo-600 uppercase">
                        Option {idx + 1}
                      </span>
                      <p className="text-sm text-slate-800 whitespace-pre-line leading-relaxed">
                        {cap}
                      </p>
                    </div>
                    <button
                      onClick={() => copyText(cap, key)}
                      className="shrink-0 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
                    >
                      {copiedKey === key ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" /> Copied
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

            {/* Hashtags & Promo Text */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                    <Hash className="w-4 h-4 text-indigo-600" /> Hashtags
                  </h4>
                  <button
                    onClick={() => copyText(current.hashtags.join(' '), 'tags')}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    {copiedKey === 'tags' ? 'Copied!' : 'Copy All'}
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {current.hashtags.map((tag, i) => (
                    <span
                      key={i}
                      className="text-xs font-medium bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-lg"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl bg-amber-50 border border-amber-200 p-5 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-bold text-amber-950 flex items-center gap-1.5">
                    <Megaphone className="w-4 h-4 text-amber-700" /> Short Promo Text
                  </h4>
                  <button
                    onClick={() => copyText(current.promo_text, 'promo')}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-amber-800 hover:text-amber-950"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    {copiedKey === 'promo' ? 'Copied!' : 'Copy'}
                  </button>
                </div>
                <p className="text-sm text-amber-900 leading-relaxed">{current.promo_text}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
