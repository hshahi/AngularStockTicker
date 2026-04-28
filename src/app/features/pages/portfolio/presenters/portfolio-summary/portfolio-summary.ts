import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { PortfolioSummary } from '@features/services/portfolio/portfolio.service';

@Component({
  selector: 'app-portfolio-summary',
  templateUrl: './portfolio-summary.html',
  styleUrl: './portfolio-summary.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PortfolioSummaryComponent {
  summary = input.required<PortfolioSummary>();
}
