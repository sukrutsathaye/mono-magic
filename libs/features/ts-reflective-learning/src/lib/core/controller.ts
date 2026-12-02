import type { DataAccessError } from '@mono-magic/data-access-ts-interfaces';
import type { Result } from '@mono-magic/utils-ts-core';
import { StateStore, type ReadableState, type StateListener } from './store.js';

/** State fields every controller shares. */
export interface AsyncState {
  /** True while the controller's main request runs. */
  readonly loading: boolean;
  /** Message of the last failed request, cleared by the next successful one. */
  readonly error?: string;
}

/**
 * Base class of the Reflective Learning controllers.
 *
 * Holds the state in a {@link StateStore}, exposes it read-only and offers
 * {@link BaseController.latest} so a slow response never overwrites the state
 * of a newer request.
 */
export abstract class BaseController<S extends AsyncState> implements ReadableState<S> {
  protected readonly store: StateStore<S>;
  private readonly sequences = new Map<string, number>();

  protected constructor(initial: S) {
    this.store = new StateStore(initial);
  }

  /** Returns the current immutable snapshot. */
  getState(): S {
    return this.store.getState();
  }

  /** Registers a listener and returns a function that removes it. */
  subscribe(listener: StateListener<S>): () => void {
    return this.store.subscribe(listener);
  }

  /**
   * Runs `request` under the `channel` key and resolves to its result only when
   * no newer request started on the same channel meanwhile; otherwise `undefined`.
   */
  protected async latest<T>(
    channel: string,
    request: () => Promise<Result<T, DataAccessError>>,
  ): Promise<Result<T, DataAccessError> | undefined> {
    const ticket = (this.sequences.get(channel) ?? 0) + 1;
    this.sequences.set(channel, ticket);
    const result = await request();
    return this.sequences.get(channel) === ticket ? result : undefined;
  }

  /** Invalidates in-flight requests on `channel`. */
  protected cancel(channel: string): void {
    this.sequences.set(channel, (this.sequences.get(channel) ?? 0) + 1);
  }
}
