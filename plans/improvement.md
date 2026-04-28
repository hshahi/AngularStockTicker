# Architecture Improvement Plan

## Current Architecture Summary

The application is built on a well-structured core/shared foundation:

| Layer | What Exists |
|---|---|
| **Core / Base Classes** | `ComponentBase`, `ServiceBase`, `Domain`, `DomainList` |
| **Core / Services** | `StateHub` (events + state), `HttpData` (resource API), `HttpClientData` (HttpClient API) |
| **Shared / Services** | `ErrorService`, `ThemeService`, `DataStreamService` |
| **Shared / Components** | `LoadWrapper`, `ErrorToast`, `Header`, `Footer` |
| **Shared / Infrastructure** | `GlobalErrorHandler`, `errorInterceptor` |
| **Shared / Workers** | `stock-data.worker.ts` |

---

## Part 1: Complete Component Responsibility Catalogue

A component in this architecture can have the following fundamental responsibilities. The first 7 are already explicitly supported; the rest are identified as additional patterns.

### Data Communication

| # | Responsibility | Current Support | Notes |
|---|---|---|---|
| 1 | **Load data from backend** | ✅ `HttpData`, `HttpClientData` | Signal-based, with status tracking |
| 2 | **Save data to backend** | ✅ `HttpClientData.post/put/patch` | Mutation methods available |
| 3 | **Receive data from parent** | ✅ Angular `input()` signals | Type-safe, required/optional |
| 4 | **Send data to parent** | ✅ Angular `output()` signals | Event emitter pattern |
| 5 | **Publish message to other components** | ✅ `StateHub.publish()` via `ComponentBase` | Ephemeral fire-and-forget |
| 6 | **Subscribe to messages from other components** | ✅ `StateHub.subscribe()` via `ComponentBase` | Auto-cleanup via `DestroyRef` |
| 7 | **Offload heavy computation to a worker thread** | ✅ Web Worker + `DataStreamService` | Manual worker management |
| 8 | **Read/react to shared persistent state** | ✅ `StateHub.getState()`/`select()` via `ComponentBase` | Distinct from ephemeral pub/sub |
| 9 | **Write to shared persistent state** | ✅ `StateHub.setState()`/`patchState()` via `ComponentBase` | Available in both components and services |
| 10 | **Transform/derive data for display** | ✅ `computed()` signals | Used extensively in containers |
| 11 | **Manage local UI state** | ✅ `signal()` | Dropdowns, filters, toggles, etc. |
| 12 | **Navigate / change application context** | ✅ Angular Router | Route changes, back navigation |
| 13 | **Collect and validate user input** | ⚠️ No base-level support | Forms, search, filters — handled ad-hoc |
| 14 | **Control visual presentation** | ⚠️ Partial (`ThemeService`) | No animation, transition, or layout abstractions |
| 15 | **Handle errors and display feedback** | ✅ `ErrorService` + `ErrorToast` | Centralized error pipeline |

---

## Part 2: Angular-Specific Improvements

These are improvements that leverage Angular's ecosystem and conventions.

### 2.1 Route Guards

**Problem:** No route protection exists. All routes in `app.routes.ts` are publicly accessible.

**Suggestion:** Add `core/guards/` with:
- `authGuard` — redirect unauthenticated users to login
- `unsavedChangesGuard` — confirm before leaving a page with unsaved form data
- `roleGuard` — restrict routes based on user roles/permissions

### 2.2 Shared Pipes

**Problem:** Components format numbers, currencies, and percentages in templates without reusable pipes.

**Suggestion:** Add `shared/pipes/` with:
- `compactNumber` — format 2,950,000,000,000 as "2.95T"
- `priceChange` — format +2.34 as "+$2.34" with color class
- `percentFormat` — format 1.25 as "+1.25%"
- `relativeTime` — format timestamps as "2 min ago"

### 2.3 Shared Directives

**Problem:** No reusable behavioral directives exist.

**Suggestion:** Add `shared/directives/` with:
- `clickOutside` — close dropdowns/modals when clicking outside
- `longPress` — detect long press for mobile interactions
- `intersection` — lazy-load content when scrolled into view
- `autofocus` — focus an input when a component appears
- `permission` — show/hide elements based on user permissions

### 2.4 Environment / Configuration Service

**Problem:** API URLs are hardcoded (e.g., `'/api/stocks'` in `StockService`).

