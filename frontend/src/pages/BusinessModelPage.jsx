import React from 'react';
import {
  Store,
  IndianRupee,
  CheckCircle2,
  Rocket,
  Layers,
  Globe,
  MessageCircle,
  Megaphone,
  Building2,
} from 'lucide-react';

const TARGET_CUSTOMERS = [
  {
    title: 'Neighborhood Cafés & Bakeries',
    desc: 'Need daily footfall, weekend combo pushes, and seasonal menu promos without agency retainers.',
  },
  {
    title: 'Local Retail & Boutiques',
    desc: 'Need festival clearance campaigns, new-arrival reels, and repeat WhatsApp buyers.',
  },
  {
    title: 'Home Businesses & Cloud Kitchens',
    desc: 'Solo founders handling cooking/craft + orders who need 5-minute marketing workflows.',
  },
  {
    title: 'Salons, Gyms & Clinics',
    desc: 'Need weekday slow-hour BOGO deals, referral offers, and neighborhood customer segmentation.',
  },
];

const PRICING_TIERS = [
  {
    name: 'Freemium Starter',
    price: '₹0',
    period: '/month',
    badge: 'Acquisition Funnel',
    features: [
      '1 Business Profile & up to 5 products',
      '5 AI Content & Caption generations / month',
      '1 Active 7-Day Campaign Plan',
      'Basic Analytics & Demo workspace',
    ],
    highlight: false,
  },
  {
    name: 'Pro Small Business',
    price: '₹499',
    period: '/month',
    badge: 'Core Revenue Driver',
    features: [
      'Unlimited AI Content (IG / FB / WhatsApp)',
      'Unlimited 7-Day Campaign Planners',
      'AI Customer Segmentation & Offer Engine',
      'Live Analytics + AI Improvement Coach',
    ],
    highlight: true,
  },
  {
    name: 'Pay-Per-Campaign Credits',
    price: '₹99',
    period: '/campaign pack',
    badge: 'Seasonal / Festival',
    features: [
      'Ideal for Diwali, Christmas & Sale bursts',
      'Full 7-day plan + 10 caption variations',
      'No recurring subscription commitment',
      'Instant upgrade from Freemium',
    ],
    highlight: false,
  },
  {
    name: 'Agency & Multi-Outlet',
    price: '₹2,499',
    period: '/month',
    badge: 'B2B Expansion',
    features: [
      'Manage up to 15 client shops or outlets',
      'White-label PDF campaign reports',
      'Bulk WhatsApp & ad-ready exports',
      'Priority Gemini AI throughput',
    ],
    highlight: false,
  },
];

const COMPETITORS = [
  {
    name: 'MarketMate AI (Ours)',
    price: '₹0 – ₹499/mo',
    ease: '5-min guided flow',
    ai: 'Full-stack AI (Content + 7-Day Plan + Segments + Coach)',
    local: 'Built specifically for Indian SMBs & WhatsApp',
    highlight: true,
  },
  {
    name: 'Canva',
    price: '₹500+/mo (Pro)',
    ease: 'Design-heavy learning curve',
    ai: 'Design & copy snippets only (no campaign analytics)',
    local: 'Generic global templates',
    highlight: false,
  },
  {
    name: 'Buffer',
    price: '₹500+/channel/mo',
    ease: 'Scheduler-focused',
    ai: 'Basic post rewriter',
    local: 'No offers, segmentation, or local pricing',
    highlight: false,
  },
  {
    name: 'Hootsuite',
    price: '₹8,000+/mo',
    ease: 'Complex enterprise UI',
    ai: 'Social listening / enterprise AI',
    local: 'Overkill for cafés & home shops',
    highlight: false,
  },
  {
    name: 'Hiring an Agency',
    price: '₹15,000–₹40,000/mo',
    ease: 'Slow meetings & revisions',
    ai: 'Manual turnaround',
    local: 'Expensive for single-store margins',
    highlight: false,
  },
];

const ROADMAP = [
  {
    phase: 'Phase 1 (Now)',
    title: 'More Business Verticals',
    desc: 'Tailored playbooks for pharmacies, kirana stores, tutors, fitness studios, and pet shops.',
    icon: Layers,
  },
  {
    phase: 'Phase 2',
    title: 'Regional Languages',
    desc: 'One-click Hindi, Marathi, Tamil, Kannada, Telugu & Bengali captions for hyper-local trust.',
    icon: Globe,
  },
  {
    phase: 'Phase 3',
    title: 'WhatsApp Business API',
    desc: 'Direct 1-click festival broadcast & automated coupon redemption tracking inside WhatsApp.',
    icon: MessageCircle,
  },
  {
    phase: 'Phase 4',
    title: 'Meta & Google Ads Sync',
    desc: 'Auto-launch ₹200/day local radius boost ads straight from any MarketMate 7-day campaign.',
    icon: Megaphone,
  },
  {
    phase: 'Phase 5',
    title: 'Multi-Store Support',
    desc: 'Unified franchise dashboard comparing neighborhood ROI across 5–50 retail outlets.',
    icon: Building2,
  },
];

