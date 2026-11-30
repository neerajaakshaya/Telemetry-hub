import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowRight,
  Zap,
  PlayCircle,
  Terminal,
  Copy,
  Check,
  Search,
  CreditCard,
  CloudCog,
  Database,
  Shield,
  Gauge,
  BrainCircuit,
  GitBranch,
  CheckCircle2,
  Star,
  Activity,
} from 'lucide-react';
import { AppPage, ModalKind } from '../types';
import { SafeImage } from '../components/SafeImage';

interface ProductLandingPageProps {
  onNavigate: (page: AppPage) => void;
  onOpenModal: (kind: ModalKind) => void;
}

interface PreviewService {
  id: string;
  name: string;
  channel: string;
  envMeta: string;
  throughput: string;
  protocolMeta: string;
  latency: string;
  delta: string;
  health: 'NOMINAL' | 'RESERVED' | 'GUARDED';
  accent: 'primary' | 'secondary' | 'tertiary';
  searchKey: string;
  icon: 'payments' | 'cloud' | 'db' | 'security';
}

const PREVIEW_SERVICES: PreviewService[] = [
  {
    id: 'stripe',
    name: 'Stripe Gateway V3',
    channel: 'prod-edge',
    envMeta: 'us-east-1a · /v1/charges',
    throughput: '38,420 req/s',
    protocolMeta: 'gRPC · zero-copy',
    latency: '0.42 ms',
    delta: '-12% vs avg',
    health: 'NOMINAL',
    accent: 'primary',
    searchKey: 'stripe gateway v3 payment checkout prod-edge us-east-1a',
    icon: 'payments',
  },
  {
    id: 'aws',
    name: 'AWS Cluster US-East',
    channel: 'k8s-mesh',
    envMeta: '48 nodes · 912 active pods',
    throughput: '114,800 op/s',
    protocolMeta: 'eBPF socket trace',
    latency: '1.18 ms',
    delta: 'steady',
    health: 'NOMINAL',
    accent: 'secondary',
    searchKey: 'aws cluster us-east k8s kubernetes pods k8s-mesh',
    icon: 'cloud',
  },
  {
    id: 'postgres',
    name: 'Postgres Primary DB',
    channel: 'leader-01',
    envMeta: 'pool: 94/100 · WAL lag: 0ms',
    throughput: '22,310 qps',
    protocolMeta: 'pg_stat_statements',
    latency: '2.45 ms',
    delta: '+0.3ms',
    health: 'RESERVED',
    accent: 'primary',
    searchKey: 'postgres primary db database sql query replica leader-01',
    icon: 'db',
  },
  {
    id: 'sentinel',
    name: 'Threat Sentinel AI',
    channel: 'heuristics',
    envMeta: '0 anomalies flagged · 100% inspection',
    throughput: '62,900 pkt/s',
    protocolMeta: 'XDP kernel bypass',
    latency: '0.12 ms',
    delta: '-33% vs SLA',
    health: 'GUARDED',
    accent: 'tertiary',
    searchKey: 'threat sentinel ai security ml anomaly xdp',
    icon: 'security',
  },
];

const CLIENT_LOGOS = [
  { name: 'Vercel', mark: '▲' },
  { name: 'Supabase', mark: '◆' },
  { name: 'Stripe', mark: '▣' },
  { name: 'Linear', mark: '◎' },
  { name: 'Datadog', mark: '◈' },
  { name: 'Snowflake', mark: '❄' },
];

type ShowcaseTab = 'metrics' | 'traces' | 'logs' | 'probes';

