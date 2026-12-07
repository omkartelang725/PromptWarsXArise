import React, { useState } from 'react';
import { Menu, Sparkles, MapPin } from 'lucide-react';
import Sidebar, { NAV_ITEMS } from './Sidebar';
import { useAuth } from '../context/AuthContext';

export default function Layout({ activePage, onSelectPage, children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { business, setAuthModalOpen } = useAuth();

  const currentNav = NAV_ITEMS.find((n) => n.id === activePage) || NAV_ITEMS[0];

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <Sidebar
        activePage={activePage}
        onSelectPage={onSelectPage}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-lg font-bold text-slate-900">{currentNav.label}</h1>
          </div>

          <div className="flex items-center gap-3">
            {business && (
              <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-slate-600 bg-slate-100 px-3 py-1.5 rounded-full">
                <MapPin className="w-3.5 h-3.5 text-indigo-600" />
                <span>{business.name}</span>
                <span className="text-slate-300">•</span>
                <span>{business.location}</span>
              </div>
            )}
            <button
              onClick={() => setAuthModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              Switch / Login
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
