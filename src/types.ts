export type AppPage = 'product' | 'features' | 'live-demo' | 'pricing' | 'documentation';

export type ModalKind = 'trial' | 'signin' | 'enterprise' | null;

export interface TelemetryNode {
  id: string;
  codeId: string;
  name: string;
  category: 'payments' | 'cloud' | 'storage' | 'security';
  categoryLabel: string;
  status: 'online' | 'syncing' | 'idle';
  rps: string;
  rpsNum: number;
  p99: string;
  p99Num: number;
  load: number;
  volumeValue: number;
  mem: string;
  cpu: string;
  footerLeft: string;
  badgeText: string;
  sparkPath: string;
  accentColor: 'secondary' | 'primary' | 'tertiary' | 'outline';
  zone: string;
  heapMb: number;
  maxHeapMb: number;
  workersActive: number;
  workersMax: number;
  epollWait: string;
  ebpfProbes: number;
}
