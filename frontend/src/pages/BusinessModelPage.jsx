import React from 'react';

const TARGET_CUSTOMERS = [
  {
    title: 'Cafés & Neighborhood Bakeries',
    desc: 'Need afternoon footfall, weekend box pre-orders, and simple WhatsApp promos without agency retainers.',
  },
  {
    title: 'Local Retail & Boutiques',
    desc: 'Need Diwali/EOSS clearance pushes, new-arrival posts, and neighborhood repeat buyers.',
  },
  {
    title: 'Home Chefs & Cloud Kitchens',
    desc: 'Solo owners handling orders and kitchen prep who need 5-minute weekly marketing.',
  },
  {
    title: 'Salons, Clinics & Fitness Studios',
    desc: 'Need slow-weekday BOGO deals, first-visit perks, and regular customer stamp programs.',
  },
];

const PRICING_TIERS = [
  {
    name: 'Freemium',
    price: '₹0',
    period: '/month',
    tag: 'Starter',
    features: [
      '1 shop profile & 5 menu items',
      '5 AI post drafts / month',
      '1 active 7-day campaign plan',
      'Basic campaign ledger',
    ],
    featured: false,
  },
  {
    name: 'Pro Shop Plan',
    price: '₹499',
    period: '/month',
    tag: 'Primary Revenue',
    features: [
      'Unlimited IG / FB / WhatsApp drafts',
      'Unlimited 7-day campaign plans',
      'Customer segmentation & offer builder',
      'Live analytics + AI improvement tips',
    ],
    featured: true,
  },
  {
    name: 'Campaign Credits',
    price: '₹99',
    period: '/pack',
    tag: 'Festival Bursts',
    features: [
      'Built for Diwali & seasonal sales',
      '1 full 7-day plan + 10 caption drafts',
      'No monthly commitment',
      'Pay-as-you-go from Freemium',
    ],
    featured: false,
  },
  {
    name: 'Agency Add-On',
    price: '₹2,499',
    period: '/month',
    tag: 'Multi-Shop',
    features: [
      'Manage up to 15 local outlets',
      'White-label performance exports',
      'Bulk offer & WhatsApp templates',
      'Priority AI generation quota',
    ],
    featured: false,
  },
];

const COMPETITORS = [
  {
    name: 'MarketMate AI',
    price: '₹0 – ₹499/mo',
    ease: '5-min guided desk',
    ai: 'Drafts + 7-day plans + segments + ROI tips',
    local: 'Built for Indian shops & WhatsApp',
    ours: true,
  },
  {
    name: 'Canva',
    price: '₹500+/mo',
    ease: 'Design-heavy editor',
    ai: 'Templates & snippets only',
    local: 'Global design focus',
    ours: false,
  },
  {
    name: 'Buffer',
    price: '₹500+/channel/mo',
    ease: 'Scheduler-focused',
    ai: 'Basic post rewriter',
    local: 'No local offers or segmentation',
    ours: false,
  },
  {
    name: 'Hootsuite',
    price: '₹8,000+/mo',
    ease: 'Enterprise dashboard',
    ai: 'Social listening tools',
    local: 'Priced for large teams',
    ours: false,
  },
  {
    name: 'Hiring an Agency',
    price: '₹15,000–₹40,000/mo',
    ease: 'Slow weekly calls',
    ai: 'Manual turnaround',
    local: 'Too costly for single outlets',
    ours: false,
  },
];

const ROADMAP = [
  {
    step: '01',
    title: 'More Shop Categories',
    desc: 'Playbooks for kirana stores, pharmacies, coaching centers, and pet shops.',
  },
  {
    step: '02',
    title: 'Regional Languages',
    desc: 'Hindi, Marathi, Tamil, Kannada, Telugu, and Bengali captions in one click.',
  },
  {
    step: '03',
    title: 'WhatsApp Business API',
    desc: 'Direct broadcast sending and coupon redemption tracking inside WhatsApp.',
  },
  {
    step: '04',
    title: 'Meta & Google Ads Sync',
    desc: 'Turn any 7-day plan into a ₹200/day 3-km radius local ad.',
  },
  {
    step: '05',
    title: 'Multi-Store Accounts',
    desc: 'Compare neighborhood campaign ROI across 5 to 50 branches.',
  },
];

