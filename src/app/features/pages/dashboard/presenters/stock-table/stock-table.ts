import { Component, ChangeDetectionStrategy, input, output, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Stock } from '@features/domain/stock';

@Component({
  selector: 'app-stock-table',
  templateUrl: './stock-table.html',
  styleUrl: './stock-table.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StockTable {
  private readonly router = inject(Router);

  stocks = input.required<Stock[]>();
  toggleWatchlist = output<Stock>();

  protected onRowClick(stock: Stock): void {
    this.router.navigate(['/stock', stock.symbol]);
  }

  protected onToggle(event: Event, stock: Stock): void {
    event.stopPropagation();
    this.toggleWatchlist.emit(stock);
  }
}
