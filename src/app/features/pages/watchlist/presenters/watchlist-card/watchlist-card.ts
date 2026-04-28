import { Component, ChangeDetectionStrategy, input, output, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Stock } from '@features/domain/stock';

@Component({
  selector: 'app-watchlist-card',
  templateUrl: './watchlist-card.html',
  styleUrl: './watchlist-card.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WatchlistCard {
  private readonly router = inject(Router);

  stock = input.required<Stock>();
  remove = output<Stock>();

  protected onCardClick(): void {
    this.router.navigate(['/stock', this.stock().symbol]);
  }

  protected onRemove(event: Event): void {
    event.stopPropagation();
    this.remove.emit(this.stock());
  }
}
