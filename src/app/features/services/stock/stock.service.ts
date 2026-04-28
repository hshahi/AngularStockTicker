import { Injectable } from '@angular/core';
import { ServiceBase } from '@core/base/service/service-base';
import { HttpData } from '@core/services/http-data/http-data';
import { Stock, StockList } from '@features/domain/stock';

/** Mock data for demonstration — in production, these would be real API endpoints */
const MOCK_STOCKS: Partial<Stock>[] = [
  { id: 'AAPL',  symbol: 'AAPL',  name: 'Apple Inc.',           price: 189.84, change: 2.34,  changePercent: 1.25,  volume: 54_320_000, marketCap: 2_950_000_000_000, high52w: 199.62, low52w: 143.90, sector: 'Technology' },
  { id: 'MSFT',  symbol: 'MSFT',  name: 'Microsoft Corp.',      price: 425.52, change: -1.23, changePercent: -0.29, volume: 22_180_000, marketCap: 3_160_000_000_000, high52w: 430.82, low52w: 309.45, sector: 'Technology' },
  { id: 'GOOGL', symbol: 'GOOGL', name: 'Alphabet Inc.',        price: 175.98, change: 3.45,  changePercent: 2.00,  volume: 28_450_000, marketCap: 2_180_000_000_000, high52w: 180.40, low52w: 120.21, sector: 'Technology' },
  { id: 'AMZN',  symbol: 'AMZN',  name: 'Amazon.com Inc.',      price: 185.63, change: -0.87, changePercent: -0.47, volume: 45_670_000, marketCap: 1_930_000_000_000, high52w: 191.70, low52w: 118.35, sector: 'Consumer Cyclical' },
  { id: 'NVDA',  symbol: 'NVDA',  name: 'NVIDIA Corp.',         price: 875.28, change: 12.56, changePercent: 1.46,  volume: 41_230_000, marketCap: 2_160_000_000_000, high52w: 974.00, low52w: 373.56, sector: 'Technology' },
  { id: 'META',  symbol: 'META',  name: 'Meta Platforms Inc.',   price: 505.75, change: 8.92,  changePercent: 1.79,  volume: 18_920_000, marketCap: 1_290_000_000_000, high52w: 531.49, low52w: 274.38, sector: 'Technology' },
  { id: 'TSLA',  symbol: 'TSLA',  name: 'Tesla Inc.',           price: 175.21, change: -4.32, changePercent: -2.41, volume: 98_450_000, marketCap: 558_000_000_000,   high52w: 299.29, low52w: 138.80, sector: 'Consumer Cyclical' },
  { id: 'JPM',   symbol: 'JPM',   name: 'JPMorgan Chase & Co.', price: 198.47, change: 1.15,  changePercent: 0.58,  volume: 9_870_000,  marketCap: 571_000_000_000,   high52w: 205.88, low52w: 144.34, sector: 'Financial Services' },
  { id: 'V',     symbol: 'V',     name: 'Visa Inc.',            price: 281.34, change: 0.67,  changePercent: 0.24,  volume: 7_340_000,  marketCap: 577_000_000_000,   high52w: 290.96, low52w: 227.79, sector: 'Financial Services' },
  { id: 'JNJ',   symbol: 'JNJ',   name: 'Johnson & Johnson',   price: 156.82, change: -0.45, changePercent: -0.29, volume: 6_120_000,  marketCap: 378_000_000_000,   high52w: 168.85, low52w: 143.13, sector: 'Healthcare' },
  { id: 'WMT',   symbol: 'WMT',   name: 'Walmart Inc.',        price: 168.53, change: 1.89,  changePercent: 1.13,  volume: 8_560_000,  marketCap: 453_000_000_000,   high52w: 173.39, low52w: 145.69, sector: 'Consumer Defensive' },
  { id: 'PG',    symbol: 'PG',    name: 'Procter & Gamble Co.', price: 162.45, change: -0.23, changePercent: -0.14, volume: 5_890_000,  marketCap: 383_000_000_000,   high52w: 171.03, low52w: 141.45, sector: 'Consumer Defensive' },
];

@Injectable({ providedIn: 'root' })
export class StockService extends ServiceBase {

  private readonly STATE_KEY = 'stocks';
  private readonly WATCHLIST_KEY = 'watchlist';

  readonly stocks = new HttpData<Stock[]>(this.injector, {
    url: '/api/stocks',
    defaultValue: [],
  });

  readonly watchlistIds = this.getState<string[]>(this.WATCHLIST_KEY);

  constructor() {
    super();
    // Initialize watchlist state
    this.setState<string[]>(this.WATCHLIST_KEY, ['AAPL', 'MSFT', 'NVDA', 'GOOGL']);
  }

  loadStocks(): void {
    // Mock: set local data directly since we don't have a real API
    this.stocks.set(MOCK_STOCKS.map(s => new Stock(s)));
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
