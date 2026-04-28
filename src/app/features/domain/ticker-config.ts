import { Domain, DomainConstructor } from '@core/base/domain/domain-base';

export type RenderStrategy = 'circular' | 'raf-batch' | 'rxjs-sampling';

export interface StrategyInfo {
  readonly id: RenderStrategy;
  readonly name: string;
  readonly description: string;
  readonly industryTerm: string;
}

export const STRATEGIES: readonly StrategyInfo[] = [
  {
    id: 'circular',
    name: 'Circular Buffer',
    description: 'Fixed-size ring buffer per symbol — O(1) write, zero GC pressure',
    industryTerm: 'Ring Buffer / Sliding Window',
  },
  {
    id: 'raf-batch',
    name: 'RAF Batch',
    description: 'Collect updates between frames, flush in requestAnimationFrame',
    industryTerm: 'Frame-aligned Rendering / VSync Batching',
  },
  {
    id: 'rxjs-sampling',
    name: 'RxJS Sampling',
    description: 'Pure RxJS pipeline — bufferTime(16ms) + per-symbol dedup',
    industryTerm: 'Reactive Streams / RxJS bufferTime',
  },
] as const;

export const STOCK_COUNT_OPTIONS = [10, 50, 100, 200, 500] as const;
export type StockCount = (typeof STOCK_COUNT_OPTIONS)[number];

export class TickerConfig extends Domain<TickerConfig> {
  id: string;
  dataRate: number;
  stockCount: StockCount;
  strategy: RenderStrategy;
  isRunning: boolean;

  constructor(data?: Partial<TickerConfig>) {
    super(TickerConfig as DomainConstructor<TickerConfig>);
    this.id         = data?.id ?? 'ticker-config';
    this.dataRate   = data?.dataRate ?? 100;
    this.stockCount = data?.stockCount ?? 50;
    this.strategy   = data?.strategy ?? 'raf-batch';
    this.isRunning  = data?.isRunning ?? false;
  }
}

export const DEFAULT_TICKER_CONFIG = new TickerConfig();

// ── Worker Message Protocol ─────────────────────────────────────────

export type WorkerCommand =
  | { type: 'init'; stockCount: number; rate: number }
  | { type: 'set-rate'; rate: number }
  | { type: 'set-stock-count'; stockCount: number }
  | { type: 'pause' }
  | { type: 'resume' };

export interface WorkerTickPayload {
  readonly symbol: string;
  readonly price: number;
  readonly previousPrice: number;
  readonly change: number;
  readonly changePercent: number;
  readonly volume: number;
  readonly bid: number;
  readonly ask: number;
  readonly high: number;
  readonly low: number;
  readonly timestamp: number;
  readonly direction: 'up' | 'down' | 'unchanged';
}

export type WorkerMessage =
  | { type: 'tick'; updates: Array<{ symbol: string; tick: WorkerTickPayload }> }
  | { type: 'ready'; symbols: string[] };
