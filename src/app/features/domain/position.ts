import { Domain, DomainConstructor } from '@core/base/domain/domain-base';

export class Position extends Domain<Position> {
  id: string;
  symbol: string;
  shares: number;
  buyPrice: number;

  constructor(data?: Partial<Position>) {
    super(Position as DomainConstructor<Position>);
    this.id       = data?.id ?? crypto.randomUUID();
    this.symbol   = data?.symbol ?? '';
    this.shares   = data?.shares ?? 0;
    this.buyPrice = data?.buyPrice ?? 0;
  }

  get totalCost(): number {
    return this.shares * this.buyPrice;
  }

  get formattedBuyPrice(): string {
    return `$${this.buyPrice.toFixed(2)}`;
  }

  get formattedTotalCost(): string {
    return `$${this.totalCost.toFixed(2)}`;
  }
}
