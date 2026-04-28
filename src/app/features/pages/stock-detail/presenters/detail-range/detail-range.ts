import { Component, ChangeDetectionStrategy, input, computed } from '@angular/core';
import { Stock } from '@features/domain/stock';

@Component({
  selector: 'app-detail-range',
  templateUrl: './detail-range.html',
  styleUrl: './detail-range.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DetailRange {
  stock = input.required<Stock>();

  protected readonly rangePercent = computed(() => {
    const s = this.stock();
    const range = s.high52w - s.low52w;
    if (range <= 0) return 50;
    return Math.min(100, Math.max(0, ((s.price - s.low52w) / range) * 100));
  });

  protected readonly rangeLabel = computed(() => {
    return `${this.rangePercent().toFixed(0)}% of 52W range`;
  });

  /** Tooltip alignment class to prevent overflow at edges */
  protected readonly tooltipAlign = computed(() => {
    const pct = this.rangePercent();
    if (pct < 15) return 'range__marker-price--left';
    if (pct > 85) return 'range__marker-price--right';
    return '';
  });
}
