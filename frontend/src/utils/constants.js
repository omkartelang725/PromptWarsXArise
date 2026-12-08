/**
 * Shared constants, navigation routes, and demo metadata for MarketMate AI.
 */

export const DEMO_CREDENTIALS = {
  email: 'demo@marketmate.ai',
  password: 'demo123',
  businessName: 'Demo Café',
};

export const WORKSPACE_NAV_ITEMS = [
  { id: 'dashboard', path: '/dashboard', label: 'Overview' },
  { id: 'profile', path: '/profile', label: 'Business Profile' },
  { id: 'content', path: '/content', label: 'AI Content Generator' },
  { id: 'campaigns', path: '/campaigns', label: 'Campaign Planner' },
  { id: 'customers', path: '/customers', label: 'Customer Segmentation' },
  { id: 'offers', path: '/offers', label: 'Offers & Discounts' },
  { id: 'analytics', path: '/analytics', label: 'Analytics Dashboard' },
  { id: 'about', path: '/about', label: 'Business Model' },
];

export const CORE_FEATURES = [
  {
    step: '01',
    title: 'Business Profile & Product / Service Input',
    desc: 'Save your shop name, neighborhood, target audience, brand tone, and menu or service price list once.',
    route: '/profile',
  },
  {
    step: '02',
    title: 'AI Content Generator',
    desc: 'Generate ready-to-post Instagram, WhatsApp, and Facebook captions, hashtags, and promo messages.',
    route: '/content',
  },
  {
    step: '03',
    title: 'Campaign Planner',
    desc: 'Get a complete 7-day marketing plan tailored to your product, audience, and festival or launch goal.',
    route: '/campaigns',
  },
  {
    step: '04',
    title: 'Customer Segmentation',
    desc: 'Identify your top local buyer groups, their peak visiting hours, and best outreach channel.',
    route: '/customers',
  },
  {
    step: '05',
    title: 'Offers & Discounts',
    desc: 'Recommend margin-safe BOGO, combo, first-order, and loyalty stamp deals with copyable promo codes.',
    route: '/offers',
  },
  {
    step: '06',
    title: 'Analytics Dashboard',
    desc: 'Track reach, clicks, CTR, orders, and revenue across channels in a plain-English ledger.',
    route: '/analytics',
  },
  {
    step: '07',
    title: 'Suggested Improvements',
    desc: 'Receive actionable AI recommendations on posting times, weak channels, and offer tweaks.',
    route: '/analytics',
  },
];
