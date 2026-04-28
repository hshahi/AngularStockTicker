import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { Stock } from '@features/domain/stock';

@Component({
  selector: 'app-detail-header',
  templateUrl: './detail-header.html',
  styleUrl: './detail-header.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DetailHeader {
  stock = input.required<Stock>();
}
