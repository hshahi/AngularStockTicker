# Feature 1: Stock Detail Page (Master-Detail)

## Overview

Add a **Stock Detail** page at `/stock/:symbol` that displays comprehensive information about a single stock. Clicking any stock row in the Dashboard table or any Watchlist card navigates to this detail view. This implements the classic **master-detail** pattern.

## Architecture

```mermaid
flowchart TD
    A[Dashboard StockTable] -->|click row| B[Router: /stock/:symbol]
    C[Watchlist Card] -->|click card| B
    B --> D[StockDetailContainer]
    D --> E[StockService.getStockBySymbol]
    D --> F[StockDetailHeader presenter]
    D --> G[StockDetailMetrics presenter]
    D --> H[StockDetailRange presenter]
    D --> I[StockDetailActions presenter]
```

## File Structure

```
src/app/features/stock-detail/
├── stock-detail-container.ts          # Smart container
├── stock-detail-container.html
├── stock-detail-container.css
└── presenters/
    ├── detail-header/
    │   ├── detail-header.ts           # Symbol, name, price, change badge
    │   ├── detail-header.html
    │   └── detail-header.css
    ├── detail-metrics/
    │   ├── detail-metrics.ts          # Key metrics grid
    │   ├── detail-metrics.html
    │   └── detail-metrics.css
    ├── detail-range/
    │   ├── detail-range.ts            # 52-week high/low visual range bar
    │   ├── detail-range.html
    │   └── detail-range.css
    └── detail-actions/
        ├── detail-actions.ts          # Watchlist toggle + back button
        ├── detail-actions.html
        └── detail-actions.css
```

## Detailed Steps

### Step 1 — Add `getStockBySymbol` to StockService

Add a method to `StockService` that returns a single `Stock` by symbol from the already-loaded stocks array:

```ts
getStockBySymbol(symbol: string): Stock | undefined {
  const stocks = this.stocks.value() ?? [];
  return stocks.find(s => s.symbol === symbol);
}
```

### Step 2 — Create the Domain Presenter Components

**DetailHeader** — Displays:
- Stock symbol as a large badge
- Full company name
- Current price in large font
- Change amount + percentage with gain/loss coloring

**DetailMetrics** — A 2×3 or 3×2 grid showing:
- Volume (formatted)
- Market Cap (formatted)
- Sector
- 52W High
- 52W Low
- Day Change %

**DetailRange** — A visual horizontal bar showing:
- The 52-week low on the left
- The 52-week high on the right
- A marker/dot showing where the current price sits within that range
- Percentage position label

**DetailActions** — Action buttons:
- Back to previous page (using `Location.back()`)
- Add/Remove from Watchlist toggle (star icon, filled if in watchlist)

### Step 3 — Create the StockDetailContainer

Smart container that:
- Reads `:symbol` from the route using `input()` (Angular 19 route input binding)
- Calls `StockService.loadStocks()` if not already loaded
- Computes the stock from the symbol
- Handles the "stock not found" case with a friendly message
- Delegates to presenter components

### Step 4 — Add the Route

Add to `app.routes.ts`:

```ts
{
  path: 'stock/:symbol',
  loadComponent: () =>
    import('./features/stock-detail/stock-detail-container').then(m => m.StockDetailContainer),
  title: 'Stock Detail — StockTicker',
}
```

### Step 5 — Make Dashboard Rows Clickable

Update `stock-table.html` to:
- Make each row clickable (wrap symbol/name in a `routerLink` or make the entire row navigate)
- Add a `routerLink` to `/stock/{{stock.symbol}}`
- Add hover cursor styling
- Keep the watchlist toggle button as a separate click target (stopPropagation)

### Step 6 — Make Watchlist Cards Clickable

Update `watchlist-card.html` to:
- Make the card body clickable, navigating to `/stock/{{stock.symbol}}`
- Keep the remove button as a separate click target (stopPropagation)

### Step 7 — Style Everything

- Follow existing BEM naming conventions (e.g., `detail-header__symbol`)
- Use existing CSS custom properties for theming (gain/loss colors, surfaces, borders)
- Responsive layout: stack vertically on mobile, grid on desktop
- Match the visual style of existing dashboard and watchlist pages

## Component Interaction Diagram

```mermaid
sequenceDiagram
    participant User
    participant DashboardTable
    participant Router
    participant StockDetailContainer
    participant StockService
    participant Presenters

    User->>DashboardTable: Clicks stock row AAPL
    DashboardTable->>Router: Navigate to /stock/AAPL
    Router->>StockDetailContainer: Activate with symbol=AAPL
    StockDetailContainer->>StockService: loadStocks if needed
    StockDetailContainer->>StockService: getStockBySymbol AAPL
    StockService-->>StockDetailContainer: Stock object
    StockDetailContainer->>Presenters: Pass stock data via inputs
    Presenters-->>User: Render detail view
    User->>Presenters: Click watchlist toggle
    Presenters->>StockDetailContainer: toggleWatchlist event
    StockDetailContainer->>StockService: addToWatchlist/removeFromWatchlist
    User->>Presenters: Click back button
    Presenters->>StockDetailContainer: back event
    StockDetailContainer->>Router: Navigate back
```

## What This Does NOT Include (future features)

- No price history chart (could be Feature 5)
- No real API calls (stays with mock data)
- No new nav link in header (detail is accessed via drill-down only)
- No route resolver/guard (keeps it simple; container handles loading)
