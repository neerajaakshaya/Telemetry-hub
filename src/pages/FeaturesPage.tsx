import React, { useState } from 'react';
import {
  Cpu,
  Network,
  FileText,
  Terminal,
  Copy,
  Check,
  Radio,
  ShieldCheck,
  Scale,
  Cloud,
  BellOff,
  TrendingUp,
  ArrowLeftRight,
  AlertOctagon,
  PlayCircle,
  ArrowRight,
  CheckCircle2,
  BarChart3,
  Globe,
  BrainCircuit,
  Cable,
} from 'lucide-react';
import { AppPage, ModalKind } from '../types';
import { SafeImage } from '../components/SafeImage';

interface FeaturesPageProps {
  onNavigate: (page: AppPage) => void;
  onOpenModal: (kind: ModalKind) => void;
}

type SdkLang = 'go' | 'rust' | 'node' | 'python' | 'helm';

const SDK_SNIPPETS: Record<
  SdkLang,
  { label: string; filename: string; code: string }
> = {
  go: {
    label: 'Go',
    filename: 'telemetry_init.go',
    code: `package main

import (
    "context"
    "github.com/telemetryhub/sdk-go/v2/telemetry"
)

func main() {
    ctx := context.Background()

    // Bootstrap zero-loss tracer connected to kernel eBPF probe
    tp, shutdown, err := telemetry.Init(ctx, telemetry.Config{
        ServiceName: "checkout-api",
        Endpoint:    "otlp.telemetryhub.internal:4317",
        SampleRate:  1.0, // 100% fidelity trace recording
    })
    defer shutdown(ctx)

    // Start microsecond span tracking
    tracer := tp.Tracer("order-orchestrator")
    ctx, span := tracer.Start(ctx, "ProcessPaymentOrder")
    defer span.End()
}`,
  },
  rust: {
    label: 'Rust',
    filename: 'main.rs',
    code: `use telemetryhub_rs::{init_tracer, TracerConfig};

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    // Initialize lockless asynchronous pipeline
    let _guard = init_tracer(TracerConfig {
        service_name: "settlement-engine".into(),
        collector_addr: "127.0.0.1:4317".into(),
        ebpf_kprobe_mode: true,
    }).await?;

    tracing::info!(target: "payment_flow", status = "dispatched");
    Ok(())
}`,
  },
  node: {
    label: 'Node.js',
    filename: 'tracing.js',
    code: `const { initTelemetry } = require('@telemetryhub/node');

// Zero-code auto-instrumentation hooks for Express, Fastify, Redis, and PgSQL
initTelemetry({
  serviceName: 'inventory-gateway',
  endpoint: process.env.TELEMETRY_HUB_ENDPOINT || 'localhost:4318',
  logCaptureLevel: 'debug',
  enableDbFlamegraphs: true,
});`,
  },
  python: {
    label: 'Python',
    filename: 'telemetry_setup.py',
    code: `from telemetryhub import init_agent, trace_async

# Automatic monkeypatching for AsyncIO, FastAPI, Celery, SQLAlchemy
telemetry = init_agent(
    service_name="fraud-detection-worker",
    otlp_endpoint="grpc://otlp.telemetryhub.internal:4317",
    enable_memory_profiler=True,
)

@trace_async(span_name="evaluate_risk_model")
async def process_event(event_payload):
    return await model.predict(event_payload)`,
  },
  helm: {
    label: 'Kubernetes Helm',
    filename: 'deploy-agent.sh',
    code: `# Deploy Cluster-Wide Telemetry Hub Daemonset & eBPF collector via Helm
helm repo add telemetryhub https://charts.telemetryhub.io
helm repo update

helm install telemetry-agent telemetryhub/cluster-daemon \\
  --namespace telemetry-system --create-namespace \\
  --set clusterName="k8s-prod-useast-01" \\
  --set apiKey="th_live_89af32bc00941e" \\
  --set ebpf.networkTraces.enabled=true \\
  --set compliance.gdprScrub=true`,
  },
};

interface RegionPin {
  id: string;
  code: string;
  status: string;
  ping: string;
  load: string;
  detail: string;
  top: string;
  left: string;
  accent: 'tertiary' | 'secondary' | 'primary';
}

