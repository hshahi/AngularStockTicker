import { Injectable, inject, OnDestroy, signal, computed } from '@angular/core';
import { Subscription } from 'rxjs';
import { ServiceBase } from '@core/base/service/service-base';
import { StockTick, StockUpdate } from '@features/domain/stock-tick';
import { TickerConfig, DEFAULT_TICKER_CONFIG, RenderStrategy, StockCount } from '@features/domain/ticker-config';
import { DataStreamService } from '@shared/services/data-stream/data-stream.service';
import { StrategyEngine } from '@features/services/strategy/strategy-engine';

@Injectable()
export class LiveTickerService extends ServiceBase implements OnDestroy {

  private readonly dataStream = inject(DataStreamService);

  private readonly strategyEngine = new StrategyEngine();
  private tickSub: Subscription | null = null;

  // ── Reactive State ──────────────────────────────────────────────────

  private readonly CONFIG_KEY = 'live-ticker-config';
  private readonly STOCKS_KEY = 'live-ticker-stocks';

  readonly config = signal<TickerConfig>(DEFAULT_TICKER_CONFIG.clone());
  readonly stocks = signal<Map<string, StockTick>>(new Map());

  readonly isRunning = computed(() => this.config().isRunning);
  readonly stockCount = computed(() => this.config().stockCount);
  readonly dataRate = computed(() => this.config().dataRate);
  readonly strategy = computed(() => this.config().strategy);
  readonly stocksArray = computed(() => Array.from(this.stocks().values()));

  constructor() {
    super();
    this.strategyEngine.setRenderCallback((updates: Map<string, StockTick>) => {
      const current = this.stocks();
      const newStocks = new Map(current);
      for (const [symbol, tick] of updates) {
        newStocks.set(symbol, tick);
      }
      this.stocks.set(newStocks);
    });

    this.strategyEngine.setStrategy(this.config().strategy);
  }

  // ── Stream Control ──────────────────────────────────────────────────

  start(): void {
    if (this.config().isRunning) return;

    this.tickSub = this.dataStream.tick$.subscribe((updates) => {
      this.strategyEngine.process(updates);
    });

    const cfg = this.config();
    this.dataStream.start(cfg.stockCount, cfg.dataRate);
    this.config.set(new TickerConfig({ ...cfg.toJson(), isRunning: true } as Partial<TickerConfig>));
  }

  pause(): void {
    if (!this.config().isRunning) return;

    this.dataStream.pause();
    if (this.tickSub) {
      this.tickSub.unsubscribe();
      this.tickSub = null;
    }
    const cfg = this.config();
    this.config.set(new TickerConfig({ ...cfg.toJson(), isRunning: false } as Partial<TickerConfig>));
  }

  reset(): void {
    this.pause();
    this.dataStream.terminate();
    this.dataStream.resetStats();
    this.strategyEngine.reset();
    this.stocks.set(new Map());
    this.config.set(DEFAULT_TICKER_CONFIG.clone());
    this.strategyEngine.setStrategy(this.config().strategy);
  }

  // ── Configuration Changes ───────────────────────────────────────────

  setDataRate(rate: number): void {
    const cfg = this.config();
    this.config.set(new TickerConfig({ ...cfg.toJson(), dataRate: rate } as Partial<TickerConfig>));
    if (cfg.isRunning) {
      this.dataStream.setRate(rate);
    }
  }

  setStrategy(strategy: RenderStrategy): void {
    const cfg = this.config();
    this.config.set(new TickerConfig({ ...cfg.toJson(), strategy } as Partial<TickerConfig>));
    this.strategyEngine.setStrategy(strategy);
  }

  setStockCount(count: StockCount): void {
    const cfg = this.config();
    this.config.set(new TickerConfig({ ...cfg.toJson(), stockCount: count } as Partial<TickerConfig>));
    if (cfg.isRunning) {
      this.stocks.set(new Map());
      this.dataStream.setStockCount(count);
    }
  }

  // ── Cleanup ─────────────────────────────────────────────────────────

  ngOnDestroy(): void {
    this.pause();
    this.strategyEngine.destroy();
    this.dataStream.dispose();
  }
}
