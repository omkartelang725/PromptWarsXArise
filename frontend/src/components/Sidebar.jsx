import React from 'react';
import { X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { WORKSPACE_NAV_ITEMS } from '../utils/constants';

export const NAV_ITEMS = WORKSPACE_NAV_ITEMS;

/**
 * Primary workspace navigation sidebar.
 */
export default function Sidebar({ activePath, onSelectPage, mobileOpen, onCloseMobile }) {
  const { business, user, setAuthModalOpen } = useAuth();

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-ink/35 lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}
      <aside
        aria-label="Workspace sidebar"
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-ivory border-r border-rule flex flex-col transition-transform duration-150 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="px-5 py-5 border-b border-rule flex items-start justify-between">
          <button
            type="button"
            onClick={() => {
              onSelectPage('/');
              onCloseMobile();
            }}
            className="text-left"
          >
            <div className="font-display text-xl font-bold tracking-tight text-ink leading-none">
              MarketMate{' '}
              <span className="relative inline-block">
                AI
                <svg
                  viewBox="0 0 32 8"
                  className="absolute -bottom-1.5 left-0 w-full h-2 text-turmeric"
                  fill="none"
                  aria-hidden="true"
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
          </button>
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden text-muted hover:text-ink"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav aria-label="Workspace navigation" className="flex-1 py-4 px-3 space-y-0.5 overflow-y-auto">
          {WORKSPACE_NAV_ITEMS.map((item) => {
            const isActive = activePath === item.path;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => {
                  onSelectPage(item.path);
                  onCloseMobile();
                }}
                className={`w-full flex items-center px-3 py-2.5 rounded-[4px] text-sm transition-colors text-left border-l-2 ${
                  isActive
                    ? 'border-forest bg-ledger font-bold text-ink'
                    : 'border-transparent font-medium text-muted hover:text-ink hover:bg-paper'
                }`}
              >
                <span>{item.label}</span>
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
            type="button"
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
