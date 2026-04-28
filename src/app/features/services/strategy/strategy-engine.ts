import { StockTick, StockUpdate } from '@features/domain/stock-tick';
import { RenderStrategy } from '@features/domain/ticker-config';
import { BaseStrategy, RenderCallback } from './base-strategy';
import { CircularBufferStrategy } from './circular-buffer-strategy';
import { RafBatchStrategy } from './raf-batch-strategy';
import { RxjsSamplingStrategy } from './rxjs-sampling-strategy';

export class StrategyEngine {

  private activeStrategy:    BaseStrategy | null = null;
  private currentStrategyId: RenderStrategy | null = null;
  private renderCallback:    RenderCallback | null = null;

  setRenderCallback(callback: RenderCallback): void {
    this.renderCallback = callback;
    if (this.activeStrategy) {
      this.activeStrategy.setRenderCallback(callback);
    }
  }

  private createStrategy(id: RenderStrategy): BaseStrategy {
    switch (id) {
      case 'circular':
        return new CircularBufferStrategy();
      case 'raf-batch':
        return new RafBatchStrategy();
      case 'rxjs-sampling':
        return new RxjsSamplingStrategy();
      default:
        throw new Error(`Unknown strategy: ${id}`);
    }
  }

  setStrategy(id: RenderStrategy): void {
    if (this.currentStrategyId === id && this.activeStrategy) {
      return;
    }

    if (this.activeStrategy) {
      this.activeStrategy.destroy();
    }

    this.activeStrategy = this.createStrategy(id);
    this.currentStrategyId = id;

    if (this.renderCallback) {
      this.activeStrategy.setRenderCallback(this.renderCallback);
    }
  }

  process(updates: StockUpdate[]): void {
    if (this.activeStrategy) {
      this.activeStrategy.process(updates);
    }
  }

  get renderCount(): number {
    return this.activeStrategy?.renderCount ?? 0;
  }

  get currentStrategy(): RenderStrategy | null {
    return this.currentStrategyId;
  }

  reset(): void {
    if (this.activeStrategy) {
      this.activeStrategy.reset();
    }
  }

  destroy(): void {
    if (this.activeStrategy) {
      this.activeStrategy.destroy();
      this.activeStrategy = null;
    }
    this.currentStrategyId = null;
  }
}
