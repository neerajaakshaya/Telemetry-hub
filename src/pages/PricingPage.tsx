import React, { useState } from 'react';
import {
  Terminal,
  Gauge,
  Network,
  CheckCircle2,
  Calculator,
  PiggyBank,
  Check,
  Minus,
  ChevronDown,
} from 'lucide-react';
import { ModalKind } from '../types';

interface PricingPageProps {
  onOpenModal: (kind: ModalKind) => void;
}

const FAQ_ITEMS = [
  {
    q: 'How do you count events across logs and traces?',
    a: 'An event is defined as any single ingested telemetry span, log record, or synthetic ping payload sent through the OpenTelemetry Collector or Telemetry Hub agent daemon. Metrics counters sent in aggregates are batched and count as a single ingestion event per batch pulse, preventing bill bloat during traffic storms.',
  },
  {
    q: 'What happens if our clusters experience an unexpected traffic spike?',
    a: 'Telemetry Hub never hard-caps or drops your mission-critical spans by default. When you exceed your monthly quota on Pro, spans are buffered and billed at $0.15 per 1,000,000 events. You can optionally configure strict hardware drop-limits in your workspace dashboard to prevent unintended scale costs.',
  },
  {
    q: 'Can we self-host Telemetry Hub in our private AWS/GCP VPC?',
    a: 'Yes. Enterprise customers can deploy Telemetry Hub via our verified Helm charts or Terraform modules directly into their isolated VPC, AWS EKS, GKE, or bare-metal environment. Telemetry data never leaves your boundary.',
  },
  {
    q: 'Do you natively support OpenTelemetry standard collectors?',
    a: '100% native. Telemetry Hub uses pure OTLP v1 gRPC and HTTP endpoints. Simply update your existing OpenTelemetry collector configuration with your ingestion auth token endpoint and traces will stream immediately.',
  },
];

const MATRIX_SECTIONS = [
  {
    title: '1. Core Ingestion & Fabric',
    rows: [
      {
        feature: 'Daily Ingestion Ceiling',
        dev: '500k Events/day',
        pro: '25M Events/mo ($0.15/M over)',
        ent: 'Custom (Billions/day)',
      },
      {
        feature: 'OpenTelemetry (OTLP) gRPC & HTTP',
        dev: true,
        pro: true,
        ent: true,
      },
      {
        feature: 'Zero-Drop Micro-Spike Buffer',
        dev: false,
        pro: true,
        ent: true,
      },
      {
        feature: 'Data Retention (Full Span Fidelity)',
        dev: '3 Days',
        pro: '30 Days',
        ent: '365 Days + Cold Tier',
      },
    ],
  },
  {
    title: '2. Tracing, Metrics & Intelligence',
    rows: [
      {
        feature: 'Distributed Waterfall Traces',
        dev: true,
        pro: true,
        ent: true,
      },
      {
        feature: 'Automated Root-Cause Correlation',
        dev: false,
        pro: true,
        ent: true,
      },
      {
        feature: 'Tail-Based Dynamic Sampling',
        dev: 'Static 10%',
        pro: 'Configurable Rules',
        ent: 'AI Latency Adaptive',
      },
      {
        feature: 'PromQL & ClickHouse Query Engine',
        dev: 'Standard API',
        pro: true,
        ent: true,
      },
    ],
  },
  {
    title: '3. Security, Control & Compliance',
    rows: [
      {
        feature: 'SAML 2.0 / Okta SSO & SCIM',
        dev: false,
        pro: true,
        ent: true,
      },
      {
        feature: 'Role-Based Access Control (RBAC)',
        dev: 'Admin / Member',
        pro: 'Custom Team Roles',
        ent: 'Fine-grained per-service',
      },
      {
        feature: 'SOC2 Type II, HIPAA & GDPR Verified',
        dev: false,
        pro: true,
        ent: true,
      },
      {
        feature: 'Deployment Model',
        dev: 'Multi-Tenant Cloud',
        pro: 'Multi-Tenant Fast Cloud',
        ent: 'VPC Peering / On-Prem K8s',
      },
    ],
  },
  {
    title: '4. Support & Guarantees',
    rows: [
      {
        feature: 'Uptime SLA Guarantee',
        dev: 'Best Effort',
        pro: '99.9% Uptime',
        ent: '99.999% Guaranteed',
      },
      {
        feature: 'Support Channel',
        dev: 'Community Hub',
        pro: 'Priority Email & In-App',
        ent: 'Dedicated Slack & Architect',
      },
    ],
  },
];

