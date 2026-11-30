import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  RefreshCw,
  FileJson,
  Cpu,
  ArrowLeftRight,
  Network,
  Gauge,
  AlertTriangle,
  Timer,
  Search,
  Play,
  Terminal,
  Zap,
  Compass,
  ScanSearch,
  Pause,
} from 'lucide-react';
import { AppPage, ModalKind, TelemetryNode } from '../types';

interface LiveDemoPageProps {
  onNavigate: (page: AppPage) => void;
  onOpenModal: (kind: ModalKind) => void;
}

type ScenarioKey = 'normal' | 'surge' | 'dbspike' | 'ddos';
type CategoryFilter = 'all' | 'cloud' | 'payments' | 'security' | 'storage';
type StatusFilter = 'all' | 'online' | 'syncing' | 'idle';
type SortKey = 'load-desc' | 'load-asc' | 'name-asc';
type InspectorTab = 'telemetry' | 'runtime' | 'json';

const INITIAL_NODES: TelemetryNode[] = [
  {
    id: 'node-stripe',
    codeId: 'ND-102',
    name: 'Stripe Gateway V3',
    category: 'payments',
    categoryLabel: 'Payments',
    status: 'online',
    rps: '4,120 tx/s',
    rpsNum: 4120,
    p99: '18ms',
    p99Num: 18.4,
    load: 62,
    volumeValue: 58200,
    mem: '54%',
    cpu: '38%',
    footerLeft: 'MEM: 54% | CPU: 38%',
    badgeText: 'STABLE',
    sparkPath: 'M0,28 Q20,32 40,24 T80,18 T120,25 T160,12 T200,20',
    accentColor: 'secondary',
    zone: 'us-east-1a',
    heapMb: 1024,
    maxHeapMb: 2048,
    workersActive: 16,
    workersMax: 64,
    epollWait: '0.03ms',
    ebpfProbes: 14,
  },
  {
    id: 'node-aws',
    codeId: 'ND-101',
    name: 'AWS Cluster US-East',
    category: 'cloud',
    categoryLabel: 'Cloud',
    status: 'online',
    rps: '12,890 req/s',
    rpsNum: 12890,
    p99: '22ms',
    p99Num: 22.1,
    load: 84,
    volumeValue: 42900,
    mem: '71%',
    cpu: '64%',
    footerLeft: 'MEM: 71% | CPU: 64%',
    badgeText: 'OPTIMAL',
    sparkPath: 'M0,22 Q30,10 60,25 T120,30 T160,16 T200,14',
    accentColor: 'primary',
    zone: 'us-east-1b',
    heapMb: 3420,
    maxHeapMb: 4096,
    workersActive: 42,
    workersMax: 64,
    epollWait: '0.05ms',
    ebpfProbes: 48,
  },
  {
    id: 'node-postgres',
    codeId: 'ND-104',
    name: 'Postgres Primary DB',
    category: 'storage',
    categoryLabel: 'Storage',
    status: 'online',
    rps: '648 / 800',
    rpsNum: 648,
    p99: '14ms',
    p99Num: 14.0,
    load: 91,
    volumeValue: 31400,
    mem: '82%',
    cpu: '41%',
    footerLeft: 'IOPS: 12.4k | LAG: 0.8ms',
    badgeText: 'HEALTHY',
    sparkPath: 'M0,20 Q40,24 80,16 T140,22 T180,18 T200,15',
    accentColor: 'tertiary',
    zone: 'us-east-1a',
    heapMb: 6144,
    maxHeapMb: 8192,
    workersActive: 38,
    workersMax: 64,
    epollWait: '0.04ms',
    ebpfProbes: 22,
  },
  {
    id: 'node-crypto',
    codeId: 'ND-106',
    name: 'Crypto Clearing Node',
    category: 'payments',
    categoryLabel: 'Payments',
    status: 'syncing',
    rps: '890 blk/min',
    rpsNum: 890,
    p99: '48ms',
    p99Num: 48.0,
    load: 55,
    volumeValue: 24300,
    mem: '43%',
    cpu: '55%',
    footerLeft: 'MEM: 43% | ETH+SOL GWS',
    badgeText: 'SYNCING',
    sparkPath: 'M0,30 Q35,28 70,35 T140,12 T180,25 T200,10',
    accentColor: 'secondary',
    zone: 'eu-central-1a',
    heapMb: 1536,
    maxHeapMb: 4096,
    workersActive: 28,
    workersMax: 64,
    epollWait: '0.09ms',
    ebpfProbes: 18,
  },
  {
    id: 'node-threat',
    codeId: 'ND-107',
    name: 'Threat Sentinel AI',
    category: 'security',
    categoryLabel: 'Security',
    status: 'online',
    rps: '1.28 GB/s',
    rpsNum: 1280,
    p99: '0.003%',
    p99Num: 3.1,
    load: 78,
    volumeValue: 18900,
    mem: '67%',
    cpu: '79%',
    footerLeft: 'INSPECT: L7 REALTIME',
    badgeText: 'SECURE',
    sparkPath: 'M0,26 Q50,22 90,26 T150,24 T200,22',
    accentColor: 'primary',
    zone: 'global-edge',
    heapMb: 2800,
    maxHeapMb: 4096,
    workersActive: 51,
    workersMax: 64,
    epollWait: '0.02ms',
    ebpfProbes: 64,
  },
  {
    id: 'node-auth',
    codeId: 'ND-103',
    name: 'OAuth SSO Vault',
    category: 'security',
    categoryLabel: 'Security',
    status: 'online',
    rps: '9,410 /sec',
    rpsNum: 9410,
    p99: '1.8ms',
    p99Num: 1.8,
    load: 39,
    volumeValue: 14200,
    mem: '32%',
    cpu: '24%',
    footerLeft: 'SESSION POOL: 99.4% HIT',
    badgeText: 'READY',
    sparkPath: 'M0,18 Q40,15 80,20 T140,16 T180,21 T200,18',
    accentColor: 'primary',
    zone: 'us-east-1c',
    heapMb: 640,
    maxHeapMb: 2048,
    workersActive: 12,
    workersMax: 48,
    epollWait: '0.02ms',
    ebpfProbes: 12,
  },
  {
    id: 'node-redis',
    codeId: 'ND-108',
    name: 'Redis Cache Layer',
    category: 'storage',
    categoryLabel: 'Storage',
    status: 'online',
    rps: '64.2k ops',
    rpsNum: 64200,
    p99: '99.1%',
    p99Num: 0.4,
    load: 44,
    volumeValue: 11200,
    mem: '58%',
    cpu: '18%',
    footerLeft: 'MEMORY EVIC: 0/s',
    badgeText: 'WARM',
    sparkPath: 'M0,15 Q30,12 60,18 T120,10 T160,15 T200,12',
    accentColor: 'tertiary',
    zone: 'us-east-1a',
    heapMb: 1840,
    maxHeapMb: 4096,
    workersActive: 8,
    workersMax: 32,
    epollWait: '0.01ms',
    ebpfProbes: 9,
  },
  {
    id: 'node-worker',
    codeId: 'ND-105',
    name: 'EU Edge Worker',
    category: 'cloud',
    categoryLabel: 'Cloud',
    status: 'idle',
    rps: '120 req/s',
    rpsNum: 120,
    p99: '2.1ms',
    p99Num: 2.1,
    load: 12,
    volumeValue: 6800,
    mem: '14%',
    cpu: '8%',
    footerLeft: 'FRANKFURT POD-04',
    badgeText: 'STANDBY',
    sparkPath: 'M0,32 Q50,30 100,32 T170,30 T200,31',
    accentColor: 'outline',
    zone: 'eu-central-1b',
    heapMb: 280,
    maxHeapMb: 1024,
    workersActive: 2,
    workersMax: 32,
    epollWait: '0.01ms',
    ebpfProbes: 6,
  },
];

