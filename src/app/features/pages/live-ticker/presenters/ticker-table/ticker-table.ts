import { Component, ChangeDetectionStrategy, input, computed, signal } from '@angular/core';
import { StockTick } from '@features/domain/stock-tick';
import { TickerRow } from '../ticker-row/ticker-row';

export type ViewMode = 'table' | 'cards';

@Component({
  selector: 'app-ticker-table',
  imports: [TickerRow],
  templateUrl: './ticker-table.html',
  styleUrl: './ticker-table.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.data-view]': 'viewMode()',
  },
})
export class TickerTable {
  stocks = input.required<Map<string, StockTick>>();

  protected readonly viewMode = signal<ViewMode>('table');

  protected readonly stocksArray = computed(() =>
    Array.from(this.stocks().values())
  );

  protected readonly isEmpty = computed(() => this.stocks().size === 0);

  protected toggleView(): void {
    this.viewMode.update(m => m === 'table' ? 'cards' : 'table');
  }

  protected trackBySymbol(_index: number, tick: StockTick): string {
    return tick.symbol;
  }
}
