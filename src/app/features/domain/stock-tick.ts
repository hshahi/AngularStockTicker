import { Domain, DomainConstructor } from '@core/base/domain/domain-base';

export type PriceDirection = 'up' | 'down' | 'unchanged';

export class StockTick extends Domain<StockTick> {
  id: string;
  symbol: string;
  price: number;
  previousPrice: number;
  change: number;
  changePercent: number;
  volume: number;
  bid: number;
  ask: number;
  high: number;
  low: number;
  timestamp: number;
  direction: PriceDirection;

  constructor(data?: Partial<StockTick>) {
    super(StockTick as DomainConstructor<StockTick>);
    this.id            = data?.id ?? data?.symbol ?? '';
    this.symbol        = data?.symbol ?? '';
    this.price         = data?.price ?? 0;
    this.previousPrice = data?.previousPrice ?? 0;
    this.change        = data?.change ?? 0;
    this.changePercent = data?.changePercent ?? 0;
    this.volume        = data?.volume ?? 0;
    this.bid           = data?.bid ?? 0;
    this.ask           = data?.ask ?? 0;
    this.high          = data?.high ?? 0;
    this.low           = data?.low ?? 0;
    this.timestamp     = data?.timestamp ?? 0;
    this.direction     = data?.direction ?? 'unchanged';
  }

  get isUp(): boolean {
    return this.direction === 'up';
  }

  get isDown(): boolean {
    return this.direction === 'down';
  }

  get formattedPrice(): string {
    return this.price.toFixed(2);
  }

  get formattedChange(): string {
    const formatted = this.change.toFixed(2);
    return this.change > 0 ? `+${formatted}` : formatted;
  }

  get formattedPercent(): string {
    const formatted = this.changePercent.toFixed(2);
    return this.changePercent > 0 ? `+${formatted}%` : `${formatted}%`;
  }

  get formattedVolume(): string {
    if (this.volume >= 1_000_000_000) return `${(this.volume / 1_000_000_000).toFixed(1)}B`;
    if (this.volume >= 1_000_000) return `${(this.volume / 1_000_000).toFixed(1)}M`;
    if (this.volume >= 1_000) return `${(this.volume / 1_000).toFixed(1)}K`;
    return this.volume.toString();
  }

  get arrow(): string {
    return this.direction === 'up' ? '▲' : this.direction === 'down' ? '▼' : '';
  }
}

export interface StockUpdate {
  readonly symbol: string;
  readonly tick: StockTick;
}

export interface StockSeed {
  readonly symbol: string;
  readonly basePrice: number;
  readonly volatility: number;
}