const QUERY_PRESETS = [
  {
    label: 'HTTP 5xx Spikes',
    query: "sum(rate(http_requests_total{status=~'5..'}[1m])) by (service)",
  },
  {
    label: 'P99 Latency Curve',
    query:
      'histogram_quantile(0.99, sum(rate(http_request_duration_seconds_bucket[5m])) by (le))',
  },
  {
    label: 'Stripe Mem Growth',
    query: "container_memory_working_set_bytes{name=~'.*stripe.*'}",
  },
];

const SCENARIO_CONFIG: Record<
  ScenarioKey,
  {
    label: string;
    volume: string;
    delta: string;
    eps: string;
    errorRate: string;
    errorCount: string;
    errorBarPct: number;
    errorSeverity: 'tertiary' | 'secondary' | 'error';
    latency: string;
    p95: string;
    latencyBarPct: number;
    ingestGbps: string;
    spectrum: { payments: number; cloud: number; storage: number; security: number };
    logMsg: string;
  }
> = {
  normal: {
    label: 'Normal Traffic Pattern',
    volume: '$207.6k',
    delta: '↑ 12.4%',
    eps: '18,420 eps',
    errorRate: '0.012%',
    errorCount: '3 total / 24h',
    errorBarPct: 4,
    errorSeverity: 'tertiary',
    latency: '24ms',
    p95: 'p95: 38ms',
    latencyBarPct: 28,
    ingestGbps: '4.88 Gbps',
    spectrum: { payments: 32, cloud: 28, storage: 24, security: 16 },
    logMsg: 'Scenario set to: Normal Traffic Baseline',
  },
  surge: {
    label: 'Black Friday Surge (+340% Load)',
    volume: '$842.1k',
    delta: '↑ 340.0%',
    eps: '62,840 eps',
    errorRate: '0.048%',
    errorCount: '29 total / 24h',
    errorBarPct: 18,
    errorSeverity: 'secondary',
    latency: '62ms',
    p95: 'p95: 94ms',
    latencyBarPct: 60,
    ingestGbps: '16.42 Gbps',
    spectrum: { payments: 55, cloud: 25, storage: 12, security: 8 },
    logMsg: '[SURGE] Influx +340% auto-scaling replicas triggered',
  },
  dbspike: {
    label: 'Database Latency Spike (p99 > 420ms)',
    volume: '$214.3k',
    delta: '↑ 3.2%',
    eps: '19,100 eps',
    errorRate: '0.190%',
    errorCount: '84 timeouts / 24h',
    errorBarPct: 35,
    errorSeverity: 'secondary',
    latency: '148ms',
    p95: 'p95: 412ms',
    latencyBarPct: 85,
    ingestGbps: '5.10 Gbps',
    spectrum: { payments: 26, cloud: 22, storage: 42, security: 10 },
    logMsg: '[ALERT] Postgres locks elevated: query duration exceeded 400ms',
  },
  ddos: {
    label: 'Auth DDOS Threat Influx',
    volume: '$196.4k',
    delta: '↓ 5.4%',
    eps: '89,400 eps',
    errorRate: '1.824%',
    errorCount: '1,490 dropped / sec',
    errorBarPct: 78,
    errorSeverity: 'error',
    latency: '58ms',
    p95: 'p95: 112ms',
    latencyBarPct: 52,
    ingestGbps: '19.80 Gbps',
    spectrum: { payments: 14, cloud: 24, storage: 12, security: 50 },
    logMsg: '[SECURITY] Ingress SYN-flood detected: Sentinel firewall engaged',
  },
};

