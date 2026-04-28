import { Component, ChangeDetectionStrategy, inject, input, computed, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { ComponentBase } from '@core/base/component/component-base';
import { StockService } from '@features/services/stock/stock.service';
import { DetailHeader } from './presenters/detail-header/detail-header';
import { DetailMetrics } from './presenters/detail-metrics/detail-metrics';
import { DetailRange } from './presenters/detail-range/detail-range';
import { DetailActions } from './presenters/detail-actions/detail-actions';

@Component({
  selector: 'app-stock-detail',
  imports: [DetailHeader, DetailMetrics, DetailRange, DetailActions],
  templateUrl: './stock-detail-container.html',
  styleUrl: './stock-detail-container.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StockDetailContainer extends ComponentBase implements OnInit {

  private readonly stockService = inject(StockService);
  private readonly location = inject(Location);

  /** Bound from route param :symbol via withComponentInputBinding() */
  symbol = input.required<string>();

  protected readonly stock = computed(() => {
    const sym = this.symbol();
    return sym ? this.stockService.getStockBySymbol(sym) : undefined;
  });

  protected readonly inWatchlist = computed(() => {
    const sym = this.symbol();
    return sym ? this.stockService.isInWatchlist(sym) : false;
  });

  ngOnInit(): void {
    if (!this.stockService.stocks.isLoaded()) {
      this.stockService.loadStocks();
    }
  }

  protected onBack(): void {
    this.location.back();
  }

  protected onToggleWatchlist(): void {
    const sym = this.symbol();
    if (!sym) return;

    if (this.stockService.isInWatchlist(sym)) {
      this.stockService.removeFromWatchlist(sym);
    } else {
      this.stockService.addToWatchlist(sym);
    }
  }
}
