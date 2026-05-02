import { Injectable } from '@angular/core';
import { ServiceBase } from '@core/base/service/service-base';
import { HttpData } from '@core/services/http-data/http-data';
import { Stock, StockList } from '@features/domain/stock';

@Injectable({ providedIn: 'root' })
export class StockService extends ServiceBase {

  private readonly STATE_KEY = 'stocks';
  private readonly WATCHLIST_KEY = 'watchlist';

  readonly stocks = new HttpData<Stock[]>(this.injector, {
    url: '/api/stocks',
    defaultValue: [],
    parse: (raw) => (raw as Partial<Stock>[]).map(s => new Stock(s)),
  });

  readonly watchlistIds = this.getState<string[]>(this.WATCHLIST_KEY);

  constructor() {
    super();
    // Initialize watchlist state
    this.setState<string[]>(this.WATCHLIST_KEY, ['AAPL', 'MSFT', 'NVDA', 'GOOGL']);
  }

  loadStocks(): void {
    this.stocks.load();
  }

  addToWatchlist(symbol: string): void {
    this.updateState<string[]>(this.WATCHLIST_KEY, current => {
      if (current.includes(symbol)) return current;
      return [...current, symbol];
    });
  }

  removeFromWatchlist(symbol: string): void {
    this.updateState<string[]>(this.WATCHLIST_KEY, current =>
      current.filter(s => s !== symbol)
    );
  }

  isInWatchlist(symbol: string): boolean {
    const ids = this.watchlistIds();
    return ids ? ids.includes(symbol) : false;
  }

  getStockBySymbol(symbol: string): Stock | undefined {
    const stocks = this.stocks.value() ?? [];
    return stocks.find(s => s.symbol === symbol);
  }
}
