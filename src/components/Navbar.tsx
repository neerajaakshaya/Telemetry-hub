import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AppPage, ModalKind } from '../types';

interface NavbarProps {
  currentPage: AppPage;
  onNavigate: (page: AppPage) => void;
  onOpenModal: (kind: ModalKind) => void;
}

const NAV_ITEMS: { id: AppPage; label: string }[] = [
  { id: 'product', label: 'Product' },
  { id: 'features', label: 'Features' },
  { id: 'live-demo', label: 'Live Demo' },
  { id: 'pricing', label: 'Pricing' },
  { id: 'documentation', label: 'Documentation' },
];

export const Navbar: React.FC<NavbarProps> = ({
  currentPage,
  onNavigate,
  onOpenModal,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (page: AppPage) => {
    onNavigate(page);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-surface/85 backdrop-blur-xl border-b border-outline-variant/20">
      <div className="h-16 max-w-7xl mx-auto px-6 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleSelect('product')}
          className="flex items-center gap-2.5 group whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md py-1"
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 28 28"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect width="28" height="28" rx="6" fill="url(#thLogoGrad)" />
            <path
              d="M6 14H10L12.5 8.5L15.5 19.5L18 14H22"
              stroke="#0c0d17"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <defs>
              <linearGradient
                id="thLogoGrad"
                x1="0"
                y1="0"
                x2="28"
                y2="28"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="#d0bcff" />
                <stop offset="0.55" stopColor="#a078ff" />
                <stop offset="1" stopColor="#4cd7f6" />
              </linearGradient>
            </defs>
          </svg>
          <span className="font-display text-lg font-bold tracking-tight text-on-surface group-hover:text-primary transition-colors">
            Telemetry Hub
          </span>
        </button>

        {/* Zone 2: Primary Navigation Links (5 single-line items) */}
        <nav
          aria-label="Primary"
          className="hidden lg:flex items-center gap-7"
        >
          {NAV_ITEMS.map((item) => {
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => handleSelect(item.id)}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded ${
                  active
                    ? 'text-primary font-semibold'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute left-0 right-0 -bottom-0.5 h-0.5 bg-gradient-to-r from-primary to-secondary rounded-full" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onOpenModal('trial')}
            className="inline-flex items-center justify-center px-4 py-2 rounded-md bg-gradient-to-r from-inverse-primary via-primary-container to-primary text-on-primary text-xs font-semibold whitespace-nowrap shrink-0 shadow-[0_0_18px_rgba(160,120,255,0.35)] hover:shadow-[0_0_24px_rgba(208,188,255,0.55)] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            Start Free Trial
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-md bg-surface-container text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileOpen && (
        <div className="lg:hidden bg-surface-container-low border-b border-outline-variant/30 px-6 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`w-full text-left px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                  active
                    ? 'bg-surface-container-high text-primary font-semibold'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <div className="pt-2 border-t border-outline-variant/20">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenModal('signin');
              }}
              className="w-full text-left px-3 py-2.5 rounded-md text-sm text-on-surface-variant hover:text-on-surface"
            >
              Sign in to Workspace
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
