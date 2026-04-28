# StateHub

A lightweight, signal-based publish/subscribe state hub with persistent state for Angular. Provides two complementary APIs on the same service:

- **Events** — ephemeral, fire-and-forget pub/sub identified by a string key. Subscribers are automatically cleaned up when their `DestroyRef` fires.
- **State** — persistent, reactive key-value store. Values are held as signals and can be read, selected, patched, or removed by any component or service.

## Installation

`StateHub` is provided in root — simply inject it:

```ts
private stateHub = inject(StateHub);
```

Or use the base classes which expose both APIs as protected methods:

```ts
export class MyComponent extends ComponentBase { ... }
export class MyService extends ServiceBase { ... }
```

## Event API

### `publish<T>(messageId: string, data: T): void`

Publishes a message to all current subscribers of the given channel. If no subscribers exist, the call is silently ignored (fire-and-forget).

### `subscribe<T>(messageId: string, callback: ReceiveCallback<T>, destroyRef: DestroyRef): void`

Subscribes to messages on the given channel. The callback is invoked every time a new message is published **after** this subscription is created. Cleanup is automatic when the provided `destroyRef` fires.

## State API

### `setState<T>(key: string, value: T): void`

Set or replace the state value for the given key. Creates the state slot if it doesn't exist. All signals returned by `getState()` / `select()` for this key will reactively update.

### `getState<T>(key: string): Signal<T | undefined>`

Get a read-only signal for the state at the given key. Returns a signal that emits `undefined` if the key doesn't exist (yet). The signal reactively updates when `setState` / `patchState` / `updateState` is called for this key.

### `select<T, R>(key: string, selector: (state: T) => R): Signal<R | undefined>`

Create a derived signal that selects/transforms a slice of state. Returns `undefined` when the key has no state.

### `patchState<T extends object>(key: string, partial: Partial<T>): void`

Shallow-merge a partial object into the current state for the given key. Logs a warning if the key doesn't exist — use `setState()` first.

### `updateState<T>(key: string, updater: (current: T) => T): void`

Update state using a function that receives the current value. Logs a warning if the key doesn't exist — use `setState()` first.

### `removeState(key: string): void`

Remove state for the given key. Signals returned by `getState()` / `select()` will emit `undefined` after removal.

### `hasState(key: string): boolean`

Check whether state exists for the given key.

### `snapshotState<T>(key: string): T | undefined`

Get a snapshot of the current state value (non-reactive). Returns `undefined` if the key doesn't exist.

## Event Usage

### Publishing messages

```ts
@Component({ ... })
export class SenderComponent {
  private stateHub = inject(StateHub);

  sendGreeting(): void {
    this.stateHub.publish('greeting', { text: 'Hello!' });
  }
}
```

### Subscribing to messages

```ts
@Component({ ... })
export class ReceiverComponent implements OnInit {
  private stateHub = inject(StateHub);
  private destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    this.stateHub.subscribe<{ text: string }>('greeting', (msg) => {
      console.log(msg.text); // "Hello!"
    }, this.destroyRef);
  }
}
```

### Multiple subscribers on the same channel

Multiple components can subscribe to the same `messageId`. Each subscriber receives every message published after its subscription.

```ts
// Component A
this.stateHub.subscribe<string>('notifications', (msg) => {
  this.toastService.show(msg);
}, this.destroyRef);

// Component B
this.stateHub.subscribe<string>('notifications', (msg) => {
  this.logService.log(msg);
}, this.destroyRef);
```

### Multiple channels

Channels are independent — publishing to one channel does not affect subscribers on another.

```ts
this.stateHub.publish('user-events', { action: 'login' });
this.stateHub.publish('analytics', { page: '/home' });
```

## State Usage

### Setting and reading state

```ts
@Injectable({ providedIn: 'root' })
export class AuthService extends ServiceBase {

  login(user: User, token: string): void {
    this.setState('currentUser', user);
    this.setState('authToken', token);
    this.publish('auth.login', user);  // also broadcast an event
  }

  logout(): void {
    this.removeState('currentUser');
    this.removeState('authToken');
    this.publish('auth.logout', null);
  }
}
```

### Reading state reactively in a component

```ts
@Component({
  template: `
    @if (userName(); as name) {
      <span>Welcome, {{ name }}</span>
    } @else {
      <a routerLink="/login">Login</a>
    }
  `,
})
export class NavbarComponent extends ComponentBase {
  readonly userName = this.select<User, string>('currentUser', u => u.name);
}
```

### Patching state

```ts
// Update only the name field, keep everything else
this.patchState<User>('currentUser', { name: 'New Name' });
```

### Updating state with a function

```ts
// Increment a counter
this.updateState<AppState>('appState', state => ({
  ...state,
  notificationCount: state.notificationCount + 1,
}));
```

### Combining events and state

```ts
@Component({ ... })
export class DashboardComponent extends ComponentBase implements OnInit {
  // Persistent state — always available
  readonly user = this.getState<User>('currentUser');

  ngOnInit(): void {
    // Ephemeral event — react to login/logout
    this.subscribe<User>('auth.login', (user) => {
      console.log(`${user.name} just logged in`);
    });
  }
}
```

### Bridging HttpData into state

```ts
@Injectable()
export class ProductService extends ServiceBase {
  private injector = inject(Injector);

  readonly products = new HttpData<Product[]>(this.injector, {
    url: '/api/products',
    defaultValue: [],
  });

  constructor() {
    super();
    effect(() => {
      if (this.products.isSuccess()) {
        this.setState('products', this.products.value()!);
      }
    });
  }
}
```

## Key behaviours

### Events

