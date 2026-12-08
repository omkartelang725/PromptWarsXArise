import React, { useState } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { CORE_FEATURES, DEMO_CREDENTIALS } from '../utils/constants';

/**
 * Public landing page at "/" with problem statement, 7 core features, and Try Demo button.
 */
export default function LandingPage({ onNavigate }) {
  const { user, business, loginDemo, setAuthModalOpen } = useAuth();
  const { addToast } = useToast();
  const [busy, setBusy] = useState(false);

  const handleTryDemo = async () => {
    setBusy(true);
    try {
      await loginDemo();
      addToast(`Loaded ${DEMO_CREDENTIALS.businessName} workspace.`);
      onNavigate('/dashboard');
    } catch (err) {
      addToast(err.message || 'Could not start demo.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-paper text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-ivory focus:text-ink focus:px-3 focus:py-2 focus:rounded-[4px] focus:border focus:border-ink"
      >
        Skip to main content
      </a>

      <header className="bg-ivory/95 border-b border-rule sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="font-display text-xl font-bold tracking-tight text-ink">
              MarketMate <span className="marker-hl">AI</span>
            </span>
            <span className="hidden sm:inline-block text-[11px] font-semibold uppercase tracking-[0.08em] text-muted border-l border-rule pl-3">
              Small Business Marketing Desk
            </span>
          </div>

          <nav aria-label="Primary navigation" className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('/about')}
              className="btn-secondary text-xs py-1.5"
            >
              Business Model
            </button>
            {user && business ? (
              <button
                type="button"
                onClick={() => onNavigate('/dashboard')}
                className="btn-primary text-xs py-1.5"
              >
                Open Workspace ({business.name})
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(true)}
                  className="btn-secondary text-xs py-1.5"
                >
                  Sign In / Register
                </button>
                <button
                  type="button"
                  onClick={handleTryDemo}
                  disabled={busy}
                  className="btn-primary text-xs py-1.5"
                >
                  {busy ? 'Starting Demo...' : 'Try Demo'}
                </button>
              </>
            )}
          </nav>
        </div>
      </header>

      <main id="main-content" className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-10 space-y-12">
        <section className="rounded-[6px] border border-ink bg-ledger p-6 sm:p-10 shadow-hard">
          <div className="max-w-3xl space-y-4">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-forest bg-forest-soft border border-forest/30 px-2.5 py-1 rounded-[4px]">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              Powered by Google Gemini + Local Fallback
            </span>
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-ink tracking-tight leading-tight">
              An AI marketing team for <span className="marker-hl">small businesses</span>—without the ₹25,000/month agency.
            </h1>
            <p className="text-base text-ink/85 leading-relaxed">
              <strong>The Problem:</strong> Local cafés, retail shops, salons, and home businesses struggle to stay visible online.
              Hiring agencies is too expensive, and generic tools still leave owners guessing what to post, who to target, what discounts protect margins, and which campaigns actually bring walk-ins.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleTryDemo}
                disabled={busy}
                className="btn-primary text-sm px-5 py-2.5"
              >
                {busy ? 'Loading Demo Café...' : 'Try Demo'}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="btn-secondary text-sm px-4 py-2.5"
              >
                Create Your Shop Account
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/about')}
                className="btn-secondary text-sm px-4 py-2.5"
              >
                View Business Model
              </button>
            </div>
            <p className="text-xs text-muted font-mono pt-1">
              Demo credentials: {DEMO_CREDENTIALS.email} / {DEMO_CREDENTIALS.password}
            </p>
          </div>
        </section>

        <section aria-labelledby="features-heading" className="space-y-5">
          <div className="pb-3 border-b border-rule">
            <h2 id="features-heading" className="font-display text-2xl font-bold text-ink">
              Everything a shop owner needs in 7 guided steps
            </h2>
            <p className="text-sm text-muted mt-1">
              Click Try Demo above to explore all 7 features with pre-seeded Indiranagar Café data.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {CORE_FEATURES.map((feat) => (
              <article key={feat.step} className="card-surface p-5 flex flex-col justify-between">
                <div>
                  <span className="font-mono text-xs font-bold text-turmeric-ink">
                    STEP {feat.step}
                  </span>
                  <h3 className="font-display text-base font-bold text-ink mt-1">
                    {feat.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-muted mt-2 leading-relaxed">
                    {feat.desc}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-rule bg-ivory/80 py-5 px-4 sm:px-8">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs text-muted">
          <p>MarketMate AI — Built for local shops, cafés, and home businesses.</p>
          <div className="flex items-center gap-4">
            <button type="button" onClick={() => onNavigate('/about')} className="hover:text-ink underline">
              Business Model &amp; Pricing
            </button>
            <button type="button" onClick={handleTryDemo} className="hover:text-ink underline">
              Launch Demo
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
