import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  Zap,
  RefreshCw,
  KeyRound,
  Copy,
  Check,
  Terminal,
  Cpu,
  Network,
  Database,
  ChevronDown,
  MessageSquare,
  Headphones,
  Star,
  Activity,
} from 'lucide-react';
import { AppPage, ModalKind } from '../types';

interface DocumentationPageProps {
  onNavigate: (page: AppPage) => void;
  onOpenModal: (kind: ModalKind) => void;
}

type InstallTab = 'k8s' | 'go' | 'node' | 'python' | 'docker';

const INITIAL_LOGS = [
  {
    time: '00:00:01',
    tag: '[CLIENT]',
    text: 'Initiating handshake over HTTP/2 gRPC with TLS v1.3...',
    color: 'text-on-surface-variant',
  },
  {
    time: '00:00:02',
    tag: '[AUTH_OK]',
    text: 'Secret token validated. Tenant ID: org_tier_0918. Quota: 50,000 evt/s',
    color: 'text-tertiary',
  },
  {
    time: '00:00:02',
    tag: '[CONNECTED]',
    text: 'Connected to edge gateway node th-gateway-us-east-1c (IP: 10.244.12.89)',
    color: 'text-secondary',
  },
  {
    time: '00:00:03',
    tag: '[SPAN_ACK]',
    text: 'Batch #10982 (42 spans) received. Latency: 1.14ms. Storage: Iceberg written',
    color: 'text-tertiary',
  },
  {
    time: '00:00:04',
    tag: '[METRIC]',
    text: 'eBPF probe captured 2,100 socket TCP state changes (syscalls zero-overhead)',
    color: 'text-on-surface',
  },
  {
    time: '00:00:05',
    tag: '[SPAN_ACK]',
    text: 'Batch #10983 (88 spans) received. Latency: 0.98ms. ClickHouse commit OK',
    color: 'text-tertiary',
  },
];