export const ProductLandingPage: React.FC<ProductLandingPageProps> = ({
  onNavigate,
  onOpenModal,
}) => {
  const [cliCopied, setCliCopied] = useState(false);
  const [streamQuery, setStreamQuery] = useState('');
  const [activeTab, setActiveTab] = useState<ShowcaseTab>('metrics');
  const [ctaEmail, setCtaEmail] = useState('');
  const [ctaStatus, setCtaStatus] = useState<'idle' | 'error' | 'submitted'>('idle');
  const [liveP99, setLiveP99] = useState(1.18);
  const [ingestMs, setIngestMs] = useState(0.82);
  const filterInputRef = useRef<HTMLInputElement>(null);

  const cliCommand = 'curl -sSL https://get.telemetryhub.io | bash';

  useEffect(() => {
    const interval = setInterval(() => {
      setLiveP99(Number((1.12 + Math.random() * 0.14).toFixed(2)));
      setIngestMs(Number((0.76 + Math.random() * 0.12).toFixed(2)));
    }, 2800);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        if (document.activeElement !== filterInputRef.current) {
          e.preventDefault();
          filterInputRef.current?.focus();
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const handleCopyCli = () => {
    navigator.clipboard.writeText(cliCommand);
    setCliCopied(true);
    setTimeout(() => setCliCopied(false), 2000);
  };

  const filteredServices = PREVIEW_SERVICES.filter((svc) =>
    svc.searchKey.includes(streamQuery.toLowerCase().trim()) ||
    svc.name.toLowerCase().includes(streamQuery.toLowerCase().trim())
  );

  const handleBottomCta = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ctaEmail.trim() || !ctaEmail.includes('@')) {
      setCtaStatus('error');
      return;
    }
    setCtaStatus('submitted');
  };

  const renderServiceIcon = (type: PreviewService['icon'], accent: PreviewService['accent']) => {
    const colorMap = {
      primary: 'bg-primary/10 text-primary',
      secondary: 'bg-secondary/10 text-secondary',
      tertiary: 'bg-tertiary/10 text-tertiary',
    };
    return (
      <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${colorMap[accent]}`}>
        {type === 'payments' && <CreditCard className="w-4 h-4" />}
        {type === 'cloud' && <CloudCog className="w-4 h-4" />}
        {type === 'db' && <Database className="w-4 h-4" />}
        {type === 'security' && <Shield className="w-4 h-4" />}
      </div>
    );
  };

  return (
    <div className="relative w-full overflow-x-hidden">
      {/* Ambient Glow Orbs */}
      <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[850px] h-[380px] bg-gradient-to-tr from-inverse-primary/25 via-primary-container/20 to-secondary/15 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-96 -left-32 w-80 h-80 bg-primary/10 rounded-full blur-[110px] pointer-events-none" />
      <div className="absolute top-80 -right-32 w-80 h-80 bg-secondary/10 rounded-full blur-[110px] pointer-events-none" />

      {/* HERO SECTION */}
      <section className="relative max-w-7xl mx-auto px-6 pt-12 pb-14">
        <div className="flex flex-col items-center text-center max-w-4xl mx-auto">
          <button
            type="button"
            onClick={() => onNavigate('features')}
            className="inline-flex items-center gap-2 text-xs font-mono text-on-surface-variant hover:text-primary transition-colors mb-6 cursor-pointer"
          >
            <span>Telemetry Stream 2.0</span>
            <span aria-hidden="true">·</span>
            <span>Ultra-low latency edge tracing</span>
            <ArrowRight className="w-3.5 h-3.5 text-secondary" />
          </button>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-[56px] lg:leading-[64px] font-bold tracking-tight text-on-surface mb-5 [text-wrap:balance]">
            Real-time Telemetry &amp; Distributed Observability for{' '}
            <span className="bg-gradient-to-r from-primary via-primary-container to-secondary bg-clip-text text-transparent">
              Modern Stacks
            </span>
          </h1>

          <p className="text-base sm:text-lg text-on-surface-variant max-w-2xl leading-relaxed mb-8">
            Ingest billions of metrics, trace distributed microservices in sub-milliseconds, and detect system anomalies before your users do. Zero runtime overhead.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 w-full mb-7">
            <button
              type="button"
              onClick={() => onOpenModal('trial')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-gradient-to-r from-inverse-primary via-primary-container to-primary text-on-primary text-sm font-semibold shadow-[0_0_24px_rgba(160,120,255,0.45)] hover:shadow-[0_0_34px_rgba(208,188,255,0.68)] transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              <Zap className="w-4 h-4" />
              <span>Get Started Free</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('live-demo')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-surface-container-high hover:bg-surface-container-highest text-on-surface text-sm font-medium border border-outline-variant/30 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <PlayCircle className="w-4 h-4 text-secondary" />
              <span>View Live Sandbox</span>
            </button>
          </div>

          {/* CLI Quick Command */}
          <div className="inline-flex items-center gap-3 bg-surface-container-lowest/90 border border-outline-variant/30 px-4 py-2 rounded-lg max-w-full">
            <Terminal className="w-4 h-4 text-outline shrink-0" />
            <code className="font-mono text-xs text-secondary truncate">{cliCommand}</code>
            <button
              type="button"
              onClick={handleCopyCli}
              className="inline-flex items-center gap-1.5 font-mono text-[11px] px-2.5 py-1 rounded bg-surface-container-high hover:bg-surface-container-highest text-on-surface-variant hover:text-on-surface transition-colors shrink-0 cursor-pointer"
            >
              {cliCopied ? <Check className="w-3 h-3 text-tertiary" /> : <Copy className="w-3 h-3" />}
              <span>{cliCopied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>

        {/* Monochrome Client Grid */}
        <div className="mt-14 pt-6 max-w-5xl mx-auto">
          <p className="text-center font-mono text-[11px] uppercase tracking-widest text-outline mb-6">
            Trusted by SRE &amp; Platform Teams Worldwide
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-6 items-center justify-items-center opacity-70">
            {CLIENT_LOGOS.map((client) => (
              <div
                key={client.name}
                className="flex items-center gap-2 font-display text-lg font-semibold text-on-surface-variant hover:text-on-surface transition-colors"
              >
                <span className="text-sm text-outline" aria-hidden="true">
                  {client.mark}
                </span>
                <span>{client.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* LIVE INTERACTIVE TELEMETRY PREVIEW */}
      <section className="max-w-7xl mx-auto px-6 pb-14">
        <div className="bg-surface-container/85 border border-outline-variant/30 rounded-xl shadow-2xl backdrop-blur-xl overflow-hidden">
          {/* Cockpit Topbar */}
          <div className="bg-surface-container-high px-5 py-3.5 flex flex-wrap items-center justify-between gap-4 border-b border-outline-variant/25">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 font-mono text-xs text-on-surface">
                <Activity className="w-4 h-4 text-tertiary" />
                <span>mesh.telemetryhub.internal/global-view</span>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-outline absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  ref={filterInputRef}
                  type="text"
                  value={streamQuery}
                  onChange={(e) => setStreamQuery(e.target.value)}
                  placeholder="Filter microservices..."
                  aria-label="Filter microservices"
                  className="bg-surface-container-lowest/90 border border-outline-variant/30 text-on-surface placeholder:text-outline font-mono text-xs pl-8 pr-12 py-1.5 rounded-md focus:outline-none focus:border-primary w-52 sm:w-64"
                />
                <span className="absolute right-2 top-1/2 -translate-y-1/2 font-mono text-[10px] text-outline">
                  ⌘K
                </span>
              </div>
              <span className="font-mono text-xs text-secondary tabular-nums">
                $207.6k Active Vol
              </span>
              <span className="font-mono text-xs text-tertiary">
                · Live Stream
              </span>
            </div>
          </div>

          {/* Cockpit Body */}
          <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Nodes Table (7 cols) */}
            <div className="lg:col-span-7 flex flex-col gap-3">
              <div className="grid grid-cols-12 text-outline font-mono text-[11px] uppercase tracking-wider px-3">
                <span className="col-span-6 sm:col-span-5">Node / Service</span>
                <span className="hidden sm:block sm:col-span-3 text-right">Channel</span>
                <span className="col-span-3 sm:col-span-2 text-right">p99 Latency</span>
                <span className="col-span-3 sm:col-span-2 text-right">Health</span>
              </div>

              <div className="space-y-2">
                {filteredServices.length > 0 ? (
                  filteredServices.map((svc) => (
                    <button
                      key={svc.id}
                      type="button"
                      onClick={() => onNavigate('live-demo')}
                      className="w-full text-left bg-surface-container-low hover:bg-surface-container-high border border-outline-variant/20 transition-colors px-3.5 py-3 rounded-lg grid grid-cols-12 items-center gap-2 cursor-pointer"
                    >
                      <div className="col-span-6 sm:col-span-5 flex items-center gap-3 min-w-0">
                        {renderServiceIcon(svc.icon, svc.accent)}
                        <div className="min-w-0">
                          <div className="font-display text-sm font-semibold text-on-surface truncate">
                            {svc.name}
                          </div>
                          <div className="font-mono text-[11px] text-outline truncate">
                            {svc.channel} · {svc.envMeta}
                          </div>
                        </div>
                      </div>
                      <div className="hidden sm:block sm:col-span-3 text-right">
                        <div className="font-mono text-xs text-on-surface tabular-nums">
                          {svc.throughput}
                        </div>
                        <div className="font-mono text-[11px] text-outline">
                          {svc.protocolMeta}
                        </div>
                      </div>
                      <div className="col-span-3 sm:col-span-2 text-right">
                        <div className="font-mono text-sm font-semibold text-secondary tabular-nums">
                          {svc.latency}
                        </div>
                        <div className="font-mono text-[11px] text-outline tabular-nums">
                          {svc.delta}
                        </div>
                      </div>
                      <div className="col-span-3 sm:col-span-2 text-right">
                        <span
                          className={`font-mono text-[11px] font-semibold ${
                            svc.health === 'RESERVED'
                              ? 'text-secondary'
                              : 'text-tertiary'
                          }`}
                        >
                          {svc.health}
                        </span>
                      </div>
                    </button>
                  ))
                ) : (
                  <div className="bg-surface-container-low border border-outline-variant/20 rounded-lg p-8 text-center">
                    <p className="text-sm text-on-surface-variant">
                      No services matched &ldquo;{streamQuery}&rdquo;.
                    </p>
                    <button
                      type="button"
                      onClick={() => setStreamQuery('')}
                      className="mt-3 text-xs font-mono text-primary hover:underline cursor-pointer"
                    >
                      Reset Filter
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Sparkline Area Panel (5 cols) */}
            <div className="lg:col-span-5 bg-surface-container-lowest/90 border border-outline-variant/25 p-5 rounded-lg flex flex-col justify-between">
              <div className="flex items-start justify-between gap-4 mb-3">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-wider text-outline">
                    Global Telemetry Stream
                  </span>
                  <div className="font-display text-lg font-semibold text-on-surface tabular-nums mt-0.5">
                    99.98% Under 2ms
                  </div>
                </div>
                <span className="font-mono text-xs text-secondary tabular-nums">
                  p99: {liveP99.toFixed(2)}ms
                </span>
              </div>

              <div className="relative w-full h-36 my-2">
                <svg
                  className="w-full h-full text-secondary"
                  fill="none"
                  preserveAspectRatio="none"
                  viewBox="0 0 400 120"
                  aria-label="Global telemetry latency sparkline"
                >
                  <defs>
                    <linearGradient id="landingStreamGrad" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="currentColor" stopOpacity="0.35" />
                      <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M0,80 Q40,65 80,75 T160,40 T240,60 T320,30 T400,20 L400,120 L0,120 Z"
                    fill="url(#landingStreamGrad)"
                  />
                  <path
                    d="M0,80 Q40,65 80,75 T160,40 T240,60 T320,30 T400,20"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeWidth="2.5"
                  />
                  <circle cx="160" cy="40" fill="#4cd7f6" r="4" />
                  <circle cx="320" cy="30" fill="#d0bcff" r="4" />
                </svg>
              </div>

              <div className="grid grid-cols-3 gap-2.5 pt-2">
                <div className="bg-surface-container-high/70 p-2.5 rounded-md">
                  <div className="font-mono text-[10px] text-outline uppercase">
                    Ingest Latency
                  </div>
                  <div className="font-mono text-sm font-semibold text-tertiary tabular-nums mt-0.5">
                    {ingestMs.toFixed(2)}ms
                  </div>
                </div>
                <div className="bg-surface-container-high/70 p-2.5 rounded-md">
                  <div className="font-mono text-[10px] text-outline uppercase">
                    Drop Ratio
                  </div>
                  <div className="font-mono text-sm font-semibold text-on-surface tabular-nums mt-0.5">
                    0.000%
                  </div>
                </div>
                <div className="bg-surface-container-high/70 p-2.5 rounded-md">
                  <div className="font-mono text-[10px] text-outline uppercase">
                    Kernel eBPF
                  </div>
                  <div className="font-mono text-sm font-semibold text-secondary mt-0.5">
                    Active
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* METRICS & PROOF STATS BAR */}
      <section className="max-w-7xl mx-auto px-6 py-10">
        <div className="bg-surface-container/60 border border-outline-variant/25 rounded-xl p-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div className="flex flex-col items-center">
              <span className="font-display text-3xl sm:text-4xl font-bold text-primary tracking-tight tabular-nums">
                10M+
              </span>
              <span className="text-sm text-on-surface mt-1.5">Events / sec processed</span>
              <span className="font-mono text-xs text-outline mt-0.5">Real-time linear scaling</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="font-display text-3xl sm:text-4xl font-bold text-secondary tracking-tight tabular-nums">
                &lt; 1.2ms
              </span>
              <span className="text-sm text-on-surface mt-1.5">Global p99 Query Latency</span>
              <span className="font-mono text-xs text-outline mt-0.5">Direct analytical storage</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="font-display text-3xl sm:text-4xl font-bold text-tertiary tracking-tight tabular-nums">
                99.999%
              </span>
              <span className="text-sm text-on-surface mt-1.5">Ingestion Uptime SLA</span>
              <span className="font-mono text-xs text-outline mt-0.5">Dual-edge failover</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="font-display text-3xl sm:text-4xl font-bold text-primary-container tracking-tight tabular-nums">
                65%
              </span>
              <span className="text-sm text-on-surface mt-1.5">Cloud Bill Reduction</span>
              <span className="font-mono text-xs text-outline mt-0.5">vs legacy enterprise APMs</span>
            </div>
          </div>
        </div>
      </section>

      {/* CORE VALUE PROPOSITIONS */}
      <section className="max-w-7xl mx-auto px-6 py-14">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="font-mono text-xs uppercase tracking-widest text-secondary">
            Architectural Superiority
          </p>
          <h2 className="font-display text-3xl font-semibold text-on-surface mt-2 [text-wrap:balance]">
            Engineered for Extreme Workloads
          </h2>
          <p className="text-sm sm:text-base text-on-surface-variant mt-2.5">
            Traditional agents choke on high throughput. Telemetry Hub uses non-intrusive eBPF hooks directly inside the Linux kernel.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1 */}
          <div className="bg-surface-container/70 border border-outline-variant/25 rounded-xl p-6 flex flex-col justify-between hover:bg-surface-container-high/60 transition-colors">
            <div>
              <div className="w-11 h-11 rounded-lg bg-secondary/15 flex items-center justify-center text-secondary mb-5">
                <Gauge className="w-6 h-6" />
              </div>
              <h3 className="font-display text-xl font-semibold text-on-surface mb-2.5">
                Sub-millisecond Ingestion
              </h3>
              <p className="text-sm text-on-surface-variant leading-relaxed mb-6">
                Kernel-level eBPF probes stream telemetry directly to your dashboard with under 1ms overhead. Never patch an application or touch bytecode again.
              </p>
            </div>
            <div className="bg-surface-container-lowest/90 p-4 rounded-lg border border-outline-variant/20">
              <div className="flex items-center justify-between text-outline font-mono text-[11px] mb-2.5">
                <span>Ring Buffer</span>
                <span className="text-secondary tabular-nums">0.08ms TAP</span>
              </div>
              <div className="space-y-2">
                <div className="h-7 rounded bg-surface-container-high px-2.5 flex items-center justify-between font-mono text-xs text-on-surface">
                  <span>Kernel eBPF</span>
                  <span className="text-tertiary">Direct IO</span>
                </div>
                <div className="h-7 rounded bg-surface-container-high/40 px-2.5 flex items-center justify-between font-mono text-xs text-outline">
                  <span>User App</span>
                  <span>Zero Stalls</span>
                </div>
              </div>
            </div>
          </div>

          {/* Card 2 */}
          <div className="bg-surface-container/70 border border-outline-variant/25 rounded-xl p-6 flex flex-col justify-between hover:bg-surface-container-high/60 transition-colors">
            <div>
              <div className="w-11 h-11 rounded-lg bg-primary/15 flex items-center justify-center text-primary mb-5">
                <BrainCircuit className="w-6 h-6" />
              </div>
              <h3 className="font-display text-xl font-semibold text-on-surface mb-2.5">
                Automated Anomaly Detection
              </h3>
              <p className="text-sm text-on-surface-variant leading-relaxed mb-6">
                Machine learning heuristics spotlight memory leaks, cascading timeouts, and abnormal payment failure rates before synthetic health alerts trigger.
              </p>
            </div>
            <div className="bg-surface-container-lowest/90 p-4 rounded-lg border border-outline-variant/20">
              <div className="flex items-center justify-between text-outline font-mono text-[11px] mb-2.5">
                <span>Pattern Detection</span>
                <span className="text-error font-semibold">Prevented</span>
              </div>
              <div className="h-14 w-full flex items-end gap-1.5">
                <span className="flex-1 bg-secondary/35 h-3.5 rounded-sm" />
                <span className="flex-1 bg-secondary/35 h-5 rounded-sm" />
                <span className="flex-1 bg-secondary/35 h-4 rounded-sm" />
                <span className="flex-1 bg-secondary/45 h-6 rounded-sm" />
                <span className="flex-1 bg-secondary/45 h-7 rounded-sm" />
                <span className="flex-1 bg-error h-12 rounded-sm" />
                <span className="flex-1 bg-tertiary h-4 rounded-sm" />
                <span className="flex-1 bg-tertiary h-3.5 rounded-sm" />
              </div>
            </div>
          </div>

          {/* Card 3 */}
          <div className="bg-surface-container/70 border border-outline-variant/25 rounded-xl p-6 flex flex-col justify-between hover:bg-surface-container-high/60 transition-colors">
            <div>
              <div className="w-11 h-11 rounded-lg bg-tertiary/15 flex items-center justify-center text-tertiary mb-5">
                <GitBranch className="w-6 h-6" />
              </div>
              <h3 className="font-display text-xl font-semibold text-on-surface mb-2.5">
                Full-Fidelity Tracing
              </h3>
              <p className="text-sm text-on-surface-variant leading-relaxed mb-6">
                100% trace capture without probabilistic sampling loss. Find needle-in-the-haystack production bugs that standard 1%-sampling collectors miss.
              </p>
            </div>
            <div className="bg-surface-container-lowest/90 p-4 rounded-lg border border-outline-variant/20">
              <div className="flex items-center justify-between text-outline font-mono text-[11px] mb-2.5">
                <span>Trace Tree Sample</span>
                <span className="text-tertiary tabular-nums">100% Stored</span>
              </div>
              <div className="space-y-1.5 font-mono text-xs">
                <div className="w-full bg-primary/20 text-primary px-2.5 py-1 rounded truncate">
                  GET /checkout [1.2ms]
                </div>
                <div className="w-4/5 ml-auto bg-secondary/20 text-secondary px-2.5 py-1 rounded truncate">
                  AuthTokenVerify [0.3ms]
                </div>
                <div className="w-3/5 ml-auto bg-tertiary/20 text-tertiary px-2.5 py-1 rounded truncate">
                  Postgres.Exec [0.5ms]
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* INTERACTIVE FEATURE SHOWCASE TABS */}
      <section className="max-w-7xl mx-auto px-6 py-12">
        <div className="bg-surface-container/85 border border-outline-variant/30 rounded-xl p-6 md:p-10 shadow-xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-primary">
                Unified Deep Inspection
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-on-surface mt-1.5 [text-wrap:balance]">
                Everything you need in one analytical canvas
              </h2>
            </div>

            <div className="inline-flex flex-wrap items-center gap-1 bg-surface-container-lowest p-1 rounded-lg border border-outline-variant/25">
              {(
                [
                  { id: 'metrics', label: 'Metrics' },
                  { id: 'traces', label: 'Traces' },
                  { id: 'logs', label: 'Logs' },
                  { id: 'probes', label: 'Synthetic Probes' },
                ] as { id: ShowcaseTab; label: string }[]
              ).map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-4 py-2 rounded-md text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-surface-container-high text-on-surface shadow-sm'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {activeTab === 'metrics' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5 space-y-4">
                <h3 className="font-display text-2xl font-semibold text-on-surface">
                  Sub-second Aggregated Metrics
                </h3>
                <p className="text-sm text-on-surface-variant leading-relaxed">
                  Query millions of high-cardinality time series instantly. Leverage standard PromQL or our native vector engine for zero-lag alerts.
                </p>
                <ul className="space-y-2.5 text-xs sm:text-sm text-on-surface-variant">
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
                    <span>High-cardinality label indexing without cost explosions</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
                    <span>PromQL, OpenTelemetry, and StatsD native translation</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
                    <span>13-month raw metric resolution without downsampling</span>
                  </li>
                </ul>
              </div>
              <div className="lg:col-span-7 bg-surface-container-lowest p-5 rounded-lg border border-outline-variant/25">
                <div className="flex items-center justify-between pb-3 border-b border-outline-variant/25 mb-4">
                  <code className="font-mono text-xs text-primary">
                    rate(http_requests_total&#123;status=&quot;500&quot;&#125;[1m])
                  </code>
                  <span className="font-mono text-[11px] text-tertiary tabular-nums">
                    Exec: 2.1ms
                  </span>
                </div>
                <div className="h-44 w-full flex items-end gap-2 pt-2">
                  {[40, 60, 35, 80, 45, 95, 70, 50, 30].map((pct, idx) => (
                    <div
                      key={idx}
                      style={{ height: `${pct}%` }}
                      className={`flex-1 rounded-t transition-colors ${
                        idx === 8
                          ? 'bg-secondary hover:bg-secondary-fixed'
                          : idx === 6
                          ? 'bg-primary/40 hover:bg-primary/60'
                          : 'bg-primary/25 hover:bg-primary/45'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'traces' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5 space-y-4">
                <h3 className="font-display text-2xl font-semibold text-on-surface">
                  End-to-End Distributed Tracing
                </h3>
                <p className="text-sm text-on-surface-variant leading-relaxed">
                  Follow requests across distributed serverless functions, Kubernetes pods, and third-party APIs. Spot bottlenecks down to the exact line of SQL code.
                </p>
                <ul className="space-y-2.5 text-xs sm:text-sm text-on-surface-variant">
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                    <span>OpenTelemetry standard W3C context propagation</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                    <span>Automatic span correlation with logs and exceptions</span>
                  </li>
                </ul>
              </div>
              <div className="lg:col-span-7 bg-surface-container-lowest p-5 rounded-lg border border-outline-variant/25 font-mono text-xs space-y-2.5">
                <div className="p-2.5 rounded bg-surface-container-high flex justify-between">
                  <span className="text-on-surface">POST /api/v2/orders/dispatch</span>
                  <span className="text-secondary tabular-nums">42.1ms</span>
                </div>
                <div className="pl-4 space-y-2">
                  <div className="p-2.5 rounded bg-surface-container flex justify-between">
                    <span className="text-on-surface-variant">InventoryVerification</span>
                    <span className="text-tertiary tabular-nums">3.4ms</span>
                  </div>
                  <div className="p-2.5 rounded bg-surface-container flex justify-between">
                    <span className="text-on-surface-variant">RedisCache.GetLock</span>
                    <span className="text-tertiary tabular-nums">0.8ms</span>
                  </div>
                  <div className="p-2.5 rounded bg-surface-container flex justify-between">
                    <span className="text-on-surface-variant">PaymentProcessor.Authorize</span>
                    <span className="text-primary font-semibold tabular-nums">36.1ms</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'logs' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5 space-y-4">
                <h3 className="font-display text-2xl font-semibold text-on-surface">
                  Structured Streaming Logs
                </h3>
                <p className="text-sm text-on-surface-variant leading-relaxed">
                  Live tail structured JSON logs at petabyte scale. Search across trillions of records without slow cluster re-indexing phases.
                </p>
                <ul className="space-y-2.5 text-xs sm:text-sm text-on-surface-variant">
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-tertiary shrink-0" />
                    <span>Live tailing with zero query throttling</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-tertiary shrink-0" />
                    <span>Automatic JSON field extraction and schema mapping</span>
                  </li>
                </ul>
              </div>
              <div className="lg:col-span-7 bg-surface-container-lowest p-5 rounded-lg border border-outline-variant/25 font-mono text-xs space-y-2 leading-relaxed">
                <div className="text-tertiary">
                  [2026-11-30T13:22:01Z] [INFO] Worker pool initialized (concurrency=128)
                </div>
                <div className="text-on-surface-variant">
                  [2026-11-30T13:22:03Z] [DEBUG] TLS handshake completed in 1.4ms (edge-eu-central)
                </div>
                <div className="text-primary">
                  [2026-11-30T13:22:04Z] [TRACE] Ingestion pipeline buffer sync: 0 pending
                </div>
                <div className="text-secondary">
                  [2026-11-30T13:22:05Z] [INFO] Healthy heartbeat sent to cluster consensus
                </div>
              </div>
            </div>
          )}

          {activeTab === 'probes' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5 space-y-4">
                <h3 className="font-display text-2xl font-semibold text-on-surface">
                  Global Edge Synthetics
                </h3>
                <p className="text-sm text-on-surface-variant leading-relaxed">
                  Emulate real user transactions from 42 worldwide edge locations. Verify API endpoints, DNS propagation, and multi-step UI funnels continuously.
                </p>
                <ul className="space-y-2.5 text-xs sm:text-sm text-on-surface-variant">
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
                    <span>42 global edge testing regions</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
                    <span>Full headless Chromium multi-step browser scripts</span>
                  </li>
                </ul>
              </div>
              <div className="lg:col-span-7 bg-surface-container-lowest p-5 rounded-lg border border-outline-variant/25 grid grid-cols-2 gap-3 font-mono text-xs">
                {[
                  { city: 'Tokyo (NRT)', status: '200 OK · 18ms' },
                  { city: 'Frankfurt (FRA)', status: '200 OK · 24ms' },
                  { city: 'São Paulo (GRU)', status: '200 OK · 62ms' },
                  { city: 'N. Virginia (IAD)', status: '200 OK · 9ms' },
                ].map((probe) => (
                  <div key={probe.city} className="bg-surface-container p-3.5 rounded-md">
                    <div className="text-outline">{probe.city}</div>
                    <div className="text-tertiary font-semibold tabular-nums mt-1">
                      {probe.status}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* TESTIMONIAL BANNER */}
      <section className="max-w-7xl mx-auto px-6 py-12">
        <div className="bg-surface-container/60 border border-outline-variant/25 rounded-xl p-8 md:p-10 relative overflow-hidden">
          <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
          <div className="flex flex-col lg:flex-row items-center gap-8 relative z-10">
            <div className="w-24 h-24 rounded-full overflow-hidden shrink-0 ring-2 ring-primary/40">
              <SafeImage
                src="/src/assets/images/avatar_david_vance_1796046873744.jpg"
                alt="David K. Vance, VP of Infrastructure and SRE at Apex Financial Technologies"
                className="w-full h-full object-cover"
                fallbackLabel="DV"
              />
            </div>
            <div className="space-y-3 text-left">
              <div className="flex items-center gap-1 text-secondary" aria-label="5 out of 5 stars">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <blockquote className="font-display text-lg sm:text-xl text-on-surface leading-relaxed">
                &ldquo;Telemetry Hub replaced four distinct monitoring tools for us overnight. We slashed our APM bill by 65% while gaining sub-millisecond trace visibility during our Black Friday transaction surges. It has become our engineering cockpit.&rdquo;
              </blockquote>
              <div className="text-sm">
                <div className="font-semibold text-on-surface">David K. Vance</div>
                <div className="text-xs text-outline">
                  VP of Infrastructure &amp; SRE · Apex Financial Technologies
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BOTTOM CTA BANNER */}
      <section className="max-w-7xl mx-auto px-6 py-12 mb-8">
        <div className="bg-gradient-to-br from-surface-container via-surface-container-high to-surface-container-low border border-outline-variant/30 rounded-xl p-8 sm:p-12 text-center shadow-2xl relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(208,188,255,0.12)_0,transparent_70%)] pointer-events-none" />
          <div className="max-w-2xl mx-auto relative z-10">
            <p className="font-mono text-xs uppercase tracking-widest text-tertiary">
              Get Live in 5 Minutes
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-on-surface mt-2 mb-3 [text-wrap:balance]">
              Ready to eliminate blind spots in your production stack?
            </h2>
            <p className="text-sm sm:text-base text-on-surface-variant mb-7">
              Deploy our zero-overhead eBPF daemon in seconds. Free 14-day trial with full feature access, no credit card required.
            </p>

            {ctaStatus === 'submitted' ? (
              <div className="max-w-md mx-auto bg-surface-container-lowest border border-tertiary/40 rounded-lg p-4 text-left space-y-2">
                <div className="flex items-center gap-2 text-tertiary text-sm font-semibold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Demo environment provisioned for {ctaEmail}</span>
                </div>
                <p className="text-xs text-on-surface-variant">
                  Your cluster sandbox and OTLP ingest token are ready. Launch the interactive sandbox or inspect the quickstart guide.
                </p>
                <div className="flex gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => onNavigate('live-demo')}
                    className="text-xs font-mono text-secondary hover:underline cursor-pointer"
                  >
                    Open Live Sandbox →
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCtaStatus('idle');
                      setCtaEmail('');
                    }}
                    className="text-xs font-mono text-outline hover:text-on-surface cursor-pointer"
                  >
                    Use another email
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleBottomCta}
                className="flex flex-col sm:flex-row items-center gap-2.5 max-w-md mx-auto"
                noValidate
              >
                <input
                  type="email"
                  value={ctaEmail}
                  onChange={(e) => {
                    setCtaEmail(e.target.value);
                    if (ctaStatus === 'error') setCtaStatus('idle');
                  }}
                  placeholder="name@company.com"
                  aria-label="Work email address"
                  required
                  className="w-full bg-surface-container-lowest border border-outline-variant/40 text-on-surface placeholder:text-outline text-sm px-4 py-2.5 rounded-md focus:outline-none focus:border-primary"
                />
                <button
                  type="submit"
                  className="w-full sm:w-auto shrink-0 px-5 py-2.5 rounded-md bg-gradient-to-r from-inverse-primary via-primary-container to-primary text-on-primary text-sm font-semibold shadow-[0_0_20px_rgba(160,120,255,0.4)] hover:shadow-[0_0_28px_rgba(208,188,255,0.65)] transition-all cursor-pointer whitespace-nowrap"
                >
                  Start Free Trial
                </button>
              </form>
            )}

            {ctaStatus === 'error' && (
              <p className="text-xs text-error mt-2" role="alert">
                Please enter a valid work email address.
              </p>
            )}

            <div className="flex flex-wrap items-center justify-center gap-6 mt-6 text-outline text-xs">
              <span className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-tertiary" /> SOC2 Type II Certified
              </span>
              <span className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-tertiary" /> HIPAA &amp; GDPR Compliant
              </span>
              <span className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-tertiary" /> Cancel anytime
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