export default function BusinessModelPage() {
  return (
    <div className="space-y-8">
      {/* Pitch Header */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-6 sm:p-8 text-white shadow-lg">
        <span className="inline-block text-[11px] font-bold uppercase tracking-widest bg-amber-400/20 text-amber-300 px-3 py-1 rounded-full mb-3">
          Hackathon Business Case • For Judges
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold">
          Replacing ₹25,000/mo Agencies with a ₹499/mo AI Marketing Co-Pilot
        </h2>
        <p className="text-slate-300 text-sm sm:text-base mt-2 max-w-3xl">
          63M+ Indian MSMEs want digital footfall but lack time, marketing expertise, and agency budgets. MarketMate AI turns a 2-minute business profile into campaigns, segments, offers, and measurable revenue growth.
        </p>
      </div>

      {/* Target Customers & Benefits */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
          <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2 mb-4">
            <Store className="w-5 h-5 text-indigo-600" /> Target Customers
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {TARGET_CUSTOMERS.map((tc) => (
              <div key={tc.title} className="rounded-xl bg-slate-50 border border-slate-200 p-4">
                <h4 className="font-bold text-sm text-slate-900">{tc.title}</h4>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{tc.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-emerald-50 border border-emerald-200 p-6 shadow-sm">
          <h3 className="text-base font-extrabold text-emerald-950 mb-4">
            Benefits to Small Businesses
          </h3>
          <ul className="space-y-3 text-sm text-emerald-950">
            {[
              'Saves ₹15,000–₹40,000/month in agency retainers',
              'Launches a full 7-day multi-channel campaign in under 5 minutes',
              'Zero marketing jargon — clear captions, promo codes & posting times',
              'Data-backed decisions: tells owners what worked & what to fix next week',
              'Resilient offline/fallback AI ensures campaigns never stall',
            ].map((b) => (
              <li key={b} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span className="text-xs sm:text-sm font-medium">{b}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Revenue Model */}
      <div>
        <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2 mb-4">
          <IndianRupee className="w-5 h-5 text-indigo-600" /> Revenue Model
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {PRICING_TIERS.map((tier) => (
            <div
              key={tier.name}
              className={`rounded-2xl p-5 border flex flex-col justify-between ${
                tier.highlight
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg'
                  : 'bg-white text-slate-900 border-slate-200 shadow-sm'
              }`}
            >
              <div>
                <span
                  className={`inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full mb-3 ${
                    tier.highlight
                      ? 'bg-white/20 text-white'
                      : 'bg-indigo-50 text-indigo-700'
                  }`}
                >
                  {tier.badge}
                </span>
                <h4 className="font-bold text-base">{tier.name}</h4>
                <div className="mt-2 flex items-baseline gap-1">
                  <span className="text-2xl font-extrabold">{tier.price}</span>
                  <span className={`text-xs ${tier.highlight ? 'text-indigo-100' : 'text-slate-500'}`}>
                    {tier.period}
                  </span>
                </div>
                <ul className="mt-4 space-y-2 text-xs">
                  {tier.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <CheckCircle2
                        className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                          tier.highlight ? 'text-amber-300' : 'text-emerald-600'
                        }`}
                      />
                      <span className={tier.highlight ? 'text-indigo-50' : 'text-slate-600'}>
                        {f}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Competitor Comparison Table */}
      <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm overflow-x-auto">
        <h3 className="text-base font-extrabold text-slate-900 mb-4">
          Competitor Comparison
        </h3>
        <table className="w-full text-left border-collapse min-w-[680px]">
          <thead>
            <tr className="border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-500">
              <th className="py-3 pr-4">Solution</th>
              <th className="py-3 px-4">Price</th>
              <th className="py-3 px-4">Ease of Use</th>
              <th className="py-3 px-4">AI Features</th>
              <th className="py-3 pl-4">Local-Business Focus</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {COMPETITORS.map((c) => (
              <tr
                key={c.name}
                className={c.highlight ? 'bg-indigo-50/70 font-semibold text-indigo-950' : 'text-slate-700'}
              >
                <td className="py-3.5 pr-4 font-bold">{c.name}</td>
                <td className="py-3.5 px-4">{c.price}</td>
                <td className="py-3.5 px-4">{c.ease}</td>
                <td className="py-3.5 px-4">{c.ai}</td>
                <td className="py-3.5 pl-4">{c.local}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Scalability Roadmap */}
      <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
        <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2 mb-5">
          <Rocket className="w-5 h-5 text-indigo-600" /> Scalability Roadmap
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {ROADMAP.map((r) => {
            const Icon = r.icon;
            return (
              <div key={r.title} className="rounded-xl border border-slate-200 p-4 bg-slate-50/60">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">
                    {r.phase}
                  </span>
                  <Icon className="w-4 h-4 text-indigo-600" />
                </div>
                <h4 className="font-bold text-sm text-slate-900">{r.title}</h4>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{r.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
