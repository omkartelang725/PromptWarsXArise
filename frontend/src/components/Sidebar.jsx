import React from 'react';
import { X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'profile', label: 'Profile' },
  { id: 'content', label: 'Content' },
  { id: 'campaigns', label: 'Campaigns' },
  { id: 'customers', label: 'Customers' },
  { id: 'offers', label: 'Offers' },
  { id: 'analytics', label: 'Analytics' },
  { id: 'business-model', label: 'Business Model' },
];

export default function Sidebar({ activePage, onSelectPage, mobileOpen, onCloseMobile }) {
  const { business, user, setAuthModalOpen } = useAuth();

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-ink/35 lg:hidden"
          onClick={onCloseMobile}
        />
      )}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-60 bg-ivory border-r border-rule flex flex-col transition-transform duration-150 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="px-5 py-5 border-b border-rule flex items-start justify-between">
          <div>
            <div className="font-display text-xl font-bold tracking-tight text-ink leading-none">
              MarketMate{' '}
              <span className="relative inline-block">
                AI
                <svg
                  viewBox="0 0 32 8"
                  className="absolute -bottom-1.5 left-0 w-full h-2 text-turmeric"
                  fill="none"
                >
                  <path
                    d="M1 5.5C9 2 22 1.5 31 4.5"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </div>
            <p className="text-[11px] uppercase tracking-[0.09em] text-muted mt-2 font-semibold">
              Shop Marketing Desk
            </p>
          </div>
          <button
            onClick={onCloseMobile}
            className="lg:hidden text-muted hover:text-ink"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 py-4 px-3 space-y-0.5 overflow-y-auto">
          {NAV_ITEMS.map((item, index) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onSelectPage(item.id);
                  onCloseMobile();
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-[4px] text-sm transition-colors text-left border-l-2 ${
                  isActive
                    ? 'border-forest bg-ledger font-bold text-ink'
                    : 'border-transparent font-medium text-muted hover:text-ink hover:bg-paper'
                }`}
              >
                <span>{item.label}</span>
                <span className="font-mono text-[10px] text-muted/70">
                  {String(index + 1).padStart(2, '0')}
                </span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-rule bg-paper/60">
          <p className="label-caps mb-1">Active Shop</p>
          <p className="text-sm font-bold text-ink truncate">
            {business?.name || 'Guest'}
          </p>
          <p className="text-xs text-muted truncate mb-3">
            {user?.email || 'Not signed in'}
          </p>
          <button
            onClick={() => setAuthModalOpen(true)}
            className="btn-secondary w-full text-xs py-1.5"
          >
            Switch Account
          </button>
        </div>
      </aside>
    </>
  );
}