export const PricingPage: React.FC<PricingPageProps> = ({ onOpenModal }) => {
  const [isAnnual, setIsAnnual] = useState(true);
  const [dailyEventsM, setDailyEventsM] = useState(25);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const monthlyTotalM = dailyEventsM * 30;
  const monthlyDisplay =
    monthlyTotalM >= 1000
      ? `${(monthlyTotalM / 1000).toFixed(1)}B`
      : `${monthlyTotalM}M`;

  const hubMonthlyCost = Math.round(
    (isAnnual ? 71 : 89) + (monthlyTotalM > 25 ? (monthlyTotalM - 25) * 0.15 : 0)
  );
  const legacyMonthlyCost = Math.round(monthlyTotalM * 0.64 + 180);
  const annualSavings = Math.max(0, Math.round((legacyMonthlyCost - hubMonthlyCost) * 12));
  const hubBarPct = Math.min(Math.round((hubMonthlyCost / legacyMonthlyCost) * 100), 100);
  const savingsPct = Math.round(((legacyMonthlyCost - hubMonthlyCost) / legacyMonthlyCost) * 100);

  const renderMatrixCell = (val: string | boolean, highlight = false) => {
    if (val === true) {
      return <Check className="w-4 h-4 text-tertiary" aria-label="Included" />;
    }
    if (val === false) {
      return <Minus className="w-4 h-4 text-outline" aria-label="Not included" />;
    }
    return (
      <span
        className={`font-mono text-xs tabular-nums ${
          highlight ? 'text-primary font-semibold' : 'text-on-surface-variant'
        }`}
      >
        {val}
      </span>
    );
  };

  return (
    <div className="relative w-full overflow-x-hidden">
      <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[720px] h-[360px] bg-primary-container/15 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-80 right-10 w-[420px] h-[280px] bg-secondary/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Header & Billing Switcher */}
      <section className="max-w-7xl mx-auto px-6 pt-12 pb-8 text-center relative z-10">
        <p className="font-mono text-xs uppercase tracking-widest text-secondary mb-3">
          Telemetry Hub Fleet Billing
        </p>
        <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] lg:leading-[62px] font-bold text-on-surface tracking-tight max-w-4xl mx-auto mb-4 [text-wrap:balance]">
          Transparent, Predictable Pricing for{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-secondary to-tertiary">
            Teams of Every Scale
          </span>
        </h1>
        <p className="text-base sm:text-lg text-on-surface-variant max-w-2xl mx-auto mb-8">
          Pay only for what you ingest. No per-seat penalties, no surprise data overage fees, 100% free tier included.
        </p>

        <div className="inline-flex items-center bg-surface-container-low border border-outline-variant/30 p-1 rounded-lg">
          <button
            type="button"
            onClick={() => setIsAnnual(false)}
            className={`px-4 py-2 rounded-md text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
              !isAnnual
                ? 'bg-primary-container text-on-primary font-semibold shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Monthly Billing
          </button>
          <button
            type="button"
            onClick={() => setIsAnnual(true)}
            className={`px-4 py-2 rounded-md text-xs sm:text-sm font-medium transition-colors cursor-pointer flex items-center gap-2 whitespace-nowrap ${
              isAnnual
                ? 'bg-primary-container text-on-primary font-semibold shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span>Annual Billing</span>
            <span className="font-mono text-[11px] text-tertiary bg-surface-container-lowest/80 px-1.5 py-0.5 rounded">
              Save 20%
            </span>
          </button>
        </div>
      </section>

      {/* 3 Pricing Tier Cards */}
      <section className="max-w-7xl mx-auto px-6 py-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {/* Card 1: Developer */}
          <div className="flex flex-col justify-between bg-surface-container-low border border-outline-variant/25 rounded-xl p-7">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono text-xs text-on-surface-variant uppercase tracking-wider">
                  Sandbox &amp; Prototypes
                </span>
                <Terminal className="w-5 h-5 text-secondary" />
              </div>
              <h2 className="font-display text-2xl font-bold text-on-surface mb-1.5">
                Developer
              </h2>
              <p className="text-xs text-on-surface-variant mb-6">
                Perfect for side projects, edge microservices &amp; early validation.
              </p>

              <div className="mb-6">
                <div className="flex items-baseline gap-1.5">
                  <span className="font-display text-5xl font-bold text-on-surface tracking-tight tabular-nums">
                    $0
                  </span>
                  <span className="text-sm text-outline">/ month</span>
                </div>
                <p className="font-mono text-xs text-tertiary mt-1.5">
                  Forever Free Tier · Zero Credit Card
                </p>
              </div>

              <div className="h-px w-full bg-surface-container-highest mb-6" />

              <ul className="space-y-3 mb-8 text-sm text-on-surface">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
                  <span>
                    <strong className="font-semibold tabular-nums">500k</strong> telemetry events / day
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
                  <span>
                    <strong className="font-semibold tabular-nums">3 days</strong> full-trace retention
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
                  <span>
                    <strong className="font-semibold tabular-nums">10 monitored nodes</strong> / containers
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
                  <span>Community Discord Support</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
                  <span>OpenTelemetry native export</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => onOpenModal('trial')}
              className="w-full py-3 px-4 rounded-lg bg-surface-container-high hover:bg-surface-bright text-on-surface text-sm font-semibold transition-colors cursor-pointer"
            >
              Start Building Free
            </button>
          </div>

          {/* Card 2: Pro Fleet (Featured) */}
          <div className="flex flex-col justify-between bg-surface-container border-2 border-primary/70 rounded-xl p-7 shadow-[0_0_36px_rgba(160,120,255,0.2)] relative">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono text-xs text-primary uppercase tracking-wider">
                  Production · Most Popular
                </span>
                <Gauge className="w-5 h-5 text-primary" />
              </div>
              <h2 className="font-display text-2xl font-bold text-on-surface mb-1.5">
                Pro Fleet
              </h2>
              <p className="text-xs text-on-surface-variant mb-6">
                For scaling engineering orgs needing automated triage &amp; sub-second logs.
              </p>

              <div className="mb-6">
                <div className="flex items-baseline gap-1.5">
                  <span className="font-display text-5xl font-bold text-on-surface tracking-tight tabular-nums">
                    ${isAnnual ? 71 : 89}
                  </span>
                  <span className="text-sm text-outline">/ month</span>
                </div>
                <p className="font-mono text-xs text-primary mt-1.5 tabular-nums">
                  {isAnnual
                    ? 'Billed annually ($852/yr) · or $89 month-to-month'
                    : 'Billed month-to-month · Save 20% with annual'}
                </p>
              </div>

              <div className="h-px w-full bg-surface-container-highest mb-6" />

              <ul className="space-y-3 mb-8 text-sm text-on-surface">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-tertiary shrink-0" />
                  <span>
                    <strong className="font-semibold tabular-nums">25M events</strong> included / mo
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-tertiary shrink-0" />
                  <span className="tabular-nums">$0.15 per additional 1M overage</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-tertiary shrink-0" />
                  <span>
                    <strong className="font-semibold tabular-nums">30 days</strong> full-fidelity retention
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-tertiary shrink-0" />
                  <span>
                    <strong className="font-semibold">Unlimited nodes</strong> &amp; telemetry agents
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-tertiary shrink-0" />
                  <span>Automated anomaly root-cause detection</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-tertiary shrink-0" />
                  <span>Slack, PagerDuty &amp; Webhook alerts</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-tertiary shrink-0" />
                  <span>SAML SSO &amp; RBAC Team controls</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => onOpenModal('trial')}
              className="w-full py-3 px-4 rounded-lg bg-gradient-to-r from-inverse-primary via-primary-container to-primary text-on-primary text-sm font-semibold shadow-[0_0_24px_rgba(160,120,255,0.4)] hover:shadow-[0_0_32px_rgba(208,188,255,0.65)] transition-all cursor-pointer"
            >
              Start 14-Day Free Trial
            </button>
          </div>

          {/* Card 3: Enterprise */}
          <div className="flex flex-col justify-between bg-surface-container-low border border-outline-variant/25 rounded-xl p-7">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono text-xs text-on-surface-variant uppercase tracking-wider">
                  High-Scale Infrastructure
                </span>
                <Network className="w-5 h-5 text-tertiary" />
              </div>
              <h2 className="font-display text-2xl font-bold text-on-surface mb-1.5">
                Enterprise
              </h2>
              <p className="text-xs text-on-surface-variant mb-6">
                For multi-cluster distributed architectures &amp; critical uptime guarantees.
              </p>

              <div className="mb-6">
                <div className="flex items-baseline gap-1.5">
                  <span className="font-display text-4xl font-bold text-on-surface tracking-tight tabular-nums">
                    From $499
                  </span>
                  <span className="text-sm text-outline">/ mo</span>
                </div>
                <p className="font-mono text-xs text-secondary mt-1.5">
                  Tiered volume ingestion · Custom MSA
                </p>
              </div>

              <div className="h-px w-full bg-surface-container-highest mb-6" />

              <ul className="space-y-3 mb-8 text-sm text-on-surface">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
                  <span>
                    <strong className="font-semibold">Custom volume</strong> with tiered scale breaks
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
                  <span>
                    <strong className="font-semibold tabular-nums">1-Year</strong> cold S3/GCS archive
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
                  <span>
                    Dedicated Engineer &amp; <strong className="font-semibold tabular-nums">99.999% SLA</strong>
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
                  <span>Self-hosted VPC or Dedicated Cloud</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
                  <span>SOC2 Type II, HIPAA &amp; FedRAMP readiness</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
                  <span>Custom retention policies by service tag</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => onOpenModal('enterprise')}
              className="w-full py-3 px-4 rounded-lg bg-surface-container-high hover:bg-surface-bright text-on-surface text-sm font-semibold transition-colors cursor-pointer"
            >
              Contact Infrastructure Specialist
            </button>
          </div>
        </div>
      </section>

      {/* REAL-TIME COST CALCULATOR */}
      <section className="max-w-7xl mx-auto px-6 py-12 relative z-10">
        <div className="bg-surface-container-low border border-outline-variant/25 rounded-xl p-7 lg:p-10 shadow-2xl relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 text-secondary font-mono text-xs uppercase tracking-wider mb-2">
                <Calculator className="w-4 h-4" />
                <span>Interactive Cost Estimator</span>
              </div>
              <h2 className="font-display text-3xl font-semibold text-on-surface mb-2">
                Simulate Your Workload Ingestion
              </h2>
              <p className="text-sm text-on-surface-variant mb-6">
                Adjust the slider to simulate your daily span and metric throughput. Compare how much Telemetry Hub saves over conventional log aggregators.
              </p>

              <div className="bg-surface-container border border-outline-variant/25 p-5 rounded-lg mb-6">
                <div className="flex flex-wrap justify-between items-center gap-2 mb-3">
                  <label htmlFor="volume-slider" className="text-sm text-on-surface font-medium">
                    Daily Telemetry Ingestion
                  </label>
                  <div className="flex items-baseline gap-1.5 font-mono tabular-nums">
                    <span className="text-2xl font-bold text-secondary">
                      {dailyEventsM}
                    </span>
                    <span className="text-xs text-on-surface">
                      Million events / day
                    </span>
                  </div>
                </div>
                <input
                  id="volume-slider"
                  type="range"
                  min={1}
                  max={100}
                  value={dailyEventsM}
                  onChange={(e) => setDailyEventsM(Number(e.target.value))}
                  className="w-full h-2 bg-surface-container-highest rounded-lg appearance-none cursor-pointer accent-primary"
                />
                <div className="flex justify-between text-outline font-mono text-[11px] mt-2 tabular-nums">
                  <span>1M/day</span>
                  <span>25M/day</span>
                  <span>50M/day</span>
                  <span>75M/day</span>
                  <span>100M/day</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-lg bg-surface-container">
                  <div className="font-mono text-[11px] text-outline uppercase">
                    Est. Monthly Spans
                  </div>
                  <div className="font-mono text-lg font-semibold text-on-surface tabular-nums mt-0.5">
                    {monthlyDisplay}
                  </div>
                </div>
                <div className="p-3.5 rounded-lg bg-surface-container">
                  <div className="font-mono text-[11px] text-outline uppercase">
                    Query Latency
                  </div>
                  <div className="font-mono text-lg font-semibold text-tertiary tabular-nums mt-0.5">
                    &lt; 14ms p99
                  </div>
                </div>
                <div className="p-3.5 rounded-lg bg-surface-container">
                  <div className="font-mono text-[11px] text-outline uppercase">
                    Index Overhead
                  </div>
                  <div className="font-mono text-lg font-semibold text-secondary tabular-nums mt-0.5">
                    0.0%
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col gap-4">
              <div className="bg-surface-container border border-outline-variant/25 p-6 rounded-xl shadow-xl">
                <div className="flex items-center justify-between mb-5">
                  <span className="font-mono text-xs text-on-surface-variant uppercase">
                    Estimated Monthly Invoice
                  </span>
                  <span className="font-mono text-xs text-tertiary tabular-nums">
                    ~{savingsPct}% Cost Reduction
                  </span>
                </div>

                <div className="space-y-5 mb-6">
                  <div>
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="text-xs font-medium text-on-surface">
                        Telemetry Hub
                      </span>
                      <span className="font-mono text-lg font-bold text-primary tabular-nums">
                        ${hubMonthlyCost.toLocaleString()}/mo
                      </span>
                    </div>
                    <div className="w-full bg-surface-container-highest h-3 rounded-full overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-inverse-primary to-primary h-full rounded-full transition-all duration-300"
                        style={{ width: `${hubBarPct}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="text-xs text-on-surface-variant">
                        Legacy APM Competitor
                      </span>
                      <span className="font-mono text-lg font-semibold text-outline tabular-nums">
                        ${legacyMonthlyCost.toLocaleString()}/mo
                      </span>
                    </div>
                    <div className="w-full bg-surface-container-highest h-3 rounded-full overflow-hidden">
                      <div className="bg-outline-variant h-full rounded-full w-full" />
                    </div>
                  </div>
                </div>

                <div className="p-3.5 rounded-lg bg-surface-container-high flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs text-on-surface-variant">
                    <PiggyBank className="w-4 h-4 text-tertiary" />
                    <span>Annual Infrastructure Savings</span>
                  </div>
                  <span className="font-mono text-base font-bold text-tertiary tabular-nums">
                    +${annualSavings.toLocaleString()}/yr
                  </span>
                </div>
              </div>

              <div className="bg-gradient-to-br from-surface-container to-surface-container-high border border-outline-variant/25 p-5 rounded-xl flex items-center justify-between gap-4">
                <div>
                  <p className="font-display text-base font-semibold text-on-surface">
                    No Commitments
                  </p>
                  <p className="text-xs text-on-surface-variant">
                    Self-service ingestion key created in 45 seconds.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenModal('trial')}
                  className="px-4 py-2 rounded-md bg-primary text-on-primary text-xs font-semibold hover:bg-primary-fixed transition-colors shrink-0 cursor-pointer whitespace-nowrap"
                >
                  Claim Keys
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* COMPREHENSIVE FEATURE MATRIX */}
      <section className="max-w-7xl mx-auto px-6 py-10 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <p className="font-mono text-xs uppercase tracking-widest text-primary">
            Granular Breakdown
          </p>
          <h2 className="font-display text-3xl font-semibold text-on-surface mt-1.5 mb-2 [text-wrap:balance]">
            Architected for SRE Teams Who Value Details
          </h2>
          <p className="text-sm text-on-surface-variant">
            Complete comparison across ingest protocols, retention models, high-availability architecture, and compliance standards.
          </p>
        </div>

        <div className="bg-surface-container-low border border-outline-variant/25 rounded-xl shadow-2xl overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[720px]">
            <thead>
              <tr className="bg-surface-container-high/90 border-b border-outline-variant/25">
                <th className="py-4 px-6 font-display text-sm font-semibold text-on-surface w-1/3">
                  Capabilities &amp; Features
                </th>
                <th className="py-4 px-5 font-display text-sm font-semibold text-on-surface w-1/5">
                  Developer
                </th>
                <th className="py-4 px-5 font-display text-sm font-semibold text-primary w-1/5 bg-primary/5">
                  Pro Fleet
                </th>
                <th className="py-4 px-5 font-display text-sm font-semibold text-on-surface w-1/5">
                  Enterprise
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container-highest">
              {MATRIX_SECTIONS.map((sec) => (
                <React.Fragment key={sec.title}>
                  <tr className="bg-surface-container">
                    <td
                      colSpan={4}
                      className="py-2.5 px-6 font-mono text-[11px] text-secondary uppercase tracking-wider font-semibold"
                    >
                      {sec.title}
                    </td>
                  </tr>
                  {sec.rows.map((row) => (
                    <tr
                      key={row.feature}
                      className="hover:bg-surface-container/50 transition-colors"
                    >
                      <td className="py-3 px-6 text-sm text-on-surface">
                        {row.feature}
                      </td>
                      <td className="py-3 px-5">{renderMatrixCell(row.dev)}</td>
                      <td className="py-3 px-5 bg-primary/5">
                        {renderMatrixCell(row.pro, true)}
                      </td>
                      <td className="py-3 px-5">{renderMatrixCell(row.ent)}</td>
                    </tr>
                  ))}
                </React.Fragment>
              ))}
              <tr>
                <td className="py-4 px-6 text-sm text-on-surface font-medium">
                  Get Started
                </td>
                <td className="py-4 px-5">
                  <button
                    type="button"
                    onClick={() => onOpenModal('trial')}
                    className="px-3.5 py-2 rounded bg-surface-container-high hover:bg-surface-bright text-on-surface text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Get Free Key
                  </button>
                </td>
                <td className="py-4 px-5 bg-primary/5">
                  <button
                    type="button"
                    onClick={() => onOpenModal('trial')}
                    className="px-4 py-2 rounded bg-primary text-on-primary text-xs font-semibold hover:bg-primary-fixed transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Start 14-Day Trial
                  </button>
                </td>
                <td className="py-4 px-5">
                  <button
                    type="button"
                    onClick={() => onOpenModal('enterprise')}
                    className="px-3.5 py-2 rounded bg-surface-container-high hover:bg-surface-bright text-on-surface text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Talk to SRE Lead
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* FAQ ACCORDION */}
      <section className="max-w-4xl mx-auto px-6 py-12 relative z-10">
        <div className="text-center mb-10">
          <p className="font-mono text-xs uppercase tracking-widest text-secondary">
            Knowledge Base
          </p>
          <h2 className="font-display text-3xl font-semibold text-on-surface mt-1.5 mb-2">
            Frequently Asked Questions
          </h2>
          <p className="text-sm text-on-surface-variant">
            Everything you need to know about Telemetry Hub billing and telemetry pipelines.
          </p>
        </div>

        <div className="space-y-3">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div
                key={item.q}
                className="bg-surface-container-low border border-outline-variant/25 rounded-lg overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full p-4 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-surface-container transition-colors"
                >
                  <span className="font-display text-base font-semibold text-on-surface">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-outline shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-primary' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 text-sm text-on-surface-variant leading-relaxed border-t border-outline-variant/15 pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
