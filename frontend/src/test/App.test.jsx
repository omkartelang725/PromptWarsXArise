import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import App from '../App';
import BusinessModelPage from '../pages/BusinessModelPage';
import OffersPage from '../pages/OffersPage';
import ProfilePage from '../pages/ProfilePage';
import ContentPage from '../pages/ContentPage';
import CampaignsPage from '../pages/CampaignsPage';
import CustomersPage from '../pages/CustomersPage';
import AnalyticsPage from '../pages/AnalyticsPage';
import { api } from '../api/client';
import * as AuthContextModule from '../context/AuthContext';
import { ToastProvider } from '../context/ToastContext';

const MOCK_BUSINESS = {
  id: 1,
  name: 'Demo Café',
  business_type: 'Café & Bakery',
  location: 'Indiranagar',
  target_audience: 'Students',
  brand_tone: 'Warm & Friendly',
  products: [{ id: 10, name: 'Cold Brew', price: 215, description: '18h steeped' }],
};

describe('MarketMate AI Frontend', () => {
  beforeEach(() => {
    localStorage.clear();
    window.history.pushState({}, '', '/');
    vi.restoreAllMocks();
  });

  it('renders public landing page with 7 features and Try Demo button', async () => {
    const postSpy = vi.spyOn(api, 'post').mockResolvedValue({
      token: 'demo-jwt',
      user: { id: 1, email: 'demo@marketmate.ai', owner_name: 'Aarav Sharma' },
      business: { id: 1, name: 'Demo Café', location: 'Indiranagar', products: [] },
    });
    vi.spyOn(api, 'get').mockResolvedValue({
      summary: { reach: 0, clicks: 0, conversions: 0, revenue: 0, ctr: 0, engagement_rate: 0 },
      campaigns: [],
      segments: [],
      report: null,
    });

    render(<App />);

    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent(/AI marketing team/i);
    expect(screen.getByText(/Business Profile & Product \/ Service Input/i)).toBeInTheDocument();
    expect(screen.getByText(/Suggested Improvements/i)).toBeInTheDocument();
    expect(screen.getByText(/demo@marketmate\.ai/i)).toBeInTheDocument();

    const tryDemoButtons = screen.getAllByRole('button', { name: /Try Demo/i });
    fireEvent.click(tryDemoButtons[0]);

    await waitFor(() => {
      expect(postSpy).toHaveBeenCalledWith('/auth/demo');
    });
  });

  it('renders BusinessModelPage with target customers, pricing, competitors, and expansion plan', () => {
    render(<BusinessModelPage standalone onNavigate={() => {}} />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/₹499\/month/i);
    expect(screen.getByText(/Target Customers/i)).toBeInTheDocument();
    expect(screen.getByText(/Revenue Model/i)).toBeInTheDocument();
    expect(screen.getByText(/Competitor Comparison/i)).toBeInTheDocument();
    expect(screen.getByText('Canva')).toBeInTheDocument();
    expect(screen.getByText('Buffer')).toBeInTheDocument();
    expect(screen.getByText('Hootsuite')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Expansion Plan/i })).toBeInTheDocument();
  });

  it('shows friendly ErrorState with Retry when Offers API fails', async () => {
    vi.spyOn(AuthContextModule, 'useAuth').mockReturnValue({
      business: MOCK_BUSINESS,
      user: { id: 1, email: 'demo@marketmate.ai' },
    });
    vi.spyOn(api, 'get').mockRejectedValue(new Error('Network down'));

    render(
      <ToastProvider>
        <OffersPage />
      </ToastProvider>,
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(/Could not load offers/i);
    expect(screen.getByRole('button', { name: /Retry/i })).toBeInTheDocument();
  });

  it('renders ProfilePage with exact Business Profile and Product / Service Input headings', () => {
    vi.spyOn(AuthContextModule, 'useAuth').mockReturnValue({
      user: { id: 1, email: 'demo@marketmate.ai', owner_name: 'Aarav' },
      business: MOCK_BUSINESS,
      setBusiness: vi.fn(),
      setUser: vi.fn(),
    });

    render(
      <ToastProvider>
        <ProfilePage />
      </ToastProvider>,
    );

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Business Profile/i);
    expect(screen.getByText(/Product \/ Service Input/i)).toBeInTheDocument();
    expect(screen.getByText('Cold Brew')).toBeInTheDocument();
  });

  it('renders ContentPage and generates AI content drafts', async () => {
    vi.spyOn(AuthContextModule, 'useAuth').mockReturnValue({
      business: MOCK_BUSINESS,
      user: { id: 1, email: 'demo@marketmate.ai' },
    });
    vi.spyOn(api, 'get').mockResolvedValue({ items: [] });
    const postSpy = vi.spyOn(api, 'post').mockResolvedValue({
      content: {
        id: 1,
        product_name: 'Cold Brew',
        platform: 'WhatsApp',
        tone: 'Warm & Friendly',
        captions: ['Caption 1', 'Caption 2', 'Caption 3'],
        hashtags: ['#DemoCafe', '#ColdBrew'],
        promo_text: 'Drop by for Cold Brew!',
        ai_mode: 'smart_fallback',
      },
    });

    render(
      <ToastProvider>
        <ContentPage />
      </ToastProvider>,
    );

    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent(
      /AI Content Generator/i,
    );
    fireEvent.click(screen.getByRole('button', { name: /Generate Drafts/i }));

    await waitFor(() => {
      expect(postSpy).toHaveBeenCalledWith('/content/generate', expect.any(Object));
    });
    expect(await screen.findByText('Caption 1')).toBeInTheDocument();
  });

  it('renders CampaignsPage and shows ErrorState when campaign fetch fails', async () => {
    vi.spyOn(AuthContextModule, 'useAuth').mockReturnValue({
      business: MOCK_BUSINESS,
      user: { id: 1, email: 'demo@marketmate.ai' },
    });
    vi.spyOn(api, 'get').mockRejectedValue(new Error('API unreachable'));

    render(
      <ToastProvider>
        <CampaignsPage />
      </ToastProvider>,
    );

    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent(/Campaign Planner/i);
    expect(await screen.findByRole('alert')).toHaveTextContent(/Could not load campaigns/i);
  });

  it('renders CustomersPage and shows ErrorState when segments fetch fails', async () => {
    vi.spyOn(AuthContextModule, 'useAuth').mockReturnValue({
      business: MOCK_BUSINESS,
      user: { id: 1, email: 'demo@marketmate.ai' },
    });
    vi.spyOn(api, 'get').mockRejectedValue(new Error('Segment API down'));

    render(
      <ToastProvider>
        <CustomersPage />
      </ToastProvider>,
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(/Could not load segments/i);
  });

  it('renders AnalyticsPage with Analytics Dashboard and Suggested Improvements', async () => {
    vi.spyOn(AuthContextModule, 'useAuth').mockReturnValue({
      business: MOCK_BUSINESS,
      user: { id: 1, email: 'demo@marketmate.ai' },
    });
    vi.spyOn(api, 'get').mockImplementation((path) => {
      if (path === '/analytics') {
        return Promise.resolve({
          summary: {
            reach: 4800,
            clicks: 300,
            engagement: 600,
            conversions: 80,
            revenue: 18000,
            ctr: 6.3,
            engagement_rate: 12.5,
          },
          campaigns: [
            {
              campaign_id: 1,
              campaign_title: 'Friday Lunch',
              reach: 4800,
              clicks: 300,
              engagement: 600,
              conversions: 80,
              revenue: 18000,
            },
          ],
          channel_share: [{ name: 'Instagram', value: 50 }],
          daily_trend: [{ day: 'Mon', reach: 500, revenue: 2000 }],
        });
      }
      return Promise.resolve({
        report: {
          worked_summary: 'WhatsApp drove 44% of conversions.',
          didnt_work_summary: 'Facebook lagged behind.',
          suggestions: [
            {
              category: 'Best Posting Time',
              priority: 'High',
              title: 'Post at 11:15 AM',
              action: 'Send broadcast earlier.',
              expected_lift: '+20% clicks',
            },
          ],
        },
      });
    });

    render(
      <ToastProvider>
        <AnalyticsPage />
      </ToastProvider>,
    );

    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent(
      /Analytics Dashboard/i,
    );
    expect(screen.getByRole('heading', { name: /Suggested Improvements/i })).toBeInTheDocument();
    expect(screen.getByText(/Post at 11:15 AM/i)).toBeInTheDocument();
  });
});
