import { Component, ChangeDetectionStrategy, inject, OnInit } from '@angular/core';
import { ComponentBase } from '@core/base/component/component-base';
import { StockService } from '@features/services/stock/stock.service';
import { PortfolioService } from '@features/services/portfolio/portfolio.service';
import { PortfolioSummaryComponent } from './presenters/portfolio-summary/portfolio-summary';
import { PositionsTable } from './presenters/positions-table/positions-table';
import { AddPosition, NewPosition } from './presenters/add-position/add-position';

@Component({
  selector: 'app-portfolio',
  imports: [PortfolioSummaryComponent, PositionsTable, AddPosition],
  providers: [PortfolioService],
  templateUrl: './portfolio-container.html',
  styleUrl: './portfolio-container.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PortfolioContainer extends ComponentBase implements OnInit {

  private readonly stockService = inject(StockService);
  private readonly portfolioService = inject(PortfolioService);

  protected readonly summary = this.portfolioService.summary;
  protected readonly positions = this.portfolioService.enrichedPositions;
  protected readonly availableSymbols = this.portfolioService.availableSymbols;

  ngOnInit(): void {
    if (!this.stockService.stocks.isLoaded()) {
      this.stockService.loadStocks();
    }
  }

  protected onAddPosition(data: NewPosition): void {
    this.portfolioService.addPosition(data.symbol, data.shares, data.buyPrice);
  }

  protected onRemovePosition(id: string): void {
    this.portfolioService.removePosition(id);
  }

  protected onClearAll(): void {
    this.portfolioService.clearAll();
  }
}
