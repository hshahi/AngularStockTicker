import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full',
  },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./features/pages/dashboard/dashboard-container').then(m => m.DashboardContainer),
    title: 'Dashboard — StockTicker',
  },
  {
    path: 'live-ticker',
    loadComponent: () =>
      import('./features/pages/live-ticker/live-ticker-container').then(m => m.LiveTickerContainer),
    title: 'Live Ticker — StockTicker',
  },
  {
    path: 'watchlist',
    loadComponent: () =>
      import('./features/pages/watchlist/watchlist-container').then(m => m.WatchlistContainer),
    title: 'Watchlist — StockTicker',
  },
  {
    path: 'portfolio',
    loadComponent: () =>
      import('./features/pages/portfolio/portfolio-container').then(m => m.PortfolioContainer),
    title: 'Portfolio — StockTicker',
  },
  {
    path: 'contact',
    loadComponent: () =>
      import('./features/pages/contact/contact-container').then(m => m.ContactContainer),
    title: 'Contact — StockTicker',
  },
  {
    path: 'stock/:symbol',
    loadComponent: () =>
      import('./features/pages/stock-detail/stock-detail-container').then(m => m.StockDetailContainer),
    title: 'Stock Detail — StockTicker',
  },
  {
    path: '**',
    redirectTo: 'dashboard',
  },
];