**Suggestion:** Add `core/services/config/` with:
- Environment-aware configuration (dev/staging/prod)
- Feature flags
- Runtime configuration loading (fetch config from server at startup)

### 2.5 Logging Service

**Problem:** `console.error`, `console.warn` scattered across `GlobalErrorHandler`, `StateHub`, `DataStreamService`.

**Suggestion:** Add `core/services/logger/` with:
- Configurable log levels (debug, info, warn, error)
- Structured log format
- Pluggable transports (console in dev, remote service in prod)
- Correlation IDs for tracing

### 2.6 Notification / Toast Service (Beyond Errors)

**Problem:** `ErrorService` only handles errors. No way to show success, info, or warning toasts.

**Suggestion:** Generalize `ErrorService` into a `NotificationService` with:
- Multiple severity levels (success, info, warning, error)
- Configurable auto-dismiss duration per severity
- Action buttons on notifications (e.g., "Undo")
- Queue management (don't stack 20 toasts)

### 2.7 Confirmation / Dialog Service

**Problem:** No shared mechanism for "Are you sure?" dialogs.

**Suggestion:** Add `shared/services/dialog/` with:
- `confirm(title, message)` → returns `Promise<boolean>`
- `alert(title, message)` → returns `Promise<void>`
- `prompt(title, message, defaultValue)` → returns `Promise<string | null>`
- Custom dialog support via template projection

### 2.8 Responsive / Breakpoint Service

**Problem:** No reactive way to respond to viewport size changes.

**Suggestion:** Add `shared/services/breakpoint/` with:
- Reactive signals: `isMobile`, `isTablet`, `isDesktop`
- Current breakpoint signal: `'xs' | 'sm' | 'md' | 'lg' | 'xl'`
- Uses `matchMedia` like `ThemeService` already does for dark mode

### 2.9 Local Storage / Persistence Abstraction

**Problem:** `ThemeService` accesses `localStorage` directly. No shared abstraction.

**Suggestion:** Add `shared/services/storage/` with:
- `get<T>(key)`, `set<T>(key, value)`, `remove(key)`
- JSON serialization/deserialization built in
- SSR-safe (no-op on server)
- Testable (injectable, mockable)
- Optional encryption for sensitive data

### 2.10 Form Validation Base

**Problem:** No shared validation patterns or error message formatting.

**Suggestion:** Add `shared/forms/` with:
- Common validators (email, phone, min/max, pattern)
- Error message resolver (validator key → human-readable message)
- Form field wrapper component with built-in error display

---

## Part 3: Broader Architectural Improvements

These transcend Angular and apply to any component-based frontend application.

### 3.1 Data Caching / Staleness Strategy

**Problem:** `HttpData` and `HttpClientData` have no caching. Every navigation to a page re-fetches data. `StockDetailContainer.ngOnInit()` manually checks `if (!this.stockService.stocks.isLoaded())` — this is hand-rolled caching.

**Suggestion:** Add cache-awareness to the data layer:
- **Time-based cache** — "this data is valid for 5 minutes"
- **Stale-while-revalidate** — show cached data immediately, refresh in background
- **Request deduplication** — if 3 components request the same URL simultaneously, fire 1 HTTP call
- **Cache invalidation** — explicit `invalidate(key)` or automatic on mutation
- **Cache scope** — per-session (memory) vs persistent (localStorage/IndexedDB)

### 3.2 Optimistic Updates with Rollback

**Problem:** `StockService.addToWatchlist()` updates state immediately. If this were a real API call that failed, there's no rollback mechanism.

**Suggestion:** Add an optimistic mutation pattern:
```
1. Snapshot current state
2. Apply change optimistically (UI updates instantly)
3. Send request to server
4. On success: confirm the change
5. On failure: rollback to snapshot, show error
```
This could be a method on `ServiceBase` like `optimisticUpdate(key, updater, serverCall)`.

### 3.3 Retry / Resilience Patterns

**Problem:** `HttpClientData` handles errors but doesn't retry. `errorInterceptor` logs errors but doesn't attempt recovery.

**Suggestion:** Add resilience to the data layer:
- **Automatic retry** with exponential backoff (1s, 2s, 4s)
- **Circuit breaker** — after N consecutive failures, stop trying for a cooldown period
- **Fallback** — serve cached/default data when the server is unreachable
- **Timeout** — cancel requests that take too long
- Configurable per-request: `{ retry: 3, timeout: 5000, fallback: cachedData }`

### 3.4 Cross-Tab / Cross-Window State Synchronization

**Problem:** `StateHub` is entirely in-memory. `ThemeService` writes to `localStorage` but doesn't listen for changes from other tabs. Two tabs can have divergent state.

**Suggestion:** Add cross-tab sync:
- Use `BroadcastChannel` API for same-origin tab communication
- Or listen to `window.addEventListener('storage', ...)` for localStorage changes
- Opt-in per state key: `setState('watchlist', value, { sync: true })`
- Conflict resolution strategy (last-write-wins vs merge)

### 3.5 Undo / Redo / State History

**Problem:** State mutations via `StateHub` are one-way. No history is maintained.

**Suggestion:** Add optional state history:
- Maintain a stack of previous values per key (configurable depth)
- `undo(key)` — revert to previous value
- `redo(key)` — re-apply after undo
- `history(key)` — get the full history stack
- Useful for: portfolio edits, watchlist changes, form editing

### 3.6 Data Pagination / Infinite Scroll

**Problem:** No core-level pattern for paginated data. If the stock list grows to thousands, there's no framework support.

**Suggestion:** Add `HttpPagedData<T>` extending the data layer:
- Tracks `currentPage`, `totalPages`, `hasMore`, `totalItems`
- Methods: `loadPage(n)`, `loadNext()`, `loadPrevious()`, `reset()`
- Supports both offset-based and cursor-based pagination
- Accumulation mode for infinite scroll (append) vs replacement mode (paginate)

### 3.7 Real-Time Server Connection Management

**Problem:** `DataStreamService` uses a Web Worker for simulated data. There's no abstraction for real server-pushed data.

**Suggestion:** Add `core/services/realtime/` with:
- WebSocket connection management (connect, disconnect, auto-reconnect)
- Server-Sent Events (SSE) support
- Connection state signal: `'connecting' | 'connected' | 'disconnected' | 'reconnecting'`
- Heartbeat / keep-alive
- Message buffering during reconnection
- Typed channel subscriptions

### 3.8 Offline Support / Network Awareness

**Problem:** No awareness of network connectivity. If the user goes offline, HTTP requests silently fail.

**Suggestion:** Add `shared/services/network/` with:
- `isOnline` signal (reactive, based on `navigator.onLine` + `online`/`offline` events)
- Request queuing when offline (queue mutations, replay when back online)
- UI indicator for offline state
- Graceful degradation (show cached data, disable mutation buttons)

### 3.9 Performance Monitoring / Telemetry

**Problem:** No visibility into application performance. No way to know if components are slow, if API calls are timing out, or if users are hitting errors.

**Suggestion:** Add `core/services/telemetry/` with:
- API call timing (request duration, success rate)
- Component render timing (how long did change detection take)
- User interaction tracking (which features are used)
- Error rate tracking (errors per minute)
- Pluggable backends (console in dev, analytics service in prod)

### 3.10 Security / Sanitization Layer

**Problem:** No explicit security layer for data handling.

**Suggestion:** Add security considerations:
- Input sanitization for user-provided data before display
- Content Security Policy (CSP) headers configuration
- XSS protection for dynamic content
- Sensitive data masking in logs (don't log tokens, passwords)
- Secure storage for tokens (HttpOnly cookies vs localStorage)

### 3.11 Accessibility (a11y) Infrastructure

**Problem:** No shared accessibility patterns.

**Suggestion:** Add `shared/a11y/` with:
- Live region announcer service (announce dynamic changes to screen readers)
- Focus trap directive (for modals/dialogs)
- Skip-to-content link component
- Keyboard navigation helpers
- ARIA attribute directives for common patterns
- Color contrast validation utilities

### 3.12 Internationalization (i18n) / Localization

**Problem:** All text is hardcoded in English.

**Suggestion:** Add `core/services/i18n/` with:
- Translation key resolution
- Locale-aware number/date/currency formatting
- RTL layout support
- Pluralization rules
- Language switching without page reload

### 3.13 Feature Flags / A-B Testing

**Problem:** No mechanism to conditionally enable features.

**Suggestion:** Add `core/services/feature-flags/` with:
- `isEnabled(flagName)` signal — reactive
- Server-driven flags (fetch from config endpoint)
- Local overrides for development
- Percentage-based rollouts
- Directive: `*ifFeature="'new-dashboard'"` to conditionally render

### 3.14 Data Export / Import

**Problem:** No mechanism for users to export their data (watchlist, portfolio) or import it.

**Suggestion:** Add `shared/services/export/` with:
- Export to CSV, JSON, PDF
- Import from CSV, JSON
- Clipboard copy support
- Print-friendly view generation

### 3.15 Scheduled / Background Tasks

**Problem:** `ErrorService` uses `setTimeout` for auto-dismiss. No general pattern for scheduled work.

**Suggestion:** Add `core/services/scheduler/` with:
- Periodic tasks (refresh data every N seconds)
- Debounced tasks (search-as-you-type)
- Throttled tasks (scroll handlers)
- Idle-time tasks (run when user is inactive)
- Visibility-aware (pause when tab is hidden, resume when visible)

### 3.16 Audit Trail / Action Logging

**Problem:** No record of what the user did. If something goes wrong, there's no breadcrumb trail.

**Suggestion:** Add `core/services/audit/` with:
- Log user actions (navigated to X, clicked Y, submitted form Z)
- Circular buffer (keep last N actions)
- Attach to error reports (when an error occurs, include the last 20 actions)
- Optional server-side persistence for compliance

---

## Part 4: Architecture Diagram — Current vs Complete Vision

```mermaid
graph TB
    subgraph Core - Exists
        CB[ComponentBase]
        SB[ServiceBase]
        DB[Domain / DomainList]
        SH[StateHub]
        HD[HttpData]
        HCD[HttpClientData]
    end

    subgraph Core - Missing
        CFG[Config Service]
        LOG[Logger Service]
        I18N[i18n Service]
        FF[Feature Flags]
        TEL[Telemetry Service]
        AUD[Audit Trail]
        RT[Realtime Connection]
        SCH[Scheduler Service]
    end

    subgraph Shared - Exists
        ES[ErrorService]
        TS[ThemeService]
        DS[DataStreamService]
        ET[ErrorToast]
        LW[LoadWrapper]
        HDR[Header]
        FTR[Footer]
        GEH[GlobalErrorHandler]
        EI[errorInterceptor]
    end

    subgraph Shared - Missing
        NS[Notification Service]
        DLG[Dialog Service]
        BP[Breakpoint Service]
        STR[Storage Service]
        NET[Network Service]
        EXP[Export Service]
        A11Y[a11y Utilities]
        SEC[Security Layer]
        PIPE[Shared Pipes]
        DIR[Shared Directives]
        FRM[Form Utilities]
        GRD[Route Guards]
    end

    subgraph Data Layer - Missing
        CACHE[Caching Strategy]
        OPT[Optimistic Updates]
        RETRY[Retry / Resilience]
        PAGE[Pagination Support]
        SYNC[Cross-Tab Sync]
        UNDO[Undo / Redo]
    end

    CB --> SH
    SB --> SH
    HD --> CACHE
    HCD --> CACHE
    CACHE --> RETRY
    SH --> SYNC
    SH --> UNDO
    HD --> OPT
    HD --> PAGE
```

---

## Part 5: Priority Tiers

### Tier 1 — High Impact, Needed for Production
- Config/Environment Service (hardcoded URLs break across environments)
- Data Caching Strategy (prevents unnecessary re-fetching)
- Retry/Resilience (network failures are inevitable)
- Logging Service (replaces scattered console calls)
- Route Guards (security baseline)
- Network Awareness (graceful offline handling)

### Tier 2 — High Value, Improves User Experience
- Notification Service (success/info/warning toasts)
- Shared Pipes (reduces template duplication)
- Optimistic Updates (responsive UI for mutations)
- Confirmation Dialog Service (prevents accidental destructive actions)
- Pagination Support (scales to large datasets)
- Breakpoint Service (responsive layouts)

### Tier 3 — Important for Scale and Maintenance
- Telemetry/Performance Monitoring (visibility into production)
- Feature Flags (safe rollouts)
- Cross-Tab State Sync (multi-tab consistency)
- Storage Abstraction (testable persistence)
- Shared Directives (reusable behaviors)
- Form Utilities (consistent validation)

### Tier 4 — Nice to Have, Long-Term
- i18n/Localization (multi-language support)
- Accessibility Infrastructure (a11y compliance)
- Undo/Redo (state history)
- Data Export/Import (user data portability)
- Audit Trail (debugging and compliance)
- Scheduler Service (background task management)
- Security Layer (defense in depth)
- Real-Time Connection Manager (WebSocket/SSE)
