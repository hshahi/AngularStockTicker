import { Injectable, inject, Signal, computed } from '@angular/core';
import { ServiceBase } from '@core/base/service/service-base';
import { StockService } from '@features/services/stock/stock.service';
import { Position } from '@features/domain/position';
import { Stock } from '@features/domain/stock';

export interface PortfolioPosition {
  readonly position: Position;
  readonly stock: Stock | undefined;
  readonly currentPrice: number;
  readonly currentValue: number;
  readonly gainLoss: number;
  readonly gainLossPercent: number;
  readonly allocationPercent: number;
}

export interface PortfolioSummary {
  readonly totalInvested: number;
  readonly currentValue: number;
  readonly totalGainLoss: number;
  readonly totalGainLossPercent: number;
  readonly positionCount: number;
}

@Injectable()
export class PortfolioService extends ServiceBase {

  private readonly stockService = inject(StockService);
  private readonly POSITIONS_KEY = 'portfolio-positions';

  readonly positions: Signal<Position[] | undefined>;

  constructor() {
    super();
    // Initialize with some demo positions
    this.setState<Position[]>(this.POSITIONS_KEY, [
      new Position({ symbol: 'AAPL', shares: 10, buyPrice: 175.00 }),
      new Position({ symbol: 'MSFT', shares: 5, buyPrice: 410.00 }),
      new Position({ symbol: 'NVDA', shares: 8, buyPrice: 800.00 }),
    ]);
    this.positions = this.getState<Position[]>(this.POSITIONS_KEY);
  }

  readonly enrichedPositions = computed<PortfolioPosition[]>(() => {
    const positions = this.positions() ?? [];
    const totalValue = positions.reduce((sum, p) => {
      const stock = this.stockService.getStockBySymbol(p.symbol);
      return sum + (stock ? stock.price * p.shares : p.buyPrice * p.shares);
    }, 0);

    return positions.map(position => {
      const stock = this.stockService.getStockBySymbol(position.symbol);
      const currentPrice = stock?.price ?? position.buyPrice;
      const currentValue = currentPrice * position.shares;
      const totalCost = position.buyPrice * position.shares;
      const gainLoss = currentValue - totalCost;
      const gainLossPercent = totalCost > 0 ? (gainLoss / totalCost) * 100 : 0;
      const allocationPercent = totalValue > 0 ? (currentValue / totalValue) * 100 : 0;

      return {
        position,
        stock,
        currentPrice,
        currentValue,
        gainLoss,
        gainLossPercent,
        allocationPercent,
      };
    });
  });

  readonly summary = computed<PortfolioSummary>(() => {
    const positions = this.enrichedPositions();
    const totalInvested = positions.reduce((sum, p) => sum + p.position.totalCost, 0);
    const currentValue = positions.reduce((sum, p) => sum + p.currentValue, 0);
    const totalGainLoss = currentValue - totalInvested;
    const totalGainLossPercent = totalInvested > 0 ? (totalGainLoss / totalInvested) * 100 : 0;

    return {
      totalInvested,
      currentValue,
      totalGainLoss,
      totalGainLossPercent,
      positionCount: positions.length,
    };
  });

  readonly availableSymbols = computed<string[]>(() => {
    const stocks = this.stockService.stocks.value() ?? [];
    const existing = (this.positions() ?? []).map(p => p.symbol);
    return stocks.map(s => s.symbol).filter(s => !existing.includes(s));
  });

  addPosition(symbol: string, shares: number, buyPrice: number): void {
    const position = new Position({ symbol, shares, buyPrice });
    this.updateState<Position[]>(this.POSITIONS_KEY, current => [...current, position]);
  }

  removePosition(id: string): void {
    this.updateState<Position[]>(this.POSITIONS_KEY, current =>
      current.filter(p => p.id !== id)
    );
  }

  clearAll(): void {
    this.setState<Position[]>(this.POSITIONS_KEY, []);
  }
}
