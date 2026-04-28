# Testing Guide

## Overview

This project uses **Vitest 4.1** with **Playwright** (Chromium) as the browser test runner, integrated via Angular's `@angular/build:unit-test` builder. Tests run in a real Chromium browser environment.

## Prerequisites

- Node.js 24+
- Playwright browsers installed (`npx playwright install chromium`)

## NPM Scripts

| Script               | Command                                                    | Description                                                  |
| -------------------- | ---------------------------------------------------------- | ------------------------------------------------------------ |
| `npm test`           | `ng test --browsers=chromium`                              | **Watch mode** — browser stays open, re-runs on file changes |
| `npm run test:once`  | `ng test --watch=false --browsers=chromium`                | Single run — browser opens, runs tests, then exits           |
| `npm run test:coverage` | `ng test --watch=false --browsers=chromium --coverage`  | Single run with code coverage report                         |
| `npm run test:ci`    | `ng test --watch=false --browsers=chromium --headless`     | CI mode — headless browser, single run, no visible window    |

### Usage

```bash
# Development — watch mode (recommended)
npm test

# Run once and exit
npm run test:once

# Run with coverage
npm run test:coverage

# CI pipeline
npm run test:ci
```

### Filtering Tests

```bash
# Run a specific test file
npx ng test --watch=false --browsers=chromium --include=src/app/core/services/message-bus.spec.ts

# Filter by test name pattern
npx ng test --watch=false --browsers=chromium --filter="publish"
```

## Test Infrastructure

### How It Works

1. `ng test` invokes the `@angular/build:unit-test` builder
2. The builder compiles `.spec.ts` files using Angular's esbuild compiler
3. It generates an `init-testbed.js` setup file that initialises Angular's `TestBed`
4. Vitest launches Chromium via `@vitest/browser-playwright`
5. Tests execute in the browser and results are reported to the terminal

### Configuration Files

| File                  | Purpose                                                        |
| --------------------- | -------------------------------------------------------------- |
| `angular.json`        | Defines the `test` architect target with `@angular/build:unit-test` builder and `runnerConfig` pointing to `vitest.config.ts` |
| `vitest.config.ts`    | Vitest runner configuration — enables globals and pre-bundles `expect-type` for ESM compatibility |
| `tsconfig.spec.json`  | TypeScript config for test files — extends `tsconfig.json`, includes `vitest/globals` types |

### Key Dependencies

| Package                        | Purpose                                    |
| ------------------------------ | ------------------------------------------ |
| `vitest`                       | Test runner                                |
| `@vitest/browser-playwright`   | Browser provider for running tests in Chromium |
| `playwright`                   | Browser automation (peer dependency)       |
| `@vitest/coverage-v8`          | Code coverage via V8                       |

## Test Structure

### MessageBus Tests (`src/app/core/services/message-bus.spec.ts`)

28 tests covering:

- **Creation** — Singleton verification
- **Publish/Subscribe** — Basic delivery, multiple messages in order, duplicate values, multiple subscribers, cross-channel isolation, complex object payloads
- **Publish before subscribe** — Silent drop when no subscribers, no stale delivery to late subscribers
- **Subscriber ordering** — Late joiners only receive future messages
- **Cleanup/Memory release** — Stop delivery after destroy, channel removal on last subscriber, channel kept alive with remaining subscribers, effect destruction verification
- **Duplicate callback prevention** — Same callback twice throws error, same callback on different channels allowed, re-subscribe after destroy
- **Empty messageId guard** — Console warning on empty publish/subscribe
- **Error isolation** — Failing callback doesn't block other subscribers, correct error logging with messageId
- **Channel lifecycle** — Lazy creation on first subscribe, no channel on publish-only, multiple independent channels, channel recreation after full teardown
- **Edge cases** — Null/undefined payloads, rapid sequential publishes (100 iterations), safe double-destroy

### Writing New Tests

Tests use Angular's `TestBed` with Vitest globals (`describe`, `it`, `expect`, `vi`):

```typescript
import { TestBed } from '@angular/core/testing';
import { DestroyRef } from '@angular/core';

describe('MyService', () => {
  let service: MyService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MyService);
  });

  it('should do something', () => {
    expect(service.doSomething()).toBe(true);
  });
});
```

To flush Angular signal effects in tests, use:

```typescript
TestBed.flushEffects();
```

### Manual DestroyRef Pattern

For testing services that depend on `DestroyRef`, create a manual mock:

```typescript
function createManualDestroyRef(): { destroyRef: DestroyRef; destroy: () => void } {
  const callbacks: Array<() => void> = [];
  const destroyRef: DestroyRef = {
    onDestroy(cb: () => void) {
      callbacks.push(cb);
      return () => {
        const idx = callbacks.indexOf(cb);
        if (idx >= 0) callbacks.splice(idx, 1);
      };
    },
  } as DestroyRef;
  return {
    destroyRef,
    destroy: () => callbacks.forEach((cb) => cb()),
  };
}
```

This allows you to manually trigger `onDestroy` callbacks in tests without needing a real Angular component lifecycle.
