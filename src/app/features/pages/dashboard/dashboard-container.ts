import { Component, ChangeDetectionStrategy, inject, OnInit, computed, signal } from '@angular/core';
import { ComponentBase } from '@core/base/component/component-base';
import { StockService } from '@features/services/stock/stock.service';
import { LoadWrapper } from '@shared/components/load-wrapper/load-wrapper';
import { MarketSummary } from './presenters/market-summary/market-summary';
import { StockTable } from './presenters/stock-table/stock-table';
import { SectorBreakdown } from './presenters/sector-breakdown/sector-breakdown';
import { Stock } from '@features/domain/stock';

@Component({
  selector: 'app-dashboard',
  imports: [LoadWrapper, MarketSummary, StockTable, SectorBreakdown],
  templateUrl: './dashboard-container.html',
  styleUrl: './dashboard-container.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardContainer extends ComponentBase implements OnInit {

  private readonly stockService = inject(StockService);

  protected readonly stocksData = this.stockService.stocks;

  protected readonly activeSector = signal<string | null>(null);

  protected readonly gainers = computed(() => {
    const stocks = this.stocksData.value() ?? [];
    return stocks.filter(s => s.change > 0).sort((a, b) => b.changePercent - a.changePercent).slice(0, 5);
  });

  protected readonly losers = computed(() => {
    const stocks = this.stocksData.value() ?? [];
    return stocks.filter(s => s.change < 0).sort((a, b) => a.changePercent - b.changePercent).slice(0, 5);
  });

  protected readonly totalMarketCap = computed(() => {
    const stocks = this.stocksData.value() ?? [];
    return stocks.reduce((sum, s) => sum + s.marketCap, 0);
  });

  protected readonly stockCount = computed(() => (this.stocksData.value() ?? []).length);

  protected readonly filteredStocks = computed(() => {
    const stocks = this.stocksData.value() ?? [];
    const sector = this.activeSector();
    if (!sector) return stocks;
    return stocks.filter(s => s.sector === sector);
  });

  protected readonly tableTitle = computed(() => {
    const sector = this.activeSector();
    return sector ? `${sector} Stocks` : 'All Stocks';
  });

  ngOnInit(): void {
    if (!this.stockService.stocks.isLoaded()) {
      this.stockService.loadStocks();
    }
  }

  protected onToggleWatchlist(stock: Stock): void {
    if (this.stockService.isInWatchlist(stock.symbol)) {
      this.stockService.removeFromWatchlist(stock.symbol);
    } else {
      this.stockService.addToWatchlist(stock.symbol);
    }
  }

  protected onSectorSelect(sector: string | null): void {
    this.activeSector.set(sector);
  }

  protected isInWatchlist(symbol: string): boolean {
    return this.stockService.isInWatchlist(symbol);
  }
}
