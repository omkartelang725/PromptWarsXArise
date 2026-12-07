import React, { useState } from 'react';
import { Menu } from 'lucide-react';
import Sidebar, { NAV_ITEMS } from './Sidebar';
import { useAuth } from '../context/AuthContext';

export default function Layout({ activePage, onSelectPage, children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { business, setAuthModalOpen } = useAuth();

  const currentNav = NAV_ITEMS.find((n) => n.id === activePage) || NAV_ITEMS[0];
  const todayLabel = new Date().toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <div className="min-h-screen flex text-ink">
      <Sidebar
        activePage={activePage}
        onSelectPage={onSelectPage}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-ivory/95 border-b border-rule px-4 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-1.5 rounded-[4px] border border-rule text-ink hover:bg-ledger"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
                {todayLabel}
                {business ? ` — ${business.name}, ${business.location}` : ''}
              </p>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-ink leading-tight">
                {currentNav.label}
              </h1>
            </div>
          </div>

          <button
            onClick={() => setAuthModalOpen(true)}
            className="btn-secondary text-xs py-1.5"
          >
            Login / Register
          </button>
        </header>

        <main className="flex-1 px-4 sm:px-8 py-6 max-w-6xl w-full page-enter">
          {children}
        </main>
      </div>
    </div>
  );
}