export const LiveDemoPage: React.FC<LiveDemoPageProps> = ({
  onNavigate,
  onOpenModal,
}) => {
  const [nodes, setNodes] = useState<TelemetryNode[]>(INITIAL_NODES);
  const [isStreaming, setIsStreaming] = useState(true);
  const [pollCadence, setPollCadence] = useState<1000 | 3000 | 5000>(1000);
  const [scenario, setScenario] = useState<ScenarioKey>('normal');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('load-desc');
  const [selectedNodeId, setSelectedNodeId] = useState<string>('node-stripe');
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('telemetry');
  const [bufferPkts, setBufferPkts] = useState(1492);
  const [probing, setProbing] = useState(false);
  const [queryText, setQueryText] = useState(QUERY_PRESETS[0].query);
  const [queryResult, setQueryResult] = useState({
    series: 3,
    ms: '1.4',
    summary: 'Filter matched 8 instances · Vector Match: OK',
  });
  const [logs, setLogs] = useState<string[]>([
    '[13:04:12] Healthcheck ping: 200 OK (2ms)',
    '[13:04:14] Ingested batch #41920: 384 metrics',
    '[13:04:15] Shard rebalance completed cleanly',
    '[13:04:16] TLS 1.3 Handshake session reused',
  ]);
  const queryInputRef = useRef<HTMLInputElement>(null);

  const appendLog = (msg: string) => {
    const timeStr = new Date().toTimeString().split(' ')[0];
    setLogs((prev) => [`[${timeStr}] ${msg}`, ...prev].slice(0, 24));
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        queryInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Live telemetry tick
  useEffect(() => {
    if (!isStreaming) return;
    const id = setInterval(() => {
      setBufferPkts(Math.floor(1400 + Math.random() * 240));
      setNodes((prev) =>
        prev.map((n) => {
          const jitterLoad = Math.floor(Math.random() * 7) - 3;
          const nextLoad = Math.max(8, Math.min(99, n.load + jitterLoad));
          const deltaVal = Math.floor(Math.random() * 600) - 280;
          const nextVol = Math.max(2000, n.volumeValue + deltaVal);
          if (n.id === 'node-stripe') {
            const nextRps = Math.floor(4080 + Math.random() * 110);
            return {
              ...n,
              load: nextLoad,
              volumeValue: nextVol,
              rpsNum: nextRps,
              rps: `${nextRps.toLocaleString()} tx/s`,
            };
          }
          return { ...n, load: nextLoad, volumeValue: nextVol };
        })
      );
    }, pollCadence);
    return () => clearInterval(id);
  }, [isStreaming, pollCadence]);

  const handleScenarioChange = (next: ScenarioKey) => {
    setScenario(next);
    appendLog(SCENARIO_CONFIG[next].logMsg);
    setNodes((prev) =>
      prev.map((node) => {
        if (node.id === 'node-postgres') {
          if (next === 'dbspike') {
            return {
              ...node,
              p99: '428ms',
              p99Num: 428,
              badgeText: 'DEGRADED',
              load: 97,
            };
          }
          return {
            ...node,
            p99: '14ms',
            p99Num: 14,
            badgeText: 'HEALTHY',
            load: 91,
          };
        }
        if (node.id === 'node-threat') {
          if (next === 'ddos') {
            return {
              ...node,
              p99: '18.4% Mitigated',
              badgeText: 'MITIGATING',
              load: 96,
            };
          }
          return {
            ...node,
            p99: '0.003%',
            badgeText: 'SECURE',
            load: 78,
          };
        }
        return node;
      })
    );
  };

  const handleReset = () => {
    setScenario('normal');
    setCategoryFilter('all');
    setStatusFilter('all');
    setSearchQuery('');
    setSortBy('load-desc');
    setNodes(INITIAL_NODES);
    setIsStreaming(true);
    appendLog('Sandbox state reset to default baseline');
  };

  const handleExportJson = () => {
    const dump = {
      cluster: 'cluster-alpha-09',
      scenario,
      exportedAt: new Date().toISOString(),
      nodes,
    };
    const blob = new Blob([JSON.stringify(dump, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `telemetry-hub-${scenario}-snapshot.json`;
    a.click();
    URL.revokeObjectURL(url);
    appendLog('Exported full cluster telemetry JSON snapshot');
  };

  const handleRunProbe = () => {
    if (probing) return;
    setProbing(true);
    setTimeout(() => {
      setProbing(false);
      appendLog(
        `Probe verified on ${selectedNode.name}: zero packet drop, 100% ACK`
      );
    }, 600);
  };

  const handleRunQuery = () => {
    const latency = (0.9 + Math.random() * 0.8).toFixed(2);
    const series = Math.floor(Math.random() * 5) + 3;
    setQueryResult({
      series,
      ms: latency,
      summary: `Query evaluated OK · 200 Success`,
    });
    appendLog(`Engine executed: "${queryText.slice(0, 36)}..." in ${latency}ms`);
  };

  const filteredNodes = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return nodes
      .filter((node) => {
        const matchSearch =
          !q ||
          node.name.toLowerCase().includes(q) ||
          node.codeId.toLowerCase().includes(q) ||
          node.categoryLabel.toLowerCase().includes(q);
        const matchCat =
          categoryFilter === 'all' || node.category === categoryFilter;
        const matchStatus =
          statusFilter === 'all' || node.status === statusFilter;
        return matchSearch && matchCat && matchStatus;
      })
      .sort((a, b) => {
        if (sortBy === 'load-desc') return b.load - a.load;
        if (sortBy === 'load-asc') return a.load - b.load;
        return a.name.localeCompare(b.name);
      });
  }, [nodes, searchQuery, categoryFilter, statusFilter, sortBy]);

  const channelTotals = useMemo(() => {
    const cats: { key: TelemetryNode['category']; label: string }[] = [
      { key: 'cloud', label: 'Cloud' },
      { key: 'payments', label: 'Pay' },
      { key: 'security', label: 'Sec' },
      { key: 'storage', label: 'Data' },
    ];
    const aggregates = cats.map((c) => {
      const total = filteredNodes
        .filter((n) => n.category === c.key)
        .reduce((acc, cur) => acc + cur.volumeValue, 0);
      return { ...c, total };
    });
    const maxVal = Math.max(...aggregates.map((a) => a.total), 1);
    return aggregates.map((a) => ({
      ...a,
      pct: Math.max(10, Math.round((a.total / maxVal) * 100)),
    }));
  }, [filteredNodes]);

  const selectedNode =
    nodes.find((n) => n.id === selectedNodeId) ?? nodes[0];
  const scenarioMeta = SCENARIO_CONFIG[scenario];

  return (
    <div className="max-w-7xl mx-auto px-6 w-full py-8 flex flex-col gap-6">
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="max-w-3xl">
          <p className="font-mono text-xs text-tertiary mb-1.5">
            Simulation Environment · Cluster Alpha-09
          </p>
          <h1 className="font-display text-3xl font-semibold text-on-surface tracking-tight [text-wrap:balance]">
            Experience Telemetry Hub in Real Time
          </h1>
          <p className="text-sm text-on-surface-variant mt-1.5">
            Explore an active cluster simulating 8 live production microservices across Payments, Cloud Infrastructure, Storage, and Security with active load and injectable anomalies.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-2 rounded-md bg-surface-container-high hover:bg-surface-container-highest text-on-surface text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset State</span>
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="px-4 py-2 rounded-md bg-surface-container-high hover:bg-surface-container-highest text-secondary font-mono text-xs transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <FileJson className="w-3.5 h-3.5" />
            <span>Export JSON</span>
          </button>
        </div>
      </div>

      {/* Top Sandbox Control Console */}
      <div className="bg-surface-container-low border border-outline-variant/25 rounded-xl p-4 shadow-xl flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => {
              const next = !isStreaming;
              setIsStreaming(next);
              appendLog(
                next
                  ? 'Cluster ingestion pipeline resumed'
                  : 'Stream paused by operator'
              );
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-mono text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              isStreaming
                ? 'bg-tertiary/15 text-tertiary hover:bg-tertiary/25'
                : 'bg-surface-container-high text-outline hover:text-on-surface'
            }`}
          >
            {isStreaming ? (
              <>
                <span className="w-2 h-2 rounded-full bg-tertiary animate-pulse" />
                <Pause className="w-3.5 h-3.5" />
                <span>Live Streaming Active</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                <span>Stream Paused</span>
              </>
            )}
          </button>

          <div className="flex items-center gap-2">
            <label
              htmlFor="scenario-select"
              className="font-mono text-xs text-outline"
            >
              Scenario:
            </label>
            <select
              id="scenario-select"
              value={scenario}
              onChange={(e) => handleScenarioChange(e.target.value as ScenarioKey)}
              className="bg-surface-container-lowest border border-outline-variant/30 text-on-surface font-mono text-xs px-3 py-2 rounded-md focus:outline-none focus:border-primary cursor-pointer"
            >
              {(Object.keys(SCENARIO_CONFIG) as ScenarioKey[]).map((key) => (
                <option key={key} value={key}>
                  {SCENARIO_CONFIG[key].label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-outline">Poll Cadence:</span>
            <div className="inline-flex bg-surface-container-lowest border border-outline-variant/25 p-0.5 rounded-md">
              {([1000, 3000, 5000] as const).map((rate) => (
                <button
                  key={rate}
                  type="button"
                  onClick={() => setPollCadence(rate)}
                  className={`px-2.5 py-1 rounded font-mono text-xs transition-colors cursor-pointer ${
                    pollCadence === rate
                      ? 'bg-primary/20 text-primary font-semibold'
                      : 'text-outline hover:text-on-surface'
                  }`}
                >
                  {rate / 1000}s
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-outline font-mono text-xs tabular-nums">
          <div className="flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-secondary" />
            <span>
              Buffer:{' '}
              <strong className="text-on-surface">
                {bufferPkts.toLocaleString()} pkts/sec
              </strong>
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <ArrowLeftRight className="w-3.5 h-3.5 text-tertiary" />
            <span>
              Clock Offset: <strong className="text-on-surface">±0.14ms</strong>
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-primary font-semibold">
            <Network className="w-3.5 h-3.5" />
            <span>8 Shards Ready</span>
          </div>
        </div>
      </div>

      {/* 4 KPI Telemetry Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-surface-container-low border border-outline-variant/25 p-4 rounded-xl flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="font-mono text-[11px] text-outline uppercase">
              Active Throughput
            </span>
            <Gauge className="w-4 h-4 text-secondary" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold text-on-surface tabular-nums">
              {scenarioMeta.volume}
            </span>
            <span className="text-tertiary font-mono text-xs tabular-nums">
              {scenarioMeta.delta}
            </span>
          </div>
          <div className="mt-2.5 flex items-center justify-between text-outline font-mono text-xs tabular-nums">
            <span>Processed Tx / sec</span>
            <span className="text-on-surface">{scenarioMeta.eps}</span>
          </div>
          <div className="w-full bg-surface-container-lowest h-1.5 rounded-full mt-2.5 overflow-hidden">
            <div className="bg-secondary h-full rounded-full" style={{ width: '74%' }} />
          </div>
        </div>

        <div className="bg-surface-container-low border border-outline-variant/25 p-4 rounded-xl flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="font-mono text-[11px] text-outline uppercase">
              Node Mesh Health
            </span>
            <Network className="w-4 h-4 text-tertiary" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold text-on-surface tabular-nums">
              {filteredNodes.length}/{nodes.length}
            </span>
            <span className="text-tertiary font-mono text-xs">
              Synchronized
            </span>
          </div>
          <div className="mt-2.5 flex items-center justify-between text-outline font-mono text-xs tabular-nums">
            <span>Consensus Epoch</span>
            <span className="text-on-surface">#91,241</span>
          </div>
          <div className="w-full bg-surface-container-lowest h-1.5 rounded-full mt-2.5 overflow-hidden">
            <div className="bg-tertiary h-full rounded-full" style={{ width: '100%' }} />
          </div>
        </div>

        <div className="bg-surface-container-low border border-outline-variant/25 p-4 rounded-xl flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="font-mono text-[11px] text-outline uppercase">
              Global Error Rate
            </span>
            <AlertTriangle className="w-4 h-4 text-primary" />
          </div>
          <div className="flex items-baseline gap-2">
            <span
              className={`font-display text-2xl font-bold tabular-nums ${
                scenarioMeta.errorSeverity === 'error'
                  ? 'text-error'
                  : scenarioMeta.errorSeverity === 'secondary'
                  ? 'text-secondary'
                  : 'text-tertiary'
              }`}
            >
              {scenarioMeta.errorRate}
            </span>
            <span className="text-outline font-mono text-xs tabular-nums">
              SLO 99.95%
            </span>
          </div>
          <div className="mt-2.5 flex items-center justify-between text-outline font-mono text-xs tabular-nums">
            <span>HTTP 5xx Failures</span>
            <span className="text-on-surface">{scenarioMeta.errorCount}</span>
          </div>
          <div className="w-full bg-surface-container-lowest h-1.5 rounded-full mt-2.5 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                scenarioMeta.errorSeverity === 'error'
                  ? 'bg-error'
                  : scenarioMeta.errorSeverity === 'secondary'
                  ? 'bg-secondary'
                  : 'bg-tertiary'
              }`}
              style={{ width: `${scenarioMeta.errorBarPct}%` }}
            />
          </div>
        </div>

        <div className="bg-surface-container-low border border-outline-variant/25 p-4 rounded-xl flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="font-mono text-[11px] text-outline uppercase">
              Avg Cluster Latency
            </span>
            <Timer className="w-4 h-4 text-secondary" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold text-on-surface tabular-nums">
              {scenarioMeta.latency}
            </span>
            <span className="text-secondary font-mono text-xs tabular-nums">
              {scenarioMeta.p95}
            </span>
          </div>
          <div className="mt-2.5 flex items-center justify-between text-outline font-mono text-xs tabular-nums">
            <span>Synthetic Edge Pings</span>
            <span className="text-on-surface">14 Regions</span>
          </div>
          <div className="w-full bg-surface-container-lowest h-1.5 rounded-full mt-2.5 overflow-hidden">
            <div
              className="bg-secondary h-full rounded-full transition-all duration-300"
              style={{ width: `${scenarioMeta.latencyBarPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Real-Time Load Spectrum & Channel Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 bg-surface-container-low border border-outline-variant/25 p-5 rounded-xl flex flex-col justify-between gap-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-semibold text-on-surface">
                Real-Time Load Spectrum
              </h2>
              <p className="font-mono text-[11px] text-outline">
                Dynamic Topology Partition
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 font-mono text-xs">
              <span className="flex items-center gap-1.5 text-on-surface-variant">
                <span className="w-2.5 h-2.5 rounded-full bg-secondary" />
                Payments ({scenarioMeta.spectrum.payments}%)
              </span>
              <span className="flex items-center gap-1.5 text-on-surface-variant">
                <span className="w-2.5 h-2.5 rounded-full bg-primary" />
                Cloud ({scenarioMeta.spectrum.cloud}%)
              </span>
              <span className="flex items-center gap-1.5 text-on-surface-variant">
                <span className="w-2.5 h-2.5 rounded-full bg-tertiary" />
                Storage ({scenarioMeta.spectrum.storage}%)
              </span>
              <span className="flex items-center gap-1.5 text-on-surface-variant">
                <span className="w-2.5 h-2.5 rounded-full bg-inverse-primary" />
                Security ({scenarioMeta.spectrum.security}%)
              </span>
            </div>
          </div>

          <div className="w-full bg-surface-container-lowest h-3.5 rounded-full overflow-hidden flex gap-0.5 p-0.5">
            <div
              className="bg-secondary h-full rounded-l-full transition-all duration-500"
              style={{ width: `${scenarioMeta.spectrum.payments}%` }}
            />
            <div
              className="bg-primary h-full transition-all duration-500"
              style={{ width: `${scenarioMeta.spectrum.cloud}%` }}
            />
            <div
              className="bg-tertiary h-full transition-all duration-500"
              style={{ width: `${scenarioMeta.spectrum.storage}%` }}
            />
            <div
              className="bg-inverse-primary h-full rounded-r-full transition-all duration-500"
              style={{ width: `${scenarioMeta.spectrum.security}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-outline font-mono text-xs tabular-nums">
            <span>
              Aggregate Traffic Ingest:{' '}
              <strong className="text-on-surface">{scenarioMeta.ingestGbps}</strong>
            </span>
            <span>Peak Threshold Capacity: 20 Gbps</span>
          </div>
        </div>

        {/* Channel Bar Distribution (from Interactive_Dynamic_Dashboard.html) */}
        <div className="lg:col-span-4 bg-surface-container-low border border-outline-variant/25 p-5 rounded-xl flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="font-mono text-[11px] uppercase tracking-wider text-outline">
              Load By Channel
            </span>
            <span className="font-mono text-xs text-primary tabular-nums">
              {filteredNodes.length} Active
            </span>
          </div>
          <div className="flex items-end gap-3 h-20 pt-2">
            {channelTotals.map((ch) => (
              <div
                key={ch.key}
                className="flex-1 flex flex-col items-center justify-end gap-1.5 h-full"
              >
                <div
                  style={{ height: `${ch.pct}%` }}
                  title={`${ch.label}: $${ch.total.toLocaleString()}`}
                  className="w-full rounded-t bg-gradient-to-t from-primary-container/30 to-primary transition-all duration-300"
                />
                <span className="font-mono text-[10px] text-outline">
                  {ch.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Unified Filter & Search Toolbar */}
      <div className="bg-surface-container-low border border-outline-variant/25 p-3.5 rounded-xl flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-outline absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search node name or ID..."
              aria-label="Search telemetry nodes"
              className="bg-surface-container-lowest border border-outline-variant/30 text-on-surface placeholder:text-outline font-mono text-xs pl-8 pr-3 py-1.5 rounded-md focus:outline-none focus:border-primary w-56"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1 bg-surface-container-lowest p-1 rounded-lg border border-outline-variant/20">
            {(
              [
                { id: 'all', label: 'All (8)' },
                { id: 'cloud', label: 'Cloud (2)' },
                { id: 'payments', label: 'Payments (2)' },
                { id: 'security', label: 'Security (2)' },
                { id: 'storage', label: 'Storage (2)' },
              ] as { id: CategoryFilter; label: string }[]
            ).map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.id)}
                className={`px-3 py-1 rounded font-mono text-xs whitespace-nowrap transition-colors cursor-pointer ${
                  categoryFilter === cat.id
                    ? 'bg-primary-container text-on-primary font-semibold'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3">
          <div className="flex items-center gap-1 bg-surface-container-lowest p-1 rounded-lg border border-outline-variant/20">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'online', label: 'Online' },
                { id: 'syncing', label: 'Syncing' },
                { id: 'idle', label: 'Idle' },
              ] as { id: StatusFilter; label: string }[]
            ).map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setStatusFilter(st.id)}
                className={`px-2.5 py-1 rounded font-mono text-[11px] uppercase transition-colors cursor-pointer ${
                  statusFilter === st.id
                    ? 'bg-tertiary/15 text-tertiary font-semibold'
                    : 'text-outline hover:text-on-surface'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>

          <select
            aria-label="Sort nodes"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            className="bg-surface-container-lowest border border-outline-variant/30 rounded-md text-on-surface-variant font-mono text-xs px-3 py-1.5 focus:outline-none focus:border-primary cursor-pointer"
          >
            <option value="load-desc">Highest Load</option>
            <option value="load-asc">Lowest Load</option>
            <option value="name-asc">Alphabetical</option>
          </select>
        </div>
      </div>

      {/* Main Split: Nodes Grid + Sticky Side Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 xl:col-span-8">
          {filteredNodes.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredNodes.map((node) => {
                const isSelected = node.id === selectedNode.id;
                const strokeColor =
                  node.accentColor === 'secondary'
                    ? 'text-secondary'
                    : node.accentColor === 'tertiary'
                    ? 'text-tertiary'
                    : node.accentColor === 'primary'
                    ? 'text-primary'
                    : 'text-outline';
                const statusBadgeColor =
                  node.badgeText === 'DEGRADED' || node.badgeText === 'MITIGATING'
                    ? 'text-error'
                    : node.status === 'syncing'
                    ? 'text-secondary'
                    : node.status === 'idle'
                    ? 'text-outline'
                    : 'text-tertiary';

                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => {
                      setSelectedNodeId(node.id);
                      appendLog(`Inspecting active node: ${node.name}`);
                    }}
                    className={`text-left bg-surface-container-low hover:bg-surface-container p-4 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'border-primary ring-1 ring-primary/50'
                        : 'border-outline-variant/25'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="font-display text-base font-semibold text-on-surface truncate">
                        {node.name}
                      </div>
                      <span className="font-mono text-[11px] text-outline shrink-0">
                        {node.categoryLabel} · {node.codeId}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 font-mono text-xs mb-3 tabular-nums">
                      <div>
                        <span className="text-outline text-[11px] block">
                          Throughput
                        </span>
                        <span className="text-on-surface font-semibold text-sm">
                          {node.rps}
                        </span>
                      </div>
                      <div>
                        <span className="text-outline text-[11px] block">
                          P99 / SLA
                        </span>
                        <span
                          className={`font-semibold text-sm ${
                            node.badgeText === 'DEGRADED'
                              ? 'text-error'
                              : 'text-tertiary'
                          }`}
                        >
                          {node.p99}
                        </span>
                      </div>
                    </div>

                    <div className="h-9 w-full mb-2">
                      <svg
                        className={`w-full h-full stroke-current fill-none stroke-2 ${strokeColor}`}
                        viewBox="0 0 200 40"
                        preserveAspectRatio="none"
                      >
                        <path d={node.sparkPath} />
                      </svg>
                    </div>

                    <div className="flex items-center justify-between text-outline font-mono text-[11px] pt-2 border-t border-outline-variant/15 tabular-nums">
                      <span>
                        {node.footerLeft} · {node.load}%
                      </span>
                      <span className={`font-semibold ${statusBadgeColor}`}>
                        {node.badgeText}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="bg-surface-container-low border border-dashed border-outline-variant/40 rounded-xl p-12 text-center space-y-3">
              <p className="text-sm text-on-surface-variant">
                No telemetry nodes match the current filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategoryFilter('all');
                  setStatusFilter('all');
                  setSearchQuery('');
                }}
                className="px-4 py-2 rounded-md bg-surface-container-high hover:bg-surface-container-highest text-xs font-mono text-primary cursor-pointer"
              >
                Clear All Filters
              </button>
            </div>
          )}
        </div>

        {/* Sticky Side Inspector Panel */}
        <aside className="lg:col-span-5 xl:col-span-4 bg-surface-container-low border border-outline-variant/30 p-5 rounded-xl shadow-xl flex flex-col gap-4 lg:sticky lg:top-20">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ScanSearch className="w-4 h-4 text-primary" />
              <h2 className="font-display text-base font-semibold text-on-surface">
                Node Inspector
              </h2>
            </div>
            <span className="font-mono text-xs text-primary truncate">
              {selectedNode.name}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-1 bg-surface-container-lowest p-1 rounded-lg font-mono text-xs text-center border border-outline-variant/20">
            {(
              [
                { id: 'telemetry', label: 'Telemetry' },
                { id: 'runtime', label: 'Runtime' },
                { id: 'json', label: 'Raw JSON' },
              ] as { id: InspectorTab; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setInspectorTab(tab.id)}
                className={`py-1.5 rounded transition-colors cursor-pointer ${
                  inspectorTab === tab.id
                    ? 'bg-surface-container-high text-on-surface font-semibold'
                    : 'text-outline hover:text-on-surface'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {inspectorTab === 'telemetry' && (
            <div className="flex flex-col gap-3">
              <div className="bg-surface-container p-3.5 rounded-lg flex items-center justify-between">
                <div>
                  <div className="text-outline font-mono text-xs">
                    Active Inbound Throughput
                  </div>
                  <div className="font-display text-xl font-semibold text-on-surface tabular-nums mt-0.5">
                    {selectedNode.rps}
                  </div>
                </div>
                <div className="w-16 h-11 flex items-end gap-1">
                  <span className="w-2.5 bg-primary/30 h-5 rounded-t" />
                  <span className="w-2.5 bg-primary/50 h-7 rounded-t" />
                  <span className="w-2.5 bg-primary/80 h-9 rounded-t" />
                  <span className="w-2.5 bg-secondary h-11 rounded-t" />
                </div>
              </div>

              <div className="bg-surface-container p-3.5 rounded-lg flex items-center justify-between">
                <div>
                  <div className="text-outline font-mono text-xs">
                    Tail Latency (P99.9)
                  </div>
                  <div className="font-display text-xl font-semibold text-tertiary tabular-nums mt-0.5">
                    {selectedNode.p99Num} <span className="text-xs text-outline">ms</span>
                  </div>
                </div>
                <div className="text-right font-mono text-xs">
                  <span className="text-tertiary font-semibold">
                    {selectedNode.p99Num > 120 ? 'SLA Breach' : 'SLA Passed'}
                  </span>
                  <div className="text-outline text-[11px] mt-0.5">
                    Threshold: 120ms
                  </div>
                </div>
              </div>

              <div className="bg-surface-container-lowest border border-outline-variant/20 p-3.5 rounded-lg flex flex-col gap-2">
                <span className="text-outline font-mono text-[11px] uppercase">
                  Telemetry Event Log
                </span>
                <div className="font-mono text-[11px] space-y-1.5 h-32 overflow-y-auto pr-1 text-on-surface-variant">
                  {logs.map((entry, i) => (
                    <div key={i} className="leading-snug">
                      {entry}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {inspectorTab === 'runtime' && (
            <div className="space-y-3 font-mono text-xs tabular-nums">
              <div>
                <div className="flex justify-between text-outline mb-1.5">
                  <span>Heap Allocation</span>
                  <span className="text-on-surface">
                    {selectedNode.heapMb} MB / {selectedNode.maxHeapMb} MB
                  </span>
                </div>
                <div className="w-full bg-surface-container-lowest h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-primary h-full rounded-full"
                    style={{
                      width: `${Math.round(
                        (selectedNode.heapMb / selectedNode.maxHeapMb) * 100
                      )}%`,
                    }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-outline mb-1.5">
                  <span>Thread Pool Saturation</span>
                  <span className="text-on-surface">
                    {selectedNode.workersActive} / {selectedNode.workersMax} Workers
                  </span>
                </div>
                <div className="w-full bg-surface-container-lowest h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-secondary h-full rounded-full"
                    style={{
                      width: `${Math.round(
                        (selectedNode.workersActive / selectedNode.workersMax) * 100
                      )}%`,
                    }}
                  />
                </div>
              </div>

              <div className="flex justify-between text-outline pt-1">
                <span>Kernel Epoll Wait</span>
                <span className="text-tertiary">{selectedNode.epollWait} (Zero queue)</span>
              </div>

              <div className="bg-surface-container p-3 rounded-lg">
                <span className="text-outline text-[10px] uppercase block mb-1">
                  Probe Signature
                </span>
                <code className="text-on-surface text-[11px] break-all">
                  telemetry-agent:v2.4.1+x86_64-musl ({selectedNode.ebpfProbes} eBPF probes)
                </code>
              </div>
            </div>
          )}

          {inspectorTab === 'json' && (
            <pre className="bg-surface-container-lowest border border-outline-variant/20 p-3.5 rounded-lg font-mono text-[11px] text-tertiary h-56 overflow-auto whitespace-pre leading-snug">
              {JSON.stringify(
                {
                  node_id: selectedNode.id,
                  name: selectedNode.name,
                  status: selectedNode.status,
                  mesh_zone: selectedNode.zone,
                  active_scenario: scenario,
                  telemetry: {
                    rps: selectedNode.rps,
                    p99_ms: selectedNode.p99Num,
                    load_pct: selectedNode.load,
                    memory: selectedNode.mem,
                    cpu: selectedNode.cpu,
                    ebpf_probes: selectedNode.ebpfProbes,
                  },
                },
                null,
                2
              )}
            </pre>
          )}

          <button
            type="button"
            onClick={handleRunProbe}
            disabled={probing}
            className="w-full py-2.5 rounded-md bg-surface-container-high hover:bg-surface-container-highest text-on-surface text-xs font-medium transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 text-primary" />
            <span>
              {probing ? 'Probing Kernel eBPF...' : 'Dispatch Diagnostic Probe'}
            </span>
          </button>
        </aside>
      </div>

      {/* Interactive Query Simulation Terminal */}
      <div className="bg-surface-container-low border border-outline-variant/25 rounded-xl p-5 shadow-xl flex flex-col gap-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-secondary" />
            <h2 className="font-display text-lg font-semibold text-on-surface">
              Live PromQL &amp; Trace Query Engine
            </h2>
          </div>
          <span className="font-mono text-xs text-outline tabular-nums">
            Last Execution Time:{' '}
            <strong className="text-tertiary">{queryResult.ms}ms</strong>
          </span>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative flex-grow">
            <input
              ref={queryInputRef}
              type="text"
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              placeholder="Enter PromQL, LogQL, or Trace ID..."
              aria-label="PromQL or Trace Query"
              className="w-full bg-surface-container-lowest border border-outline-variant/30 text-on-surface font-mono text-xs px-4 py-2.5 pr-12 rounded-md focus:outline-none focus:border-primary"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[11px] text-outline hidden md:inline">
              ⌘K
            </span>
          </div>
          <button
            type="button"
            onClick={handleRunQuery}
            className="px-5 py-2.5 rounded-md bg-primary-container hover:bg-inverse-primary text-on-primary text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Execute Query</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-outline font-mono text-[11px] uppercase">
            Presets:
          </span>
          {QUERY_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => setQueryText(preset.query)}
              className="px-2.5 py-1 rounded bg-surface-container-high hover:bg-surface-container-highest text-secondary font-mono text-xs transition-colors cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant/20 p-3 rounded-md font-mono text-xs text-on-surface-variant flex flex-wrap items-center justify-between gap-2 tabular-nums">
          <span>
            Result:{' '}
            <strong className="text-on-surface">
              {queryResult.series} series returned
            </strong>{' '}
            in {queryResult.ms}ms · {queryResult.summary}
          </span>
          <span className="text-tertiary font-semibold">200 OK</span>
        </div>
      </div>

      {/* Guided Tour Callout */}
      <div className="bg-gradient-to-r from-surface-container-high via-surface-container to-surface-container-low border border-outline-variant/25 p-8 rounded-xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-1.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-primary font-mono text-xs">
            <Compass className="w-4 h-4" />
            <span>Zero Agent Overhead</span>
          </div>
          <h3 className="font-display text-2xl font-semibold text-on-surface">
            Test drive query capabilities without installing anything
          </h3>
          <p className="text-sm text-on-surface-variant">
            Deploy our open-source eBPF collector daemon or stream raw OpenTelemetry metrics directly into your private sandbox cluster in under 120 seconds.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0 w-full md:w-auto">
          <button
            type="button"
            onClick={() => onNavigate('documentation')}
            className="w-full sm:w-auto px-5 py-2.5 rounded-md bg-surface-container-lowest hover:bg-surface-container-high border border-outline-variant/30 text-on-surface text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
          >
            Read Integration Docs
          </button>
          <button
            type="button"
            onClick={() => onOpenModal('trial')}
            className="w-full sm:w-auto px-5 py-2.5 rounded-md bg-gradient-to-r from-inverse-primary via-primary-container to-primary text-on-primary text-xs font-semibold shadow-lg hover:shadow-[0_0_24px_rgba(208,188,255,0.55)] transition-all cursor-pointer whitespace-nowrap"
          >
            Create Your Own Cluster →
          </button>
        </div>
      </div>
    </div>
  );
};
