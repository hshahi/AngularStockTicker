import { Component, ChangeDetectionStrategy, input, output, signal } from '@angular/core';
import { PortfolioPosition } from '@features/services/portfolio/portfolio.service';

export type ViewMode = 'table' | 'cards';

@Component({
  selector: 'app-positions-table',
  templateUrl: './positions-table.html',
  styleUrl: './positions-table.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.data-view]': 'viewMode()',
  },
})
export class PositionsTable {
  positions = input.required<PortfolioPosition[]>();
  removePosition = output<string>();

  protected readonly viewMode = signal<ViewMode>('table');

  protected toggleView(): void {
    this.viewMode.update(m => m === 'table' ? 'cards' : 'table');
  }

  protected onRemove(event: Event, id: string): void {
    event.stopPropagation();
    this.removePosition.emit(id);
  }
}
