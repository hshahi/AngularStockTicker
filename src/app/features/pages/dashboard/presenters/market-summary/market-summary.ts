import { Component, ChangeDetectionStrategy, input } from '@angular/core';

@Component({
  selector: 'app-market-summary',
  templateUrl: './market-summary.html',
  styleUrl: './market-summary.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MarketSummary {
  totalStocks = input.required<number>();
  totalMarketCap = input.required<number>();
  gainersCount = input.required<number>();
  losersCount = input.required<number>();

  protected formatMarketCap(value: number): string {
    if (value >= 1_000_000_000_000) return `$${(value / 1_000_000_000_000).toFixed(2)}T`;
    if (value >= 1_000_000_000) return `$${(value / 1_000_000_000).toFixed(2)}B`;
    return `$${(value / 1_000_000).toFixed(2)}M`;
  }
}
