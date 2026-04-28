import { Component, ChangeDetectionStrategy, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RenderStrategy, StockCount, STRATEGIES, STOCK_COUNT_OPTIONS } from '@features/domain/ticker-config';

@Component({
  selector: 'app-control-panel',
  imports: [FormsModule],
  templateUrl: './control-panel.html',
  styleUrl: './control-panel.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ControlPanel {

  // ── Inputs ──────────────────────────────────────────────────────────
  dataRate = input.required<number>();
  strategy = input.required<RenderStrategy>();
  stockCount = input.required<StockCount>();
  isRunning = input.required<boolean>();

  // ── Outputs ─────────────────────────────────────────────────────────
  rateChange = output<number>();
  strategyChange = output<RenderStrategy>();
  stockCountChange = output<StockCount>();
  streamStart = output<void>();
  streamPause = output<void>();
  streamReset = output<void>();

  // ── Template Data ───────────────────────────────────────────────────
  protected readonly strategies = STRATEGIES;
  protected readonly stockCountOptions = STOCK_COUNT_OPTIONS;

  // ── Slider Helpers ──────────────────────────────────────────────────

  protected get sliderValue(): number {
    return this.rateToSlider(this.dataRate());
  }

  protected onSliderInput(event: Event): void {
    const slider = event.target as HTMLInputElement;
    const rate = this.sliderToRate(Number(slider.value));
    this.rateChange.emit(rate);
  }

  protected formatRate(rate: number): string {
    if (rate >= 1000) return `${(rate / 1000).toFixed(1)}K/sec`;
    return `${rate}/sec`;
  }

  protected onStrategySelect(strategyId: RenderStrategy): void {
    this.strategyChange.emit(strategyId);
  }

  protected onStockCountSelect(count: StockCount): void {
    this.stockCountChange.emit(count);
  }

  protected onStart(): void {
    this.streamStart.emit();
  }

  protected onPause(): void {
    this.streamPause.emit();
  }

  protected onReset(): void {
    this.streamReset.emit();
  }

  // ── Private Helpers ─────────────────────────────────────────────────

  private sliderToRate(sliderValue: number): number {
    const minLog = Math.log10(1);
    const maxLog = Math.log10(10000);
    const log = minLog + (sliderValue / 100) * (maxLog - minLog);
    return Math.round(Math.pow(10, log));
  }

  private rateToSlider(rate: number): number {
    const minLog = Math.log10(1);
    const maxLog = Math.log10(10000);
    const log = Math.log10(Math.max(1, rate));
    return Math.round(((log - minLog) / (maxLog - minLog)) * 100);
  }
}
