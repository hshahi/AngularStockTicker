import { Component, ChangeDetectionStrategy, inject, OnDestroy } from '@angular/core';
import { ComponentBase } from '@core/base/component/component-base';
import { LiveTickerService } from '@features/services/live-ticker/live-ticker.service';
import { DataStreamService } from '@shared/services/data-stream/data-stream.service';
import { RenderStrategy, StockCount } from '@features/domain/ticker-config';
import { ControlPanel } from './presenters/control-panel/control-panel';
import { TickerTable } from './presenters/ticker-table/ticker-table';

@Component({
  selector: 'app-live-ticker',
  imports: [ControlPanel, TickerTable],
  providers: [LiveTickerService, DataStreamService],
  templateUrl: './live-ticker-container.html',
  styleUrl: './live-ticker-container.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LiveTickerContainer extends ComponentBase implements OnDestroy {

  private readonly tickerService = inject(LiveTickerService);

  protected readonly config = this.tickerService.config;
  protected readonly stocks = this.tickerService.stocks;
  protected readonly isRunning = this.tickerService.isRunning;

  // ── Control Panel Handlers ──────────────────────────────────────────

  protected onRateChange(rate: number): void {
    this.tickerService.setDataRate(rate);
  }

  protected onStrategyChange(strategy: RenderStrategy): void {
    this.tickerService.setStrategy(strategy);
  }

  protected onStockCountChange(count: StockCount): void {
    this.tickerService.setStockCount(count);
  }

  protected onStart(): void {
    this.tickerService.start();
  }

  protected onPause(): void {
    this.tickerService.pause();
  }

  protected onReset(): void {
    this.tickerService.reset();
  }

  ngOnDestroy(): void {
    this.tickerService.pause();
  }
}