| Behaviour | Detail |
|---|---|
| **Fire-and-forget** | Publishing when no subscribers exist is a silent no-op. |
| **No replay** | Late subscribers do **not** receive messages published before they subscribed. |
| **Automatic cleanup** | Subscribers are removed when their `DestroyRef` fires. When the last subscriber is removed, the channel and its reactive effect are destroyed. |
| **Error isolation** | If a callback throws, the error is caught and logged via `console.error`. Other subscribers on the same channel still receive the message. A failing subscriber is **not** auto-unsubscribed — it will be called again on subsequent publishes. |
| **Duplicate prevention** | Registering the same callback reference twice on the same channel throws an error. The same callback can be used on different channels. |
| **Empty messageId guard** | Calling `publish` or `subscribe` with a falsy `messageId` (`''`, `null`, `undefined`) logs a warning and returns immediately. |

### State

| Behaviour | Detail |
|---|---|
| **Persistent** | State values persist until explicitly removed via `removeState()`. They survive component destruction. |
| **Reactive** | `getState()` and `select()` return `Signal`s that update automatically when state changes. |
| **Lazy creation** | State slots are created on first `setState()` call. `getState()` on a non-existent key returns a signal that emits `undefined`. |
| **Shallow merge** | `patchState()` performs a shallow merge — nested objects are replaced, not deep-merged. |
| **Independent namespaces** | Events and state use separate internal maps. An event key `'user.login'` and a state key `'user.login'` do not conflict. |
| **Empty key guard** | Calling `setState` or `patchState` with a falsy key logs a warning and returns immediately. |
| **No automatic cleanup** | Unlike event channels, state is not tied to `DestroyRef`. Call `removeState()` explicitly when state is no longer needed. |

## ⚠️ Patterns to avoid

The following patterns involve re-entrant operations during message delivery and are **not supported**. Behaviour in these scenarios is undefined and may lead to missed messages, duplicate deliveries, or subtle ordering bugs.

### 1. Do NOT subscribe inside a callback

Subscribing to a channel from within a callback that is being triggered by that same channel leads to unpredictable behaviour. The new subscriber may or may not receive the current message, and the timing depends on internal signal scheduling.

```ts
// ❌ AVOID — re-entrant subscribe
this.stateHub.subscribe<string>('events', (msg) => {
  // This creates a new subscription during delivery — undefined behaviour
  this.stateHub.subscribe<string>('events', (innerMsg) => {
    console.log(innerMsg);
  }, this.destroyRef);
}, this.destroyRef);
```

**Instead**, subscribe to all channels upfront during initialisation:

```ts
// ✅ CORRECT — subscribe during init, not inside callbacks
ngOnInit(): void {
  this.stateHub.subscribe<string>('events', (msg) => {
    this.handleEvent(msg);
  }, this.destroyRef);

  this.stateHub.subscribe<string>('derived-events', (msg) => {
    this.handleDerived(msg);
  }, this.destroyRef);
}
```

### 2. Do NOT publish inside a callback

Publishing a message from within a subscriber callback (to the same or a different channel) creates re-entrant signal updates. This can cause effects to fire in unexpected order, messages to be delivered out of sequence, or — in the worst case — infinite loops.

```ts
// ❌ AVOID — re-entrant publish (same channel = potential infinite loop)
this.stateHub.subscribe<string>('commands', (msg) => {
  if (msg === 'retry') {
    this.stateHub.publish('commands', 'execute'); // infinite loop risk!
  }
}, this.destroyRef);

// ❌ AVOID — re-entrant publish (different channel = unpredictable ordering)
this.stateHub.subscribe<string>('step-1', () => {
  this.stateHub.publish('step-2', 'go'); // delivery order is undefined
}, this.destroyRef);
```

**Instead**, decouple the publish from the callback using `setTimeout`, `Promise.resolve()`, or Angular's scheduling primitives:

```ts
// ✅ CORRECT — defer the publish to the next microtask
this.stateHub.subscribe<string>('step-1', () => {
  Promise.resolve().then(() => {
    this.stateHub.publish('step-2', 'go');
  });
}, this.destroyRef);
```

### 3. Do NOT destroy a subscriber inside a callback

Calling `destroy()` on a `DestroyRef` (or triggering component destruction) from within a message callback mutates the subscriber list while it is being iterated. This can cause other subscribers to be skipped or the channel to be torn down mid-delivery.

```ts
// ❌ AVOID — self-destruction during delivery
this.stateHub.subscribe<string>('one-shot', (msg) => {
  this.handleOnce(msg);
  this.someComponentRef.destroy(); // triggers DestroyRef, mutates callback map
}, this.destroyRef);

// ❌ AVOID — destroying another subscriber during delivery
this.stateHub.subscribe<string>('control', () => {
  this.otherDestroyRef.destroy(); // removes another subscriber mid-iteration
}, this.destroyRef);
```

**Instead**, defer the destruction:

```ts
// ✅ CORRECT — defer destruction to after delivery completes
this.stateHub.subscribe<string>('one-shot', (msg) => {
  this.handleOnce(msg);
  Promise.resolve().then(() => {
    this.someComponentRef.destroy();
  });
}, this.destroyRef);
```

## Summary of safe usage

| ✅ Safe | ❌ Unsafe |
|---|---|
| Subscribe during `ngOnInit` / constructor | Subscribe inside a callback |
| Publish from user actions, lifecycle hooks | Publish inside a subscriber callback |
| Let `DestroyRef` clean up automatically | Manually destroy subscribers during delivery |
| Use `Promise.resolve().then(...)` to defer | Perform side-effects synchronously in callbacks |