export default function BusinessModelPage({ standalone = false, onNavigate }) {
  const content = (
    <div className="space-y-8">
      <div className="rounded-[6px] border border-ink bg-ledger p-6 sm:p-8">
        <span className="label-caps text-ink">Business Model</span>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink mt-1.5 max-w-3xl">
          Replacing ₹25,000/month agencies with a <span className="marker-hl">₹499/month</span> marketing desk
        </h1>
        <p className="text-sm text-ink/85 mt-2.5 max-w-3xl leading-relaxed">
          India has 63M+ MSMEs that rely on neighborhood footfall and WhatsApp orders. MarketMate AI gives a shop owner a complete weekly marketing plan, captions, customer breakdown, and ROI tracking in under five minutes.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 card-surface p-6">
          <h3 className="font-display text-lg font-bold text-ink pb-3 border-b border-rule mb-4">
            Target Customers
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {TARGET_CUSTOMERS.map((tc) => (
              <div key={tc.title} className="rounded-[4px] border border-rule bg-paper/60 p-4">
                <h4 className="font-bold text-sm text-ink">{tc.title}</h4>
                <p className="text-xs text-muted mt-1 leading-relaxed">{tc.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-[6px] border border-forest/30 bg-forest-soft p-6">
          <h3 className="font-display text-lg font-bold text-ink pb-3 border-b border-forest/20 mb-4">
            Why Shop Owners Adopt It
          </h3>
          <ul className="space-y-2.5 text-sm text-ink">
            {[
              'Saves ₹15,000–₹40,000/month in agency retainers',
              'Launches a full 7-day campaign in under 5 minutes',
              'Plain language—captions, promo codes, and counter timings',
              'Shows which channel actually brought walk-ins and orders',
              'Works reliably even when external AI calls fail',
            ].map((b, i) => (
              <li key={b} className="flex items-start gap-2.5 text-xs sm:text-sm">
                <span className="font-mono text-xs font-bold text-forest mt-0.5">
                  0{i + 1}
                </span>
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div>
        <h3 className="font-display text-lg font-bold text-ink mb-3">Revenue Model</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {PRICING_TIERS.map((tier) => (
            <div
              key={tier.name}
              className={`rounded-[6px] p-5 border flex flex-col justify-between ${
                tier.featured
                  ? 'bg-ivory border-2 border-ink shadow-hard'
                  : 'bg-ivory border-rule'
              }`}
            >
              <div>
                <span
                  className={`inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-[3px] mb-3 ${
                    tier.featured
                      ? 'bg-turmeric-light text-ink'
                      : 'bg-ledger text-muted'
                  }`}
                >
                  {tier.tag}
                </span>
                <h4 className="font-display text-lg font-bold text-ink">{tier.name}</h4>
                <div className="mt-1.5 flex items-baseline gap-1">
                  <span className="font-mono text-2xl font-bold text-ink">{tier.price}</span>
                  <span className="text-xs text-muted">{tier.period}</span>
                </div>
                <ul className="mt-4 pt-3 border-t border-rule space-y-2 text-xs text-ink/90">
                  {tier.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <span className="text-forest font-bold">—</span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card-surface overflow-x-auto">
        <div className="px-6 py-4 border-b border-rule bg-ledger/50">
          <h3 className="font-display text-lg font-bold text-ink">Competitor Comparison</h3>
        </div>
        <table className="w-full text-left border-collapse min-w-[680px]">
          <thead>
            <tr className="border-b border-rule text-[11px] font-bold uppercase tracking-wider text-muted bg-paper/60">
              <th scope="col" className="py-3 px-6">Option</th>
              <th scope="col" className="py-3 px-4">Price</th>
              <th scope="col" className="py-3 px-4">Ease of Use</th>
              <th scope="col" className="py-3 px-4">AI Features</th>
              <th scope="col" className="py-3 px-6">Local-Business Fit</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-rule text-sm">
            {COMPETITORS.map((c) => (
              <tr key={c.name} className={c.ours ? 'bg-turmeric-soft/50 font-semibold text-ink' : 'text-ink/85'}>
                <td className="py-3.5 px-6 font-bold">{c.name}</td>
                <td className="py-3.5 px-4 font-mono text-xs">{c.price}</td>
                <td className="py-3.5 px-4 text-xs">{c.ease}</td>
                <td className="py-3.5 px-4 text-xs">{c.ai}</td>
                <td className="py-3.5 px-6 text-xs">{c.local}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card-surface p-6">
        <h3 className="font-display text-lg font-bold text-ink mb-4">Expansion Plan</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {ROADMAP.map((r) => (
            <div key={r.step} className="rounded-[4px] border border-rule bg-paper/60 p-4">
              <span className="font-mono text-xs font-bold text-turmeric-ink">{r.step}</span>
              <h4 className="font-bold text-sm text-ink mt-1">{r.title}</h4>
              <p className="text-xs text-muted mt-1.5 leading-relaxed">{r.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  if (!standalone) return content;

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
          <button
            type="button"
            onClick={() => onNavigate?.('/')}
            className="font-display text-xl font-bold tracking-tight text-ink"
          >
            MarketMate <span className="marker-hl">AI</span>
          </button>
          <nav aria-label="Public navigation" className="flex items-center gap-3">
            <button type="button" onClick={() => onNavigate?.('/')} className="btn-secondary text-xs py-1.5">
              Home
            </button>
            <button type="button" onClick={() => onNavigate?.('/dashboard')} className="btn-primary text-xs py-1.5">
              Open Workspace
            </button>
          </nav>
        </div>
      </header>
      <main id="main-content" className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-8">
        {content}
      </main>
      <footer className="border-t border-rule bg-ivory/80 py-4 px-4 sm:px-8 text-xs text-muted">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <span>MarketMate AI — Business Model &amp; Expansion Plan</span>
          <button type="button" onClick={() => onNavigate?.('/')} className="hover:text-ink underline">
            Back to Home
          </button>
        </div>
      </footer>
    </div>
  );
}