const REGION_PINS: RegionPin[] = [
  {
    id: 'us-east',
    code: 'US-EAST-1',
    status: 'HEALTHY',
    ping: '12ms',
    load: '44.8%',
    detail: '3.4M eps · TLS 1.3 Active',
    top: '34%',
    left: '23%',
    accent: 'tertiary',
  },
  {
    id: 'eu-central',
    code: 'EU-CENTRAL-1 (FRA)',
    status: 'SCRUBBING ON',
    ping: '19ms',
    load: '68.2%',
    detail: 'GDPR Sovereign Scrub: 100%',
    top: '29%',
    left: '49%',
    accent: 'tertiary',
  },
  {
    id: 'ap-northeast',
    code: 'AP-NORTHEAST-1 (TYO)',
    status: 'PEAK TRAFFIC',
    ping: '28ms',
    load: '79.1%',
    detail: 'Auto-scale Nodes: +12',
    top: '36%',
    left: '79%',
    accent: 'secondary',
  },
  {
    id: 'ap-southeast',
    code: 'AP-SOUTHEAST-1 (SIN)',
    status: 'NOMINAL',
    ping: '32ms',
    load: '31.4%',
    detail: 'Edge Sync: Synced',
    top: '57%',
    left: '73%',
    accent: 'tertiary',
  },
];

