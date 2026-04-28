import { Injectable } from '@angular/core';
import { Subject, Observable, Subscription } from 'rxjs';
import { share, takeUntil, filter, map, mergeMap } from 'rxjs/operators';
import { StockTick, StockUpdate } from '@features/domain/stock-tick';
import { WorkerCommand, WorkerMessage, WorkerTickPayload } from '@features/domain/ticker-config';

@Injectable()
export class DataStreamService {

  private worker: Worker | null = null;
  private readonly workerMessage$ = new Subject<WorkerMessage>();
  private readonly destroy$ = new Subject<void>();

  readonly tick$: Observable<StockUpdate[]> = this.workerMessage$.pipe(
    filter((msg): msg is Extract<WorkerMessage, { type: 'tick' }> => msg.type === 'tick'),
    map(msg => msg.updates.map(u => ({
      symbol: u.symbol,
      tick: new StockTick(u.tick as Partial<StockTick>),
    }))),
    takeUntil(this.destroy$),
    share(),
  );

  readonly update$: Observable<StockUpdate> = this.tick$.pipe(
    mergeMap(batch => batch),
    share(),
  );

  readonly ready$: Observable<string[]> = this.workerMessage$.pipe(
    filter((msg): msg is Extract<WorkerMessage, { type: 'ready' }> => msg.type === 'ready'),
    map(msg => msg.symbols),
    takeUntil(this.destroy$),
    share(),
  );

  public updatesReceived = 0;
  private statsSubscription: Subscription | null = null;

  start(stockCount: number, rate: number): void {
    this.terminate();

    this.worker = new Worker(
      new URL('../../../shared/workers/stock-data.worker.ts', import.meta.url),
      { type: 'module' },
    );

    this.worker.onmessage = (event: MessageEvent<WorkerMessage>) => {
      this.workerMessage$.next(event.data);
    };

    this.worker.onerror = (error) => {
      console.error('[DataStreamService] Worker error:', error);
    };

    this.statsSubscription = this.tick$.subscribe(updates => {
      this.updatesReceived += updates.length;
    });

    this.sendCommand({ type: 'init', stockCount, rate });
  }

  private sendCommand(command: WorkerCommand): void {
    if (this.worker) {
      this.worker.postMessage(command);
    }
  }

  setRate(rate: number): void {
    this.sendCommand({ type: 'set-rate', rate });
  }

  setStockCount(stockCount: number): void {
    this.sendCommand({ type: 'set-stock-count', stockCount });
  }

  pause(): void {
    this.sendCommand({ type: 'pause' });
  }

  resume(): void {
    this.sendCommand({ type: 'resume' });
  }

  resetStats(): void {
    this.updatesReceived = 0;
  }

  terminate(): void {
    if (this.statsSubscription) {
      this.statsSubscription.unsubscribe();
      this.statsSubscription = null;
    }

    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
  }

  dispose(): void {
    this.terminate();
    this.destroy$.next();
    this.destroy$.complete();
    this.workerMessage$.complete();
  }
}
