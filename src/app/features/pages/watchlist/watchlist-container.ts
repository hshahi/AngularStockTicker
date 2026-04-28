import { Component, ChangeDetectionStrategy, inject, OnInit, computed } from '@angular/core';
import { ComponentBase } from '@core/base/component/component-base';
import { StockService } from '@features/services/stock/stock.service';
import { LoadWrapper } from '@shared/components/load-wrapper/load-wrapper';
import { WatchlistCard } from './presenters/watchlist-card/watchlist-card';
import { Stock } from '@features/domain/stock';

@Component({
  selector: 'app-watchlist',
  imports: [LoadWrapper, WatchlistCard],
  templateUrl: './watchlist-container.html',
  styleUrl: './watchlist-container.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WatchlistContainer extends ComponentBase implements OnInit {

  private readonly stockService = inject(StockService);

  protected readonly stocksData = this.stockService.stocks;
  protected readonly watchlistIds = this.stockService.watchlistIds;

  protected readonly watchlistStocks = computed(() => {
    const stocks = this.stocksData.value() ?? [];
    const ids = this.watchlistIds() ?? [];
    return stocks.filter(s => ids.includes(s.symbol));
  });

  protected readonly totalValue = computed(() =>
    this.watchlistStocks().reduce((sum, s) => sum + s.price, 0)
  );

  protected readonly totalChange = computed(() =>
    this.watchlistStocks().reduce((sum, s) => sum + s.change, 0)
  );

  ngOnInit(): void {
    if (!this.stocksData.isLoaded()) {
      this.stockService.loadStocks();
    }
  }

  protected onRemove(stock: Stock): void {
    this.stockService.removeFromWatchlist(stock.symbol);
  }
}
