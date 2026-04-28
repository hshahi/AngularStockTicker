import { Component, ChangeDetectionStrategy, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

export interface NewPosition {
  symbol: string;
  shares: number;
  buyPrice: number;
}

@Component({
  selector: 'app-add-position',
  imports: [FormsModule],
  templateUrl: './add-position.html',
  styleUrl: './add-position.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddPosition {
  availableSymbols = input.required<string[]>();
  addPosition = output<NewPosition>();

  protected readonly selectedSymbol = signal('');
  protected readonly shares = signal<number | null>(null);
  protected readonly buyPrice = signal<number | null>(null);
  protected readonly showForm = signal(false);

  protected get isValid(): boolean {
    return (
      this.selectedSymbol() !== '' &&
      (this.shares() ?? 0) > 0 &&
      (this.buyPrice() ?? 0) > 0
    );
  }

  protected onToggleForm(): void {
    this.showForm.set(!this.showForm());
    if (!this.showForm()) {
      this.resetForm();
    }
  }

  protected onSubmit(): void {
    if (!this.isValid) return;

    this.addPosition.emit({
      symbol: this.selectedSymbol(),
      shares: this.shares()!,
      buyPrice: this.buyPrice()!,
    });

    this.resetForm();
    this.showForm.set(false);
  }

  protected onSymbolChange(value: string): void {
    this.selectedSymbol.set(value);
  }

  protected onSharesChange(value: string): void {
    const num = parseFloat(value);
    this.shares.set(isNaN(num) ? null : num);
  }

  protected onBuyPriceChange(value: string): void {
    const num = parseFloat(value);
    this.buyPrice.set(isNaN(num) ? null : num);
  }

  private resetForm(): void {
    this.selectedSymbol.set('');
    this.shares.set(null);
    this.buyPrice.set(null);
  }
}
