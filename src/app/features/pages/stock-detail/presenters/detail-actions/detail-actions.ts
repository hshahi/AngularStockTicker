import { Component, ChangeDetectionStrategy, input, output } from '@angular/core';

@Component({
  selector: 'app-detail-actions',
  templateUrl: './detail-actions.html',
  styleUrl: './detail-actions.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DetailActions {
  isInWatchlist = input.required<boolean>();
  back = output<void>();
  toggleWatchlist = output<void>();

  protected onBack(): void {
    this.back.emit();
  }

  protected onToggleWatchlist(): void {
    this.toggleWatchlist.emit();
  }
}