export const FeaturesPage: React.FC<FeaturesPageProps> = ({
  onNavigate,
  onOpenModal,
}) => {
  const [selectedLang, setSelectedLang] = useState<SdkLang>('go');
  const [copiedSdk, setCopiedSdk] = useState(false);
  const [exportedTrace, setExportedTrace] = useState(false);
  const [selectedRegionId, setSelectedRegionId] = useState<string>('eu-central');
  const [remediated, setRemediated] = useState(false);
  const [remediating, setRemediating] = useState(false);

  const selectedRegion = REGION_PINS.find((r) => r.id === selectedRegionId) ?? REGION_PINS[1];

  const handleCopySdk = () => {
    navigator.clipboard.writeText(SDK_SNIPPETS[selectedLang].code);
    setCopiedSdk(true);
    setTimeout(() => setCopiedSdk(false), 2000);
  };

  const handleExportTrace = () => {
    const payload = {
      traceId: '7a89f9208e12c09b',
      service: 'api-gateway',
      endpoint: 'POST /checkout/order-dispatch',
      durationMs: 84.21,
      status: '504 Gateway Timeout',
      bottleneckSpan: 'postgres-order-db: tx_lock_inventory (81.19ms)',
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'trace-7a89f92-otel.json';
    a.click();
    URL.revokeObjectURL(url);
    setExportedTrace(true);
    setTimeout(() => setExportedTrace(false), 2500);
  };

  const handleRemediate = () => {
    if (remediated || remediating) return;
    setRemediating(true);
    setTimeout(() => {
      setRemediating(false);
      setRemediated(true);
    }, 850);
  };

  return (
    <div className="flex flex-col w-full">
      {/* Hero Section */}
      <section className="relative w-full overflow-hidden bg-surface-container-lowest py-12">
        <div className="absolute inset-0 pointer-events-none opacity-40">
          <div className="absolute -top-40 left-1/4 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[120px]" />
          <div className="absolute top-20 right-10 w-[500px] h-[500px] bg-secondary/10 rounded-full blur-[140px]" />
        </div>

        <div className="relative max-w-7xl mx-auto px-6">
          <p className="font-mono text-xs text-primary mb-4">
            Architecture &amp; Core Capabilities · Kernel eBPF Engine
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-10">
            <div className="lg:col-span-8 space-y-4">
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[52px] lg:leading-[60px] font-bold text-on-surface tracking-tight [text-wrap:balance]">
                Built for engineers who demand{' '}
                <span className="bg-gradient-to-r from-primary via-primary-container to-secondary bg-clip-text text-transparent">
                  absolute observability
                </span>{' '}
                without sampling compromises.
              </h1>
              <p className="text-base sm:text-lg text-on-surface-variant max-w-2xl leading-relaxed">
                Deep inspect every request, goroutine, and database query from the edge to bare metal. 100% fidelity trace ingestion with deterministic sub-millisecond dispatch.
              </p>
            </div>

            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3">
              <div className="p-4 rounded-xl bg-surface-container/75 border border-outline-variant/25">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-mono text-[11px] text-outline uppercase">
                    Ingest Throughput
                  </span>
                  <span className="text-tertiary font-mono text-xs font-semibold tabular-nums">
                    9.84M spans/sec
                  </span>
                </div>
                <div className="w-full h-1.5 bg-surface-container-highest rounded-full overflow-hidden">
                  <div className="w-[88%] h-full bg-tertiary" />
                </div>
                <div className="flex justify-between text-outline font-mono text-[11px] mt-2 tabular-nums">
                  <span>Core Buffer: 412 MB</span>
                  <span>Drop Rate: 0.000%</span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-surface-container/75 border border-outline-variant/25">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-mono text-[11px] text-outline uppercase">
                    CPU Overhead (eBPF)
                  </span>
                  <span className="text-secondary font-mono text-xs font-semibold tabular-nums">
                    &lt; 0.28% Total
                  </span>
                </div>
                <div className="w-full h-1.5 bg-surface-container-highest rounded-full overflow-hidden">
                  <div className="w-[12%] h-full bg-secondary" />
                </div>
                <div className="flex justify-between text-outline font-mono text-[11px] mt-2">
                  <span>Zero JIT stalling</span>
                  <span>Kernel 5.4+</span>
                </div>
              </div>
            </div>
          </div>

          {/* Anchor Ribbon */}
          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <a
              href="#pillar-tracing"
              className="px-4 py-2 rounded-lg bg-surface-container hover:bg-surface-container-high border border-outline-variant/25 text-on-surface-variant hover:text-on-surface text-xs font-medium transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <BarChart3 className="w-3.5 h-3.5 text-primary" />
              <span>Tracing &amp; Flamegraphs</span>
            </a>
            <a
              href="#pillar-edge"
              className="px-4 py-2 rounded-lg bg-surface-container hover:bg-surface-container-high border border-outline-variant/25 text-on-surface-variant hover:text-on-surface text-xs font-medium transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Globe className="w-3.5 h-3.5 text-secondary" />
              <span>Edge Multi-Cloud Fleet</span>
            </a>
            <a
              href="#pillar-ai"
              className="px-4 py-2 rounded-lg bg-surface-container hover:bg-surface-container-high border border-outline-variant/25 text-on-surface-variant hover:text-on-surface text-xs font-medium transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <BrainCircuit className="w-3.5 h-3.5 text-tertiary" />
              <span>AI Root Cause Engine</span>
            </a>
            <a
              href="#pillar-opentelemetry"
              className="px-4 py-2 rounded-lg bg-surface-container hover:bg-surface-container-high border border-outline-variant/25 text-on-surface-variant hover:text-on-surface text-xs font-medium transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Cable className="w-3.5 h-3.5 text-primary" />
              <span>OpenTelemetry Native</span>
            </a>
            <a
              href="#sdks"
              className="px-4 py-2 rounded-lg bg-surface-container hover:bg-surface-container-high border border-outline-variant/25 text-on-surface-variant hover:text-on-surface text-xs font-medium transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Terminal className="w-3.5 h-3.5 text-outline" />
              <span>Tooling &amp; SDKs</span>
            </a>
          </div>
        </div>
      </section>

      {/* PILLAR 1: Distributed Tracing */}
      <section className="w-full py-14 bg-surface" id="pillar-tracing">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-4">
            <p className="font-mono text-xs text-secondary">
              01. Sub-Microsecond Dissection
            </p>
            <h2 className="font-display text-3xl font-semibold text-on-surface [text-wrap:balance]">
              Deterministic Tracing Without Sampling Sacrifices
            </h2>
            <p className="text-sm text-on-surface-variant leading-relaxed">
              Standard APMs discard 99% of your traffic with head-based sampling, rendering rare P99 tail spikes invisible. Telemetry Hub records every execution path using low-level kernel probes without degrading application loops.
            </p>

            <div className="space-y-3 pt-2">
              <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/25">
                <div className="flex items-center gap-2.5 mb-1.5">
                  <Cpu className="w-4 h-4 text-secondary shrink-0" />
                  <h3 className="font-display text-base font-semibold text-on-surface">
                    Zero-overhead eBPF Tracing
                  </h3>
                </div>
                <p className="text-xs text-outline pl-6 leading-relaxed">
                  Kernel-level instrumentation intercepts user-space network calls and context switches without byte manipulation or process restarts.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/25">
                <div className="flex items-center gap-2.5 mb-1.5">
                  <Network className="w-4 h-4 text-primary shrink-0" />
                  <h3 className="font-display text-base font-semibold text-on-surface">
                    Automatic Span Correlation
                  </h3>
                </div>
                <p className="text-xs text-outline pl-6 leading-relaxed">
                  Seamlessly weaves gRPC, HTTP, Kafka topic offsets, and asynchronous worker queues into continuous deterministic DAGs.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/25">
                <div className="flex items-center gap-2.5 mb-1.5">
                  <FileText className="w-4 h-4 text-tertiary shrink-0" />
                  <h3 className="font-display text-base font-semibold text-on-surface">
                    Contextual Log Linking
                  </h3>
                </div>
                <p className="text-xs text-outline pl-6 leading-relaxed">
                  Stdout and structured stderr outputs are mapped automatically to the exact microsecond timestamp of the active call stack frame.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="p-6 rounded-xl bg-surface-container-low border border-outline-variant/30 shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 border-b border-outline-variant/20">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-display text-base font-semibold text-on-surface">
                    Trace: POST /checkout/order-dispatch
                  </span>
                  <span className="font-mono text-xs text-error">
                    P99 Spike (84.2ms)
                  </span>
                </div>
                <span className="font-mono text-xs text-outline">
                  TraceID: 7a89f92...c09b
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-lg bg-surface-container mb-5 font-mono text-xs">
                <div>
                  <span className="text-outline block text-[10px] uppercase">Duration</span>
                  <span className="text-on-surface font-semibold tabular-nums">84.21 ms</span>
                </div>
                <div>
                  <span className="text-outline block text-[10px] uppercase">Total Spans</span>
                  <span className="text-on-surface font-semibold tabular-nums">28 Spans</span>
                </div>
                <div>
                  <span className="text-outline block text-[10px] uppercase">Services</span>
                  <span className="text-on-surface font-semibold tabular-nums">4 Microservices</span>
                </div>
                <div>
                  <span className="text-outline block text-[10px] uppercase">Status</span>
                  <span className="text-error font-semibold">504 Gateway Timeout</span>
                </div>
              </div>

              <div className="space-y-2.5 font-mono text-xs">
                <div className="flex justify-between text-outline text-[10px] uppercase pb-1">
                  <span>Service / Execution Span</span>
                  <span>Offset &amp; Runtime</span>
                </div>

                {/* Span 1 */}
                <div className="p-3 rounded-lg bg-surface-container">
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-on-surface font-semibold">
                      api-gateway: proxy_http_dispatch <span className="text-outline font-normal">· Envoy 1.28</span>
                    </span>
                    <span className="text-secondary tabular-nums">84.21 ms (100%)</span>
                  </div>
                  <div className="w-full bg-surface-container-lowest h-2.5 rounded overflow-hidden">
                    <div className="h-full bg-secondary rounded" style={{ width: '100%' }} />
                  </div>
                </div>

                {/* Span 2 */}
                <div className="ml-4 p-3 rounded-lg bg-surface-container">
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-on-surface font-semibold">
                      auth-service: jwt_verify_session <span className="text-tertiary font-normal">· Cache Hit</span>
                    </span>
                    <span className="text-primary tabular-nums">1.42 ms (1.6%)</span>
                  </div>
                  <div className="w-full bg-surface-container-lowest h-2.5 rounded overflow-hidden flex">
                    <div className="h-full" style={{ width: '2%' }} />
                    <div className="h-full bg-primary rounded" style={{ width: '4%' }} />
                  </div>
                </div>

                {/* Span 3 */}
                <div className="ml-8 p-3 rounded-lg bg-surface-container">
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-on-surface font-semibold">
                      redis-session: HGET users:sessions:tokens <span className="text-outline font-normal">· Shard 04</span>
                    </span>
                    <span className="text-tertiary tabular-nums">0.38 ms (0.4%)</span>
                  </div>
                  <div className="w-full bg-surface-container-lowest h-2.5 rounded overflow-hidden flex">
                    <div className="h-full" style={{ width: '5%' }} />
                    <div className="h-full bg-tertiary rounded" style={{ width: '2.5%' }} />
                  </div>
                </div>

                {/* Span 4 */}
                <div className="ml-4 p-3 rounded-lg bg-surface-container-highest border border-error/30">
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-error font-semibold">
                      postgres-order-db: tx_lock_inventory · Stall Detected
                    </span>
                    <span className="text-error font-bold tabular-nums">81.19 ms (96.4%)</span>
                  </div>
                  <div className="w-full bg-surface-container-lowest h-2.5 rounded overflow-hidden flex">
                    <div className="h-full" style={{ width: '6%' }} />
                    <div className="h-full bg-error rounded" style={{ width: '94%' }} />
                  </div>
                  <div className="mt-2 text-[11px] text-on-surface-variant flex flex-wrap items-center justify-between gap-2">
                    <span className="text-error">
                      Error: pg_pool_wait_timeout &gt; 80000µs on node pg-leader-01
                    </span>
                    <span className="text-outline">wait_event: &quot;ClientReadLock&quot;</span>
                  </div>
                </div>
              </div>

              <div className="mt-5 p-3.5 rounded-lg bg-surface flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-mono text-on-surface">
                  <Terminal className="w-4 h-4 text-primary shrink-0" />
                  <span>Flamegraph compiled from 4,120 aggregated stack samples</span>
                </div>
                <button
                  type="button"
                  onClick={handleExportTrace}
                  className="px-3.5 py-1.5 rounded-md bg-primary-container text-on-primary-container font-mono text-xs font-semibold hover:bg-primary transition-colors cursor-pointer whitespace-nowrap"
                >
                  {exportedTrace ? 'Exported OTel JSON' : 'Export OpenTelemetry JSON'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PILLAR 2: Global Edge Ingestion */}
      <section className="w-full py-14 bg-surface-container-lowest" id="pillar-edge">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-3xl mb-8">
            <p className="font-mono text-xs text-tertiary mb-2">
              02. Geo-Distributed Runtimes
            </p>
            <h2 className="font-display text-3xl font-semibold text-on-surface [text-wrap:balance]">
              Global Edge Ingestion with Sovereign Zero-Leakage Filtering
            </h2>
            <p className="text-sm text-on-surface-variant pt-2 leading-relaxed">
              Deploy telemetry aggregators anywhere your workloads compute. Telemetry Hub aggregates metrics and logs locally before regional dispatch, eliminating multi-cloud egress tax and honoring jurisdictional compliance boundaries natively.
            </p>
          </div>

          <div className="relative w-full rounded-xl bg-surface-container-low border border-outline-variant/25 p-5 md:p-6 shadow-xl mb-8">
            <div className="relative w-full h-[380px] md:h-[460px] rounded-lg overflow-hidden bg-surface-container-lowest">
              <SafeImage
                src="/src/assets/images/edge_map_backdrop_1796046873452.jpg"
                alt="Global edge telemetry distribution map"
                className="w-full h-full object-cover opacity-80"
                fallbackLabel="Global Edge Network"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest/90 via-transparent to-surface-container-lowest/30 pointer-events-none" />

              {REGION_PINS.map((pin) => {
                const isSelected = pin.id === selectedRegionId;
                const dotColor =
                  pin.accent === 'secondary' ? 'bg-secondary' : 'bg-tertiary';
                return (
                  <button
                    key={pin.id}
                    type="button"
                    onClick={() => setSelectedRegionId(pin.id)}
                    style={{ top: pin.top, left: pin.left }}
                    aria-label={`Inspect ${pin.code}`}
                    className="absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer focus-visible:outline-none"
                  >
                    <span
                      className={`block w-4 h-4 rounded-full ${dotColor} transition-transform ${
                        isSelected ? 'scale-125 ring-4 ring-white/25' : 'hover:scale-110'
                      }`}
                    />
                    <div
                      className={`mt-2 w-48 p-2.5 rounded-lg bg-surface/95 border text-left backdrop-blur-md shadow-xl transition-all ${
                        isSelected
                          ? 'border-primary/60 opacity-100'
                          : 'border-outline-variant/30 opacity-85 group-hover:opacity-100'
                      }`}
                    >
                      <div className="flex justify-between items-center font-mono text-[10px] text-on-surface font-semibold mb-0.5">
                        <span>{pin.code}</span>
                        <span className={pin.accent === 'secondary' ? 'text-secondary' : 'text-tertiary'}>
                          {pin.status}
                        </span>
                      </div>
                      <div className="font-mono text-[11px] text-outline-variant tabular-nums">
                        Ping: {pin.ping} · Load: {pin.load}
                      </div>
                    </div>
                  </button>
                );
              })}

              {/* Bottom Floating Controller Bar */}
              <div className="absolute bottom-4 left-4 right-4 p-3.5 rounded-lg bg-surface/95 border border-outline-variant/30 backdrop-blur-lg flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Radio className="w-5 h-5 text-tertiary shrink-0" />
                  <div className="font-mono text-xs">
                    <div className="text-on-surface font-semibold">
                      Selected Region: {selectedRegion.code} · {selectedRegion.detail}
                    </div>
                    <div className="text-outline text-[11px]">
                      Active Fleet: 1,480 Edge Daemons · 0 Dropped Spans
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 font-mono text-[11px] text-on-surface-variant">
                  <span>AWS</span>
                  <span aria-hidden="true">·</span>
                  <span>GCP</span>
                  <span aria-hidden="true">·</span>
                  <span>Azure</span>
                  <span aria-hidden="true">·</span>
                  <span>Equinix</span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-xl bg-surface-container border border-outline-variant/25 space-y-2.5">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                <Cloud className="w-5 h-5" />
              </div>
              <h3 className="font-display text-lg font-semibold text-on-surface">
                Region-Isolated Aggregation
              </h3>
              <p className="text-sm text-on-surface-variant leading-relaxed">
                Data stays within its geographic cloud boundary until rolled into compressed statistical sketches, slashing cross-region egress spend by up to 88%.
              </p>
            </div>
            <div className="p-6 rounded-xl bg-surface-container border border-outline-variant/25 space-y-2.5">
              <div className="w-10 h-10 rounded-lg bg-tertiary/10 flex items-center justify-center text-tertiary">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="font-display text-lg font-semibold text-on-surface">
                Localized PII Scrubbing
              </h3>
              <p className="text-sm text-on-surface-variant leading-relaxed">
                Hardware-accelerated regex and semantic token scanners redact tokens, SSNs, and health records at wire speed prior to disk persistence.
              </p>
            </div>
            <div className="p-6 rounded-xl bg-surface-container border border-outline-variant/25 space-y-2.5">
              <div className="w-10 h-10 rounded-lg bg-secondary/10 flex items-center justify-center text-secondary">
                <Scale className="w-5 h-5" />
              </div>
              <h3 className="font-display text-lg font-semibold text-on-surface">
                Dynamic Backpressure Routing
              </h3>
              <p className="text-sm text-on-surface-variant leading-relaxed">
                If a primary telemetry pipeline faces partition degradation, daemons buffer locally and reroute traffic dynamically across secondary transit paths.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* PILLAR 3: AI Root Cause Analysis */}
      <section className="w-full py-14 bg-surface" id="pillar-ai">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 order-2 lg:order-1">
            <div className="rounded-xl bg-surface-container-lowest border border-outline-variant/30 shadow-2xl overflow-hidden">
              <div className="px-4 py-3 bg-surface-container flex items-center justify-between border-b border-outline-variant/20">
                <span className="font-mono text-xs text-outline">
                  ai_diagnostics_daemon --mode=causal-graph
                </span>
                <span
                  className={`font-mono text-[11px] font-semibold ${
                    remediated ? 'text-tertiary' : 'text-primary'
                  }`}
                >
                  {remediated ? 'REMEDIATED' : 'REASONING COMPLETE'}
                </span>
              </div>

              <div className="p-5 font-mono text-xs space-y-3">
                <div className="text-on-surface-variant">
                  [2026-11-30T13:22:01.092Z] <span className="text-secondary">INFO:</span> Ingested 184,912 telemetry signals from cluster &apos;prod-us-east-4&apos;...
                </div>
                <div className="text-on-surface-variant">
                  [2026-11-30T13:22:01.450Z] <span className="text-primary">ANOMALY:</span> Correlating cross-service latency degradation across 14 dependency tiers.
                </div>

                <div
                  className={`p-4 rounded-lg space-y-1.5 border ${
                    remediated
                      ? 'bg-tertiary/10 border-tertiary/30'
                      : 'bg-error-container/20 border-error/30'
                  }`}
                >
                  <div
                    className={`flex items-center gap-2 font-semibold ${
                      remediated ? 'text-tertiary' : 'text-error'
                    }`}
                  >
                    {remediated ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      <AlertOctagon className="w-4 h-4" />
                    )}
                    <span>
                      {remediated
                        ? 'INCIDENT RESOLVED · HELM ROLLBACK REV #42 APPLIED'
                        : 'ROOT CAUSE IDENTIFIED (Confidence: 99.4%)'}
                    </span>
                  </div>
                  <div className="text-on-surface text-sm font-semibold">
                    Connection pool exhaustion on Postgres Primary DB (ND-104)
                  </div>
                  <div className="text-on-surface-variant">
                    Trigger: Release commit <span className="text-primary font-semibold">#4f981ec</span> raised max idle connections from 20 to 1,200 without adjusting ulimit.
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3 rounded-lg bg-surface-container">
                    <div className="text-outline text-[10px] uppercase">Blast Radius</div>
                    <div className="text-on-surface font-semibold mt-0.5">
                      {remediated ? '0 Services Degraded' : '3 Services Affected'}
                    </div>
                    <div className="text-outline text-[11px]">
                      checkout, cart-worker, inventory-api
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-surface-container">
                    <div className="text-outline text-[10px] uppercase">
                      Recommended Remediation
                    </div>
                    <div className="text-tertiary font-semibold mt-0.5">
                      Rollback via Helm (rev #42)
                    </div>
                    <div className="text-outline text-[11px]">
                      or apply patch &apos;pg-pool-cap&apos;
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg bg-surface-container-high text-on-surface-variant">
                  <div className="flex items-center gap-2">
                    <ArrowLeftRight className="w-4 h-4 text-secondary shrink-0" />
                    <span>Synced to #incidents-prod (Slack) &amp; PagerDuty #PD-9102</span>
                  </div>
                  <span className="text-tertiary font-semibold">DISPATCHED</span>
                </div>
              </div>

              <div className="px-5 py-3.5 bg-surface-container flex flex-wrap items-center justify-between gap-3 border-t border-outline-variant/20">
                <span className="font-mono text-xs text-outline tabular-nums">
                  Diagnostic run in 358ms
                </span>
                <button
                  type="button"
                  onClick={handleRemediate}
                  disabled={remediated || remediating}
                  className={`px-4 py-2 rounded-md font-mono text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    remediated
                      ? 'bg-tertiary/20 text-tertiary cursor-default'
                      : 'bg-error-container text-on-error-container hover:bg-error hover:text-on-error'
                  }`}
                >
                  {remediating
                    ? 'Applying Helm Rollback...'
                    : remediated
                    ? 'Remediation Complete'
                    : 'Run Recommended Rollback'}
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-5 order-1 lg:order-2">
            <p className="font-mono text-xs text-primary">
              03. Causal Inference
            </p>
            <h2 className="font-display text-3xl font-semibold text-on-surface [text-wrap:balance]">
              Deterministic AI Root Cause Analysis
            </h2>
            <p className="text-sm text-on-surface-variant leading-relaxed">
              Eliminate 2 AM war rooms. Our causal inference graphs continuously reconcile runtime topology, trace delays, database locks, and deploy histories to pinpoint precisely which microservice, query, or commit triggered degradation.
            </p>
            <div className="space-y-4 pt-1">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <BellOff className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-display text-base font-semibold text-on-surface">
                    Noise-Reducing Deduplication
                  </h3>
                  <p className="text-xs text-outline mt-0.5 leading-relaxed">
                    Collapses 1,000 downstream cascade alerts into a single cohesive, contextual incident package.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-tertiary/10 text-tertiary flex items-center justify-center shrink-0">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-display text-base font-semibold text-on-surface">
                    Predictive Capacity Burnout
                  </h3>
                  <p className="text-xs text-outline mt-0.5 leading-relaxed">
                    Identifies memory leaks, socket saturation, and database disk IOPS exhaustion hours before service degradation hits SLA thresholds.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-secondary/10 text-secondary flex items-center justify-center shrink-0">
                  <ArrowLeftRight className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-display text-base font-semibold text-on-surface">
                    Bi-Directional Slack &amp; PagerDuty Sync
                  </h3>
                  <p className="text-xs text-outline mt-0.5 leading-relaxed">
                    Acknowledge, execute safe remediations, or silence non-critical issues directly from incident response channels.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PILLAR 4: OpenTelemetry Native */}
      <section className="w-full py-14 bg-surface-container-lowest" id="pillar-opentelemetry">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <p className="font-mono text-xs text-primary mb-2">
              04. Zero Vendor Lock-In
            </p>
            <h2 className="font-display text-3xl font-semibold text-on-surface [text-wrap:balance]">
              100% Native OpenTelemetry Compatibility
            </h2>
            <p className="text-sm text-on-surface-variant pt-2">
              Point your existing OpenTelemetry collector, Prometheus scrape endpoints, or Grafana data sources directly into Telemetry Hub with zero transformation loss.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-xl bg-surface-container border border-outline-variant/25">
              <p className="font-mono text-[11px] uppercase tracking-wider text-secondary mb-2">
                Ingestion Standard
              </p>
              <h3 className="font-display text-lg font-semibold text-on-surface mb-2">
                Drop-in OTLP Collector
              </h3>
              <p className="text-xs text-on-surface-variant mb-4 leading-relaxed">
                Directly receive telemetry via gRPC (<code className="font-mono text-primary">:4317</code>) or HTTP/Protobuf (<code className="font-mono text-primary">:4318</code>) with complete specification adherence.
              </p>
              <div className="p-3 rounded bg-surface-container-lowest font-mono text-[11px] text-outline break-all">
                export OTEL_EXPORTER_OTLP_ENDPOINT=&quot;https://otlp.telemetryhub.internal:4317&quot;
              </div>
            </div>

            <div className="p-6 rounded-xl bg-surface-container border border-outline-variant/25">
              <p className="font-mono text-[11px] uppercase tracking-wider text-tertiary mb-2">
                Storage Architecture
              </p>
              <h3 className="font-display text-lg font-semibold text-on-surface mb-2">
                Columnar Parquet &amp; ClickHouse
              </h3>
              <p className="text-xs text-on-surface-variant mb-4 leading-relaxed">
                All traces, logs, and metric vectors are persisted into open columnar files. Your data remains fully queryable and exportable at any time.
              </p>
              <div className="p-3 rounded bg-surface-container-lowest font-mono text-[11px] text-outline">
                S3 / GCS open lakehouse mirror with continuous Apache Iceberg compaction
              </div>
            </div>

            <div className="p-6 rounded-xl bg-surface-container border border-outline-variant/25">
              <p className="font-mono text-[11px] uppercase tracking-wider text-primary mb-2">
                Compatibility Protocol
              </p>
              <h3 className="font-display text-lg font-semibold text-on-surface mb-2">
                PromQL &amp; Grafana Compatible
              </h3>
              <p className="text-xs text-on-surface-variant mb-4 leading-relaxed">
                Use your favorite existing dashboards. Telemetry Hub functions as a drop-in Prometheus datasource, answering complex PromQL queries in microseconds.
              </p>
              <div className="p-3 rounded bg-surface-container-lowest font-mono text-[11px] text-outline break-all">
                curl -G &quot;http://localhost:9090/api/v1/query&quot; --data-urlencode &quot;query=rate(...)&quot;
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SDK INTEGRATION GRID */}
      <section className="w-full py-14 bg-surface" id="sdks">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
            <div>
              <p className="font-mono text-xs text-tertiary mb-1.5">
                Developer-First Integrations
              </p>
              <h2 className="font-display text-3xl font-semibold text-on-surface [text-wrap:balance]">
                Native SDK Tooling &amp; Infrastructure Charts
              </h2>
              <p className="text-sm text-on-surface-variant pt-1.5">
                Instantiate telemetry tracking in your core stack with three lines of code or a single Kubernetes manifest.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-surface-container-lowest border border-outline-variant/25">
              {(Object.keys(SDK_SNIPPETS) as SdkLang[]).map((lang) => {
                const active = selectedLang === lang;
                return (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setSelectedLang(lang)}
                    className={`px-3.5 py-1.5 rounded font-mono text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'bg-primary text-on-primary font-semibold'
                        : 'text-outline hover:text-on-surface'
                    }`}
                  >
                    {SDK_SNIPPETS[lang].label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl bg-surface-container-lowest border border-outline-variant/30 overflow-hidden shadow-2xl">
            <div className="px-5 py-3 bg-surface-container-low flex items-center justify-between font-mono text-xs border-b border-outline-variant/20">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-tertiary" />
                <span className="text-on-surface font-semibold">
                  {SDK_SNIPPETS[selectedLang].filename}
                </span>
                <span className="text-outline">· Verified OTel v1.24</span>
              </div>
              <button
                type="button"
                onClick={handleCopySdk}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-surface-container-high hover:bg-surface-variant text-on-surface transition-colors cursor-pointer"
              >
                {copiedSdk ? (
                  <Check className="w-3.5 h-3.5 text-tertiary" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>{copiedSdk ? 'Copied' : 'Copy Snippet'}</span>
              </button>
            </div>
            <div className="p-6 overflow-x-auto font-mono text-xs sm:text-sm text-on-surface-variant leading-relaxed">
              <pre>
                <code>{SDK_SNIPPETS[selectedLang].code}</code>
              </pre>
            </div>
          </div>
        </div>
      </section>

      {/* BOTTOM IMPACT CTA */}
      <section className="w-full py-14 bg-surface-container-lowest">
        <div className="max-w-5xl mx-auto px-6 text-center space-y-5">
          <p className="font-mono text-xs uppercase tracking-widest text-primary">
            Instant Activation · Sub-Second Setup
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-on-surface tracking-tight [text-wrap:balance]">
            Gain absolute visibility over your distributed system today.
          </h2>
          <p className="text-base text-on-surface-variant max-w-2xl mx-auto">
            Join over 1,400 engineering teams who eliminated production blindspots and reduced MTTR by 74% with Telemetry Hub.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('live-demo')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-surface-container hover:bg-surface-container-high border border-outline-variant/30 text-on-surface text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <PlayCircle className="w-4 h-4 text-secondary" />
              <span>Explore Live Sandbox</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenModal('trial')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-gradient-to-r from-inverse-primary via-primary-container to-primary text-on-primary text-sm font-semibold shadow-xl hover:shadow-[0_0_24px_rgba(208,188,255,0.55)] transition-all cursor-pointer whitespace-nowrap"
            >
              <span>Start 14-Day Free Trial</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
