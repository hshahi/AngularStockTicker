import { Component, ChangeDetectionStrategy, input, computed, effect, signal } from '@angular/core';
import { StockTick } from '@features/domain/stock-tick';

@Component({
  selector: 'app-ticker-row',
  templateUrl: './ticker-row.html',
  styleUrl: './ticker-row.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.ticker-row--up]': 'isUp()',
    '[class.ticker-row--down]': 'isDown()',
    '[class.ticker-row--unchanged]': 'isUnchanged()',
    '[class.ticker-row--flash-up]': 'flashUp()',
    '[class.ticker-row--flash-down]': 'flashDown()',
  },
})
export class TickerRow {
  data = input.required<StockTick>();

  protected readonly isUp = computed(() => this.data().direction === 'up');
  protected readonly isDown = computed(() => this.data().direction === 'down');
  protected readonly isUnchanged = computed(() => this.data().direction === 'unchanged');

  protected readonly flashUp = signal(false);
  protected readonly flashDown = signal(false);

  private flashTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    effect(() => {
      const tick = this.data();
      // Trigger flash animation on data change
      if (tick.direction === 'up') {
        this.flashUp.set(true);
        this.flashDown.set(false);
      } else if (tick.direction === 'down') {
        this.flashDown.set(true);
        this.flashUp.set(false);
      }

      if (this.flashTimer) clearTimeout(this.flashTimer);
      this.flashTimer = setTimeout(() => {
        this.flashUp.set(false);
        this.flashDown.set(false);
      }, 400);
    });
  }
}
