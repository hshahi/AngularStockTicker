import { Component, ChangeDetectionStrategy, input, output, computed, signal } from '@angular/core';
import { Stock } from '@features/domain/stock';

export interface SectorSummary {
  readonly sector: string;
  readonly stockCount: number;
  readonly avgChangePercent: number;
  readonly totalMarketCap: number;
  readonly symbols: string[];
  readonly formattedMarketCap: string;
}

@Component({
  selector: 'app-sector-breakdown',
  templateUrl: './sector-breakdown.html',
  styleUrl: './sector-breakdown.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SectorBreakdown {
  stocks = input.required<Stock[]>();
  activeSector = input<string | null>(null);
  sectorSelect = output<string | null>();

  protected readonly expandedSector = signal<string | null>(null);

  protected readonly sectors = computed<SectorSummary[]>(() => {
    const stocks = this.stocks();
    const sectorMap = new Map<string, Stock[]>();

    for (const stock of stocks) {
      const existing = sectorMap.get(stock.sector) ?? [];
      existing.push(stock);
      sectorMap.set(stock.sector, existing);
    }

    return Array.from(sectorMap.entries())
      .map(([sector, sectorStocks]) => {
        const totalMarketCap = sectorStocks.reduce((sum, s) => sum + s.marketCap, 0);
        const avgChangePercent = sectorStocks.reduce((sum, s) => sum + s.changePercent, 0) / sectorStocks.length;

        return {
          sector,
          stockCount: sectorStocks.length,
          avgChangePercent,
          totalMarketCap,
          symbols: sectorStocks.map(s => s.symbol),
          formattedMarketCap: this.formatMarketCap(totalMarketCap),
        };
      })
      .sort((a, b) => b.totalMarketCap - a.totalMarketCap);
  });

  protected onSectorClick(sector: string): void {
    const current = this.activeSector();
    this.sectorSelect.emit(current === sector ? null : sector);
  }

  protected onToggleExpand(event: Event, sector: string): void {
    event.stopPropagation();
    this.expandedSector.set(this.expandedSector() === sector ? null : sector);
  }

  protected isExpanded(sector: string): boolean {
    return this.expandedSector() === sector;
  }

  protected isActive(sector: string): boolean {
    return this.activeSector() === sector;
  }

  private formatMarketCap(value: number): string {
    if (value >= 1_000_000_000_000) return `$${(value / 1_000_000_000_000).toFixed(2)}T`;
    if (value >= 1_000_000_000) return `$${(value / 1_000_000_000).toFixed(2)}B`;
    if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(2)}M`;
    return `$${value.toFixed(0)}`;
  }
}
