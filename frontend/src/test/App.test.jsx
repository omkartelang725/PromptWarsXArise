import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import App from '../App';
import BusinessModelPage from '../pages/BusinessModelPage';
import OffersPage from '../pages/OffersPage';
import ProfilePage from '../pages/ProfilePage';
import { api } from '../api/client';
import * as AuthContextModule from '../context/AuthContext';
import { ToastProvider } from '../context/ToastContext';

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
      business: { id: 1, name: 'Demo Café', products: [] },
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
      business: {
        id: 1,
        name: 'Demo Café',
        business_type: 'Café & Bakery',
        location: 'Indiranagar',
        target_audience: 'Students',
        brand_tone: 'Warm & Friendly',
        products: [{ id: 10, name: 'Cold Brew', price: 215, description: '18h steeped' }],
      },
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
});
