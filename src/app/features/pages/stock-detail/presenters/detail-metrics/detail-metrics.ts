import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { Stock } from '@features/domain/stock';

@Component({
  selector: 'app-detail-metrics',
  templateUrl: './detail-metrics.html',
  styleUrl: './detail-metrics.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DetailMetrics {
  stock = input.required<Stock>();
}
