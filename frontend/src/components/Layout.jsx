import React, { useState, useRef, useEffect } from 'react';
import { Menu } from 'lucide-react';
import Sidebar from './Sidebar';
import { useAuth } from '../context/AuthContext';
import { WORKSPACE_NAV_ITEMS } from '../utils/constants';

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'MM';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

/**
 * Shared workspace layout with accessible landmarks, skip link, and account menu.
 */
export default function Layout({ activePath, onSelectPage, children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const { user, business, setAuthModalOpen, logout, loginDemo } = useAuth();

  const currentNav = WORKSPACE_NAV_ITEMS.find((n) => n.path === activePath) || WORKSPACE_NAV_ITEMS[0];
  const todayLabel = new Date().toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  useEffect(() => {
    function handleOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    function handleKey(e) {
      if (e.key === 'Escape') {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const isSignedIn = Boolean(user && business);
  const initials = getInitials(user?.owner_name || business?.name);

  return (
    <div className="min-h-screen flex text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-ivory focus:text-ink focus:px-3 focus:py-2 focus:rounded-[4px] focus:border focus:border-ink"
      >
        Skip to main content
      </a>

      <Sidebar
        activePath={activePath}
        onSelectPage={onSelectPage}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-ivory/95 border-b border-rule px-4 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              type="button"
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
              <p className="font-display text-lg sm:text-xl font-bold text-ink leading-tight">
                {currentNav.label}
              </p>
            </div>
          </div>

          {isSignedIn ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="flex items-center gap-2.5 rounded-[6px] border border-rule bg-ivory px-2.5 py-1.5 hover:border-ink transition-colors"
                aria-label="Open account menu"
                aria-expanded={menuOpen}
                aria-haspopup="menu"
              >
                <span className="w-8 h-8 rounded-full border border-ink bg-turmeric-soft text-ink font-display font-bold text-xs flex items-center justify-center shrink-0">
                  {initials}
                </span>
                <span className="hidden sm:block text-left leading-tight pr-1">
                  <span className="block text-xs font-bold text-ink">
                    {user.owner_name || 'Shop Owner'}
                  </span>
                  <span className="block text-[11px] text-muted truncate max-w-[140px]">
                    {business.name}
                  </span>
                </span>
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-52 rounded-[6px] border border-ink bg-ivory shadow-hard py-1.5 z-30"
                >
                  <div className="px-3.5 py-2 border-b border-rule">
                    <p className="text-xs font-bold text-ink truncate">{business.name}</p>
                    <p className="text-[11px] text-muted truncate">{user.email}</p>
                  </div>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onSelectPage('/profile');
                    }}
                    className="w-full text-left px-3.5 py-2 text-xs font-semibold text-ink hover:bg-ledger"
                  >
                    Business Profile
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      setAuthModalOpen(true);
                    }}
                    className="w-full text-left px-3.5 py-2 text-xs font-semibold text-ink hover:bg-ledger"
                  >
                    Switch / Register Shop
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      logout();
                    }}
                    className="w-full text-left px-3.5 py-2 text-xs font-semibold text-[#991B1B] hover:bg-[#FEF2F2] border-t border-rule mt-1"
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => loginDemo().catch(() => setAuthModalOpen(true))}
                className="btn-primary text-xs py-1.5"
              >
                Try Demo
              </button>
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="btn-secondary text-xs py-1.5"
              >
                Login / Register
              </button>
            </div>
          )}
        </header>

        <main id="main-content" className="flex-1 px-4 sm:px-8 py-6 max-w-6xl w-full page-enter">
          {!isSignedIn && (
            <div className="mb-5 rounded-[6px] border border-turmeric bg-turmeric-soft px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs sm:text-sm font-medium text-ink">
                No shop session active right now. Click Try Demo to load Demo Café or sign in to save your work.
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => loginDemo().catch(() => setAuthModalOpen(true))}
                  className="btn-primary text-xs py-1.5"
                >
                  Try Demo
                </button>
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(true)}
                  className="btn-secondary text-xs py-1.5"
                >
                  Login / Register
                </button>
              </div>
            </div>
          )}
          {children}
        </main>

        <footer className="border-t border-rule bg-ivory/60 px-4 sm:px-8 py-4 text-xs text-muted flex flex-wrap items-center justify-between gap-2">
          <span>MarketMate AI — Shop Marketing Desk</span>
          <div className="flex items-center gap-4">
            <button type="button" onClick={() => onSelectPage('/')} className="hover:text-ink underline">
              Home
            </button>
            <button type="button" onClick={() => onSelectPage('/about')} className="hover:text-ink underline">
              Business Model
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
