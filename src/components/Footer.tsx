import React from 'react';
import { AppPage, ModalKind } from '../types';

interface FooterProps {
  onNavigate: (page: AppPage) => void;
  onOpenModal: (kind: ModalKind) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onOpenModal }) => {
  const goTo = (page: AppPage) => {
    onNavigate(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="w-full bg-surface-container-lowest text-on-surface-variant mt-12">
      <div className="h-px w-full bg-gradient-to-r from-transparent via-primary-container/30 to-transparent" />
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-10 mb-12">
          <div className="col-span-2 lg:col-span-1">
            <div className="flex items-center gap-2.5 mb-3">
              <svg width="24" height="24" viewBox="0 0 28 28" fill="none" aria-hidden="true">
                <rect width="28" height="28" rx="6" fill="url(#thFooterLogo)" />
                <path
                  d="M6 14H10L12.5 8.5L15.5 19.5L18 14H22"
                  stroke="#0c0d17"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <defs>
                  <linearGradient id="thFooterLogo" x1="0" y1="0" x2="28" y2="28" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#d0bcff" />
                    <stop offset="0.55" stopColor="#a078ff" />
                    <stop offset="1" stopColor="#4cd7f6" />
                  </linearGradient>
                </defs>
              </svg>
              <span className="font-display text-lg font-semibold text-on-surface">
                Telemetry Hub
              </span>
            </div>
            <p className="text-xs text-outline leading-relaxed max-w-xs mb-4">
              The low-latency observability fabric designed for mission-critical distributed systems and edge runtimes.
            </p>
            <p className="text-xs font-mono text-tertiary">
              99.999% Ingestion Uptime SLA
            </p>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-on-surface mb-4">
              Product
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <button type="button" onClick={() => goTo('product')} className="hover:text-on-surface transition-colors cursor-pointer">
                  Platform Overview
                </button>
              </li>
              <li>
                <button type="button" onClick={() => goTo('features')} className="hover:text-on-surface transition-colors cursor-pointer">
                  Distributed Tracing
                </button>
              </li>
              <li>
                <button type="button" onClick={() => goTo('features')} className="hover:text-on-surface transition-colors cursor-pointer">
                  Edge Telemetry
                </button>
              </li>
              <li>
                <button type="button" onClick={() => goTo('live-demo')} className="hover:text-on-surface transition-colors cursor-pointer">
                  Interactive Sandbox
                </button>
              </li>
              <li>
                <button type="button" onClick={() => goTo('pricing')} className="hover:text-on-surface transition-colors cursor-pointer">
                  Pricing Plans
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-on-surface mb-4">
              Developers
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <button type="button" onClick={() => goTo('documentation')} className="hover:text-on-surface transition-colors cursor-pointer">
                  Quickstart Guide
                </button>
              </li>
              <li>
                <button type="button" onClick={() => goTo('documentation')} className="hover:text-on-surface transition-colors cursor-pointer">
                  SDKs &amp; Libraries
                </button>
              </li>
              <li>
                <button type="button" onClick={() => goTo('documentation')} className="hover:text-on-surface transition-colors cursor-pointer">
                  OTLP Ingestion API
                </button>
              </li>
              <li>
                <button type="button" onClick={() => goTo('live-demo')} className="hover:text-on-surface transition-colors cursor-pointer">
                  PromQL Query Engine
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-on-surface mb-4">
              Account
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <button type="button" onClick={() => onOpenModal('signin')} className="hover:text-on-surface transition-colors cursor-pointer">
                  Sign in to Workspace
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onOpenModal('trial')} className="hover:text-on-surface transition-colors cursor-pointer">
                  Start 14-Day Free Trial
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onOpenModal('enterprise')} className="hover:text-on-surface transition-colors cursor-pointer">
                  Enterprise VPC Inquiry
                </button>
              </li>
              <li>
                <button type="button" onClick={() => goTo('pricing')} className="hover:text-on-surface transition-colors cursor-pointer">
                  Cost Calculator
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-on-surface mb-4">
              Compliance
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <button type="button" onClick={() => goTo('features')} className="hover:text-on-surface transition-colors cursor-pointer">
                  Sovereign PII Scrubbing
                </button>
              </li>
              <li>
                <button type="button" onClick={() => goTo('pricing')} className="hover:text-on-surface transition-colors cursor-pointer">
                  SOC2 Type II Readiness
                </button>
              </li>
              <li>
                <button type="button" onClick={() => goTo('pricing')} className="hover:text-on-surface transition-colors cursor-pointer">
                  HIPAA &amp; GDPR
                </button>
              </li>
              <li>
                <button type="button" onClick={() => goTo('documentation')} className="hover:text-on-surface transition-colors cursor-pointer">
                  Edge Gateway Status
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-outline-variant/20 flex flex-col md:flex-row items-center justify-between gap-4 text-outline text-xs">
          <p>© 2026 Telemetry Hub Inc. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <button type="button" onClick={() => goTo('documentation')} className="hover:text-on-surface transition-colors cursor-pointer">
              API Spec
            </button>
            <button type="button" onClick={() => goTo('features')} className="hover:text-on-surface transition-colors cursor-pointer">
              Trust Center
            </button>
            <button type="button" onClick={() => goTo('pricing')} className="hover:text-on-surface transition-colors cursor-pointer">
              Service Level Agreement
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