export const DocumentationPage: React.FC<DocumentationPageProps> = ({
  onNavigate,
  onOpenModal,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [apiKey, setApiKey] = useState('th_live_98a72be0c92bf55041a9bc38e920d3f2026');
  const [copiedKey, setCopiedKey] = useState(false);
  const [activeTab, setActiveTab] = useState<InstallTab>('k8s');
  const [copiedSnippet, setCopiedSnippet] = useState(false);
  const [streamLogs, setStreamLogs] = useState(INITIAL_LOGS);
  const [restartingProbe, setRestartingProbe] = useState(false);
  const [testTraceResult, setTestTraceResult] = useState<{
    status: string;
    latency: string;
  } | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleCopyKey = () => {
    navigator.clipboard.writeText(apiKey);
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2000);
  };

  const handleRotateKey = () => {
    const hex =
      Math.random().toString(16).slice(2, 10) +
      Math.random().toString(16).slice(2, 10) +
      Math.random().toString(16).slice(2, 10);
    setApiKey(`th_live_${hex}`);
  };

  const codeByTab: Record<
    InstallTab,
    { label: string; filename: string; code: string }
  > = {
    k8s: {
      label: 'Kubernetes (Helm)',
      filename: 'values.yaml & helm install telemetryhub/agent',
      code: `# 1. Add Telemetry Hub Helm repository
helm repo add telemetryhub https://charts.telemetryhub.internal
helm repo update

# 2. Deploy daemonset with eBPF and OTLP forwarder
helm install telemetry-agent telemetryhub/cluster-agent \\
  --namespace telemetry-system --create-namespace \\
  --set global.clusterName="production-us-east-1" \\
  --set global.apiKey="${apiKey}" \\
  --set otlp.endpoint="otlp.telemetryhub.internal:4317" \\
  --set otlp.protocol="grpc" \\
  --set ebpf.enabled=true \\
  --set ebpf.captureHttpPayloads=true \\
  --set metrics.scrapeKubelet=true`,
    },
    go: {
      label: 'Go / OTel',
      filename: 'telemetry/init.go (OpenTelemetry SDK Setup)',
      code: `package main

import (
    "context"
    "go.opentelemetry.io/otel"
    "go.opentelemetry.io/otel/exporters/otlp/otlptrace/otlptracegrpc"
    "go.opentelemetry.io/otel/sdk/trace"
    "google.golang.org/grpc/credentials/insecure"
)

func InitTelemetry(ctx context.Context) (*trace.TracerProvider, error) {
    exporter, err := otlptracegrpc.New(ctx,
        otlptracegrpc.WithEndpoint("otlp.telemetryhub.internal:4317"),
        otlptracegrpc.WithTLSCredentials(insecure.NewCredentials()),
        otlptracegrpc.WithHeaders(map[string]string{
            "x-th-key": "${apiKey}",
        }),
    )
    if err != nil {
        return nil, err
    }
    tp := trace.NewTracerProvider(trace.WithBatcher(exporter))
    otel.SetTracerProvider(tp)
    return tp, nil
}`,
    },
    node: {
      label: 'Node.js',
      filename: 'instrumentation.ts',
      code: `import { NodeSDK } from '@opentelemetry/sdk-node';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-grpc';
import { Metadata } from '@grpc/grpc-js';

const metadata = new Metadata();
metadata.set('x-th-key', '${apiKey}');

const sdk = new NodeSDK({
  traceExporter: new OTLPTraceExporter({
    url: 'otlp.telemetryhub.internal:4317',
    metadata,
  }),
  serviceName: 'payment-gateway-service',
});

sdk.start();`,
    },
    python: {
      label: 'Python FastAPI',
      filename: 'main.py (FastAPI Instrumentation)',
      code: `from fastapi import FastAPI
from opentelemetry import trace
from opentelemetry.exporter.otlp.proto.grpc.trace_exporter import OTLPSpanExporter
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import BatchSpanProcessor
from opentelemetry.instrumentation.fastapi import FastAPIInstrumentor

provider = TracerProvider()
processor = BatchSpanProcessor(OTLPSpanExporter(
    endpoint="otlp.telemetryhub.internal:4317",
    headers=(("x-th-key", "${apiKey}"),)
))
provider.add_span_processor(processor)
trace.set_tracer_provider(provider)

app = FastAPI()
FastAPIInstrumentor.instrument_app(app)`,
    },
    docker: {
      label: 'Docker Compose',
      filename: 'docker-compose.telemetry.yml',
      code: `services:
  telemetry-forwarder:
    image: public.ecr.aws/telemetryhub/forwarder:v2.4
    environment:
      - TH_ENDPOINT=otlp.telemetryhub.internal:4317
      - TH_API_KEY=${apiKey}
      - INGEST_BATCH_MAX_SIZE=8192
    ports:
      - "4317:4317"   # OTLP gRPC
      - "4318:4318"   # OTLP HTTP
    restart: unless-stopped`,
    },
  };

  const handleCopySnippet = () => {
    navigator.clipboard.writeText(codeByTab[activeTab].code);
    setCopiedSnippet(true);
    setTimeout(() => setCopiedSnippet(false), 2000);
  };

  const handleRestartProbe = () => {
    if (restartingProbe) return;
    setRestartingProbe(true);
    setStreamLogs([]);
    const sequence = [
      {
        time: '00:00:01',
        tag: '[CLIENT]',
        text: 'Re-initiating handshake over HTTP/2 gRPC with TLS v1.3...',
        color: 'text-on-surface-variant',
      },
      {
        time: '00:00:02',
        tag: '[AUTH_OK]',
        text: `Token ${apiKey.slice(0, 16)}... validated. Cluster tenant active.`,
        color: 'text-tertiary',
      },
      {
        time: '00:00:02',
        tag: '[CONNECTED]',
        text: 'Edge multiplexer connection verified (us-east-1c).',
        color: 'text-secondary',
      },
      {
        time: '00:00:03',
        tag: '[SPAN_ACK]',
        text: 'Batch #12001 (64 spans) ingested in 0.88ms.',
        color: 'text-tertiary',
      },
    ];
    sequence.forEach((item, idx) => {
      setTimeout(() => {
        setStreamLogs((prev) => [...prev, item]);
        if (idx === sequence.length - 1) setRestartingProbe(false);
      }, idx * 350);
    });
  };

  const handleSendTestTrace = () => {
    const ms = (0.9 + Math.random() * 0.6).toFixed(2);
    setTestTraceResult({
      status: '{"status":"ACCEPTED","partialSuccess":false,"received":1}',
      latency: `${ms}ms`,
    });
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const matchesSearch = (keywords: string) => {
    if (!searchQuery.trim()) return true;
    return keywords.toLowerCase().includes(searchQuery.toLowerCase().trim());
  };

  return (
    <div className="flex flex-col w-full">
      {/* Top Ambient & Search Header */}
      <section className="relative w-full overflow-hidden bg-surface-container-lowest pb-10">
        <div className="absolute -top-32 left-1/4 w-[600px] h-[350px] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute -top-24 right-1/4 w-[500px] h-[300px] bg-secondary/10 rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-6 pt-10 relative z-10">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4 font-mono text-xs">
            <div className="flex items-center gap-2 text-on-surface-variant">
              <span className="text-primary">Docs &amp; Integration Guide</span>
              <span className="text-outline-variant">/</span>
              <span>Quickstart</span>
              <span className="text-outline-variant">/</span>
              <span className="text-secondary">Telemetry Ingestion Engine</span>
            </div>
            <div className="text-tertiary">
              Protocol: OTLP 1.3 / gRPC Active
            </div>
          </div>

          <div className="max-w-4xl mb-8">
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-on-surface tracking-tight mb-3 [text-wrap:balance]">
              Quickstart &amp; Developer Documentation
            </h1>
            <p className="text-base sm:text-lg text-on-surface-variant leading-relaxed">
              Stream distributed traces, ultra-high-cardinality metrics, and zero-overhead eBPF kernel events to your Telemetry Hub cloud cluster in under 3 minutes. Built natively on OpenTelemetry and ClickHouse-backed analytics.
            </p>
          </div>

          {/* Global Docs Search */}
          <div className="w-full max-w-3xl bg-surface-container-low border border-outline-variant/30 rounded-xl p-3.5 shadow-2xl">
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-outline absolute left-3.5 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter documentation, SDKs, gRPC ports, error codes..."
                aria-label="Filter documentation"
                className="w-full bg-surface-container-lowest border border-outline-variant/25 text-on-surface placeholder:text-outline text-sm pl-10 pr-16 py-2.5 rounded-lg focus:outline-none focus:border-primary"
              />
              <span className="absolute right-3 font-mono text-[11px] text-outline bg-surface-container px-2 py-0.5 rounded">
                ⌘K
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2 mt-3">
              <span className="font-mono text-[11px] text-outline uppercase">
                Fast Jumps:
              </span>
              <button
                type="button"
                onClick={() => scrollToSection('step2-install')}
                className="px-2.5 py-1 rounded bg-surface hover:bg-surface-container font-mono text-xs text-secondary transition-colors cursor-pointer"
              >
                OTel Collector Daemon
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('k8s');
                  scrollToSection('step2-install');
                }}
                className="px-2.5 py-1 rounded bg-surface hover:bg-surface-container font-mono text-xs text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
              >
                Helm Chart Values
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('architecture')}
                className="px-2.5 py-1 rounded bg-surface hover:bg-surface-container font-mono text-xs text-tertiary transition-colors cursor-pointer"
              >
                eBPF Architecture
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('api-ref')}
                className="px-2.5 py-1 rounded bg-surface hover:bg-surface-container font-mono text-xs text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
              >
                OTLP REST Spec
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3-Column Workstation Grid */}
      <div className="w-full max-w-7xl mx-auto px-6 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
          {/* LEFT SIDEBAR */}
          <aside className="hidden lg:block lg:col-span-3">
            <div className="sticky top-24 bg-surface-container-low border border-outline-variant/25 rounded-xl p-4 space-y-5">
              <div className="bg-surface-container-lowest p-3 rounded-lg flex items-center justify-between font-mono text-xs">
                <span className="text-on-surface">Cluster US-East</span>
                <span className="text-secondary tabular-nums">0.9ms RTT</span>
              </div>

              <div>
                <div className="font-mono text-[11px] text-outline uppercase tracking-wider mb-2">
                  Getting Started
                </div>
                <ul className="space-y-1 text-xs">
                  <li>
                    <button
                      type="button"
                      onClick={() => scrollToSection('step1-auth')}
                      className="w-full text-left flex items-center gap-2 px-2.5 py-2 rounded-lg bg-surface-container text-primary font-medium cursor-pointer"
                    >
                      <Zap className="w-3.5 h-3.5" />
                      <span>Quickstart Setup</span>
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => scrollToSection('architecture')}
                      className="w-full text-left flex items-center gap-2 px-2.5 py-2 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
                    >
                      <Network className="w-3.5 h-3.5 text-outline" />
                      <span>Ingestion Topology</span>
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => scrollToSection('step3-verify')}
                      className="w-full text-left flex items-center gap-2 px-2.5 py-2 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
                    >
                      <Activity className="w-3.5 h-3.5 text-outline" />
                      <span>Stream Verification</span>
                    </button>
                  </li>
                </ul>
              </div>

              <div>
                <div className="font-mono text-[11px] text-outline uppercase tracking-wider mb-2">
                  SDKs &amp; Instrumentation
                </div>
                <ul className="space-y-1 text-xs">
                  {(
                    [
                      { tab: 'k8s', label: 'Kubernetes Helm', ver: 'v2.4' },
                      { tab: 'go', label: 'Go / Golang OTel', ver: 'v1.28' },
                      { tab: 'node', label: 'Node.js & TypeScript', ver: 'v2.1' },
                      { tab: 'python', label: 'Python & FastAPI', ver: 'v3.4' },
                      { tab: 'docker', label: 'Docker Compose', ver: 'v2.4' },
                    ] as { tab: InstallTab; label: string; ver: string }[]
                  ).map((item) => (
                    <li key={item.tab}>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab(item.tab);
                          scrollToSection('step2-install');
                        }}
                        className={`w-full text-left flex items-center justify-between px-2.5 py-2 rounded-lg transition-colors cursor-pointer ${
                          activeTab === item.tab
                            ? 'bg-surface-container text-primary font-medium'
                            : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
                        }`}
                      >
                        <span>{item.label}</span>
                        <span className="font-mono text-[11px] text-outline">
                          {item.ver}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <div className="font-mono text-[11px] text-outline uppercase tracking-wider mb-2">
                  Ingestion Protocols
                </div>
                <ul className="space-y-1 text-xs font-mono">
                  <li className="flex items-center justify-between px-2.5 py-1.5 text-on-surface-variant">
                    <span>OTLP gRPC v1</span>
                    <span className="text-secondary">4317</span>
                  </li>
                  <li className="flex items-center justify-between px-2.5 py-1.5 text-on-surface-variant">
                    <span>OTLP HTTP/JSON</span>
                    <span className="text-outline">4318</span>
                  </li>
                  <li className="flex items-center justify-between px-2.5 py-1.5 text-on-surface-variant">
                    <span>PromQL Engine</span>
                    <span className="text-tertiary">9090</span>
                  </li>
                </ul>
              </div>
            </div>
          </aside>

          {/* CENTER CONTENT */}
          <div className="col-span-1 lg:col-span-6 space-y-8">
            {/* STEP 1 */}
            {matchesSearch('provision ingestion key token auth bearer curl health') && (
              <section
                id="step1-auth"
                className="bg-surface-container-low border border-outline-variant/25 rounded-xl p-6 shadow-xl"
              >
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div>
                    <div className="flex items-center gap-2.5 mb-1.5">
                      <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary font-mono text-xs font-bold text-on-primary">
                        1
                      </span>
                      <h2 className="font-display text-xl font-semibold text-on-surface">
                        Provision Ingestion Key
                      </h2>
                    </div>
                    <p className="text-sm text-on-surface-variant">
                      Every payload shipped to the Telemetry Hub endpoint requires a signed authorization token scoped to your target organization and environment.
                    </p>
                  </div>
                  <span className="font-mono text-[11px] text-secondary shrink-0">
                    prod-north
                  </span>
                </div>

                <div className="bg-surface-container-lowest border border-outline-variant/25 p-4 rounded-lg space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] text-outline uppercase tracking-wider">
                      Telemetry Secret Token
                    </span>
                    <button
                      type="button"
                      onClick={handleRotateKey}
                      className="text-primary hover:text-primary-fixed transition-colors font-mono text-xs flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Rotate Nonce</span>
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-3 bg-surface-container px-3 py-2.5 rounded font-mono text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <KeyRound className="w-4 h-4 text-tertiary shrink-0" />
                      <span className="truncate text-secondary">{apiKey}</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyKey}
                      className={`shrink-0 px-2.5 py-1 rounded flex items-center gap-1 font-mono text-[11px] transition-colors cursor-pointer ${
                        copiedKey
                          ? 'bg-tertiary text-on-tertiary font-semibold'
                          : 'bg-surface-container-high text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      {copiedKey ? (
                        <Check className="w-3 h-3" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                      <span>{copiedKey ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-outline font-mono text-[11px]">
                    <span>
                      Header:{' '}
                      <code className="text-on-surface-variant">
                        Authorization: Bearer &lt;TOKEN&gt;
                      </code>
                    </span>
                    <span>Expires: in 89 days</span>
                  </div>
                </div>

                <div className="mt-4">
                  <span className="font-mono text-[11px] text-outline uppercase tracking-wider block mb-1.5">
                    Live Endpoint Connectivity Probe
                  </span>
                  <div className="bg-surface-container-lowest border border-outline-variant/20 p-3.5 rounded-lg font-mono text-xs text-on-surface-variant overflow-x-auto">
                    <code>
                      curl -X POST https://otlp.telemetryhub.internal/v1/health \<br />
                      &nbsp;&nbsp;-H &quot;Authorization: Bearer{' '}
                      <span className="text-secondary">
                        {apiKey.slice(0, 22)}...
                      </span>
                      &quot;
                    </code>
                  </div>
                </div>
              </section>
            )}

            {/* STEP 2 */}
            {matchesSearch('deploy collector sdk kubernetes helm go node python docker') && (
              <section
                id="step2-install"
                className="bg-surface-container-low border border-outline-variant/25 rounded-xl p-6 shadow-xl"
              >
                <div className="mb-4">
                  <div className="flex items-center gap-2.5 mb-1.5">
                    <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary font-mono text-xs font-bold text-on-primary">
                      2
                    </span>
                    <h2 className="font-display text-xl font-semibold text-on-surface">
                      Deploy Collector or SDK
                    </h2>
                  </div>
                  <p className="text-sm text-on-surface-variant">
                    Telemetry Hub provides direct compatibility with OpenTelemetry collectors, native language runtimes, and eBPF daemonsets.
                  </p>
                </div>

                <div className="flex items-center gap-1 bg-surface-container-lowest p-1 rounded-lg border border-outline-variant/25 mb-4 overflow-x-auto">
                  {(Object.keys(codeByTab) as InstallTab[]).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setActiveTab(tab)}
                      className={`px-3 py-1.5 rounded font-mono text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        activeTab === tab
                          ? 'bg-primary text-on-primary font-semibold'
                          : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
                      }`}
                    >
                      {codeByTab[tab].label}
                    </button>
                  ))}
                </div>

                <div className="bg-surface-container-lowest border border-outline-variant/25 rounded-lg p-4 font-mono text-xs">
                  <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-outline-variant/20">
                    <span className="text-on-surface-variant truncate">
                      {codeByTab[activeTab].filename}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopySnippet}
                      className="text-primary hover:text-primary-fixed transition-colors flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      {copiedSnippet ? (
                        <Check className="w-3.5 h-3.5 text-tertiary" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedSnippet ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                  <pre className="text-on-surface overflow-x-auto leading-relaxed">
                    <code>{codeByTab[activeTab].code}</code>
                  </pre>
                </div>
              </section>
            )}

            {/* STEP 3 */}
            {matchesSearch('verify telemetry stream monitor grpc probe ebpf') && (
              <section
                id="step3-verify"
                className="bg-surface-container-low border border-outline-variant/25 rounded-xl p-6 shadow-xl"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                  <div>
                    <div className="flex items-center gap-2.5 mb-1.5">
                      <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary font-mono text-xs font-bold text-on-primary">
                        3
                      </span>
                      <h2 className="font-display text-xl font-semibold text-on-surface">
                        Verify Telemetry Stream
                      </h2>
                    </div>
                    <p className="text-sm text-on-surface-variant">
                      Confirm your collector establishes an authenticated gRPC session and transmits traces to the ingest ring.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleRestartProbe}
                    disabled={restartingProbe}
                    className="px-3 py-1.5 bg-surface-container hover:bg-surface-container-high border border-outline-variant/25 text-on-surface font-mono text-xs rounded flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${restartingProbe ? 'animate-spin' : ''}`}
                    />
                    <span>Restart Probe</span>
                  </button>
                </div>

                <div className="bg-surface-container-lowest border border-outline-variant/25 rounded-lg p-4 space-y-3 font-mono text-xs">
                  <div className="flex items-center justify-between pb-2 border-b border-outline-variant/20 text-outline">
                    <span className="text-on-surface-variant">
                      Stream Monitor: otlp://production-us-east-1
                    </span>
                    <span className="text-tertiary font-semibold">
                      {restartingProbe ? 'CONNECTING' : 'LISTENING'}
                    </span>
                  </div>

                  <div className="space-y-1.5 h-44 overflow-y-auto pr-1">
                    {streamLogs.map((log, idx) => (
                      <div key={idx} className="text-outline leading-relaxed">
                        [{log.time}]{' '}
                        <span className={log.color}>{log.tag}</span> {log.text}
                      </div>
                    ))}
                  </div>

                  <div className="pt-2 grid grid-cols-3 gap-2.5 text-center tabular-nums">
                    <div className="bg-surface-container p-2.5 rounded">
                      <span className="block text-[10px] text-outline uppercase">
                        Ingest Latency
                      </span>
                      <span className="text-sm font-semibold text-tertiary">
                        0.82 ms
                      </span>
                    </div>
                    <div className="bg-surface-container p-2.5 rounded">
                      <span className="block text-[10px] text-outline uppercase">
                        Packet Loss
                      </span>
                      <span className="text-sm font-semibold text-secondary">
                        0.000%
                      </span>
                    </div>
                    <div className="bg-surface-container p-2.5 rounded">
                      <span className="block text-[10px] text-outline uppercase">
                        Sampling Rate
                      </span>
                      <span className="text-sm font-semibold text-primary">
                        100% Adaptive
                      </span>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* ARCHITECTURE */}
            {matchesSearch('architecture zero copy ebpf otlp clickhouse s3') && (
              <section
                id="architecture"
                className="bg-surface-container-low border border-outline-variant/25 rounded-xl p-6 shadow-xl"
              >
                <p className="font-mono text-xs text-primary uppercase tracking-wider mb-1">
                  Zero-Copy Architecture
                </p>
                <h2 className="font-display text-2xl font-semibold text-on-surface mb-2">
                  eBPF to ClickHouse Analytics Fabric
                </h2>
                <p className="text-sm text-on-surface-variant mb-5">
                  Telemetry Hub bypasses traditional userland hooks via Linux kernel eBPF probes. Data streams through our high-speed ingestion pipeline without GC pauses.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                  <div className="bg-surface-container p-4 rounded-lg flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="font-mono text-[10px] text-secondary uppercase">
                          Source Runtime
                        </span>
                        <Cpu className="w-4 h-4 text-secondary" />
                      </div>
                      <h3 className="font-display text-base font-semibold text-on-surface mb-1">
                        eBPF Probe
                      </h3>
                      <p className="text-xs text-on-surface-variant">
                        Attaches to kprobes and tracepoints in Linux kernel space with zero bytecode edits.
                      </p>
                    </div>
                    <div className="bg-surface-container-lowest p-2 rounded font-mono text-[11px] text-outline tabular-nums">
                      Overhead: &lt; 0.4% CPU
                    </div>
                  </div>

                  <div className="bg-surface-container p-4 rounded-lg flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="font-mono text-[10px] text-primary uppercase">
                          Ingestion Pipeline
                        </span>
                        <Network className="w-4 h-4 text-primary" />
                      </div>
                      <h3 className="font-display text-base font-semibold text-on-surface mb-1">
                        OTLP Router
                      </h3>
                      <p className="text-xs text-on-surface-variant">
                        Native gRPC multiplexer performing schema validation, PII redaction, and sampling.
                      </p>
                    </div>
                    <div className="bg-surface-container-lowest p-2 rounded font-mono text-[11px] text-outline tabular-nums">
                      Throughput: 1.2M spans/s
                    </div>
                  </div>

                  <div className="bg-surface-container p-4 rounded-lg flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="font-mono text-[10px] text-tertiary uppercase">
                          Storage Fabric
                        </span>
                        <Database className="w-4 h-4 text-tertiary" />
                      </div>
                      <h3 className="font-display text-base font-semibold text-on-surface mb-1">
                        ClickHouse &amp; S3
                      </h3>
                      <p className="text-xs text-on-surface-variant">
                        High-cardinality columnar database backed by Apache Iceberg data lakes.
                      </p>
                    </div>
                    <div className="bg-surface-container-lowest p-2 rounded font-mono text-[11px] text-outline tabular-nums">
                      Query Latency: 12ms p95
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* API REFERENCE PREVIEW */}
            {matchesSearch('api rest json payload traces post endpoint') && (
              <section
                id="api-ref"
                className="bg-surface-container-low border border-outline-variant/25 rounded-xl p-6 shadow-xl"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <div>
                    <p className="font-mono text-xs text-outline uppercase tracking-wider mb-1">
                      API Reference Preview
                    </p>
                    <h2 className="font-display text-xl font-semibold text-on-surface">
                      Ingest Raw Trace Payload
                    </h2>
                  </div>
                  <div className="flex items-center gap-2 font-mono text-xs">
                    <span className="text-tertiary font-semibold">POST</span>
                    <span className="text-on-surface">/v1/traces</span>
                  </div>
                </div>

                <div className="bg-surface-container-lowest border border-outline-variant/25 rounded-lg p-4 mb-3">
                  <div className="flex items-center justify-between mb-2 font-mono text-[10px] text-outline">
                    <span>SAMPLE JSON PAYLOAD (OTLP/JSON)</span>
                    <span>APPLICATION/JSON</span>
                  </div>
                  <pre className="font-mono text-xs text-on-surface-variant overflow-x-auto leading-relaxed">
{`{
  "resourceSpans": [{
    "resource": {
      "attributes": [
        { "key": "service.name", "value": { "stringValue": "auth-service" } },
        { "key": "deployment.environment", "value": { "stringValue": "production" } }
      ]
    },
    "scopeSpans": [{
      "spans": [{
        "traceId": "5b8aa5a2d2c872e8321cf37308d69df2",
        "spanId": "051581bf3cb55c13",
        "name": "POST /api/v2/oauth/token",
        "kind": 2,
        "status": { "code": 1 }
      }]
    }]
  }]
}`}
                  </pre>
                </div>

                <div className="bg-surface-container rounded-lg p-3 flex flex-wrap items-center justify-between gap-3 font-mono text-xs">
                  <div className="flex items-center gap-2.5">
                    <span className="text-tertiary font-semibold">200 OK</span>
                    <span className="text-on-surface-variant truncate">
                      {testTraceResult
                        ? testTraceResult.status
                        : '{"status":"ACCEPTED","partialSuccess":false,"received":1}'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleSendTestTrace}
                    className="px-3 py-1 rounded bg-primary/20 hover:bg-primary/30 text-primary font-semibold transition-colors cursor-pointer shrink-0"
                  >
                    {testTraceResult
                      ? `Ack in ${testTraceResult.latency}`
                      : 'Send Test Trace'}
                  </button>
                </div>
              </section>
            )}

            {/* EDGE CASE DIAGNOSTICS */}
            {matchesSearch('troubleshooting grpc 14 unavailable firewall tail sampling ebpf kernel') && (
              <section className="bg-surface-container-low border border-outline-variant/25 rounded-xl p-6 shadow-xl">
                <h2 className="font-display text-xl font-semibold text-on-surface mb-4">
                  Edge Case Diagnostics
                </h2>
                <div className="space-y-2.5">
                  <details className="group bg-surface-container-lowest border border-outline-variant/20 p-3.5 rounded-lg">
                    <summary className="flex items-center justify-between text-sm text-on-surface font-medium cursor-pointer list-none">
                      <span>gRPC Status Code: 14 UNAVAILABLE on custom firewall</span>
                      <ChevronDown className="w-4 h-4 text-outline group-open:rotate-180 transition-transform" />
                    </summary>
                    <p className="pt-2.5 text-xs text-on-surface-variant leading-relaxed">
                      Ensure outbound egress rules permit port 4317 TCP over gRPC. If strictly HTTP proxies are enforced, switch endpoint to port 4318 (OTLP/HTTP) and configure HTTP header compression to gzip.
                    </p>
                  </details>
                  <details className="group bg-surface-container-lowest border border-outline-variant/20 p-3.5 rounded-lg">
                    <summary className="flex items-center justify-between text-sm text-on-surface font-medium cursor-pointer list-none">
                      <span>Tail-Sampling Memory Pressure in high RPS environments</span>
                      <ChevronDown className="w-4 h-4 text-outline group-open:rotate-180 transition-transform" />
                    </summary>
                    <p className="pt-2.5 text-xs text-on-surface-variant leading-relaxed">
                      Adjust the collector daemonset buffer size in values.yaml: set{' '}
                      <code className="font-mono text-secondary">
                        otlp.buffer.maxQueueSize=16384
                      </code>{' '}
                      and configure adaptive sampling based on error codes (5xx retain 100%, 2xx sample 5%).
                    </p>
                  </details>
                  <details className="group bg-surface-container-lowest border border-outline-variant/20 p-3.5 rounded-lg">
                    <summary className="flex items-center justify-between text-sm text-on-surface font-medium cursor-pointer list-none">
                      <span>eBPF Kernel Version Requirements</span>
                      <ChevronDown className="w-4 h-4 text-outline group-open:rotate-180 transition-transform" />
                    </summary>
                    <p className="pt-2.5 text-xs text-on-surface-variant leading-relaxed">
                      Requires Linux kernel 5.4 or newer with BTF (BPF Type Format) enabled. On legacy enterprise distros (RHEL 7), the agent automatically falls back to userspace ptrace wrappers.
                    </p>
                  </details>
                </div>
              </section>
            )}
          </div>

          {/* RIGHT SIDEBAR */}
          <aside className="hidden lg:block lg:col-span-3">
            <div className="sticky top-24 space-y-4">
              <div className="bg-surface-container-low border border-outline-variant/25 rounded-xl p-4">
                <span className="font-mono text-[11px] text-outline uppercase tracking-wider block mb-3">
                  On This Page
                </span>
                <ul className="space-y-2 text-xs">
                  <li>
                    <button
                      type="button"
                      onClick={() => scrollToSection('step1-auth')}
                      className="text-on-surface hover:text-primary transition-colors cursor-pointer"
                    >
                      1. Provision Ingestion Key
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => scrollToSection('step2-install')}
                      className="text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                    >
                      2. Deploy Collector / SDK
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => scrollToSection('step3-verify')}
                      className="text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                    >
                      3. Verify Live Ingestion
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => scrollToSection('architecture')}
                      className="text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                    >
                      4. Zero-Copy Architecture
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => scrollToSection('api-ref')}
                      className="text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                    >
                      5. Ingestion REST Preview
                    </button>
                  </li>
                </ul>
              </div>

              <div className="bg-surface-container-low border border-outline-variant/25 rounded-xl p-4 space-y-2.5">
                <span className="font-mono text-[11px] text-outline uppercase tracking-wider block">
                  Edge Ingest Gateways
                </span>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-on-surface-variant">us-east-1 (Virginia)</span>
                  <span className="font-mono text-tertiary tabular-nums">99.999%</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-on-surface-variant">eu-west-1 (Frankfurt)</span>
                  <span className="font-mono text-tertiary tabular-nums">100.0%</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-on-surface-variant">ap-northeast-1 (Tokyo)</span>
                  <span className="font-mono text-tertiary tabular-nums">99.998%</span>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('live-demo')}
                  className="pt-1 font-mono text-xs text-secondary hover:underline cursor-pointer"
                >
                  Open Live Telemetry Cluster →
                </button>
              </div>

              <div className="bg-surface-container-low border border-outline-variant/25 rounded-xl p-4 space-y-3">
                <h3 className="font-display text-base font-semibold text-on-surface">
                  Need Help Deploying?
                </h3>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  Request an onboarding session or jump into the live sandbox to validate PromQL queries.
                </p>
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => onOpenModal('trial')}
                    className="w-full px-3 py-2 rounded bg-surface-container hover:bg-surface-container-high text-on-surface text-xs flex items-center justify-between transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <MessageSquare className="w-3.5 h-3.5 text-primary" />
                      <span>Provision Sandbox Key</span>
                    </span>
                    <Terminal className="w-3.5 h-3.5 text-outline" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenModal('enterprise')}
                    className="w-full px-3 py-2 rounded bg-surface-container hover:bg-surface-container-high text-on-surface text-xs flex items-center justify-between transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <Headphones className="w-3.5 h-3.5 text-secondary" />
                      <span>Priority SRE Desk</span>
                    </span>
                    <Terminal className="w-3.5 h-3.5 text-outline" />
                  </button>
                </div>
              </div>

              <div className="bg-surface-container-lowest border border-outline-variant/25 p-3 rounded-lg flex items-center justify-between font-mono text-xs">
                <span className="flex items-center gap-2 text-on-surface">
                  <Star className="w-3.5 h-3.5 text-outline" />
                  telemetryhub/core
                </span>
                <span className="text-primary tabular-nums">14.8k ★</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};
