/** Listener notified with the new state after every change. */
export type StateListener<S> = (state: S) => void;

/**
 * Minimal framework-agnostic observable state container.
 *
 * Controllers keep their state in a `StateStore` so any UI layer can adapt it:
 * Angular wraps `subscribe` in a signal, React uses `useSyncExternalStore`,
 * Vue a `shallowRef`, Svelte a readable store.
 *
 * @example
 * ```ts
 * const store = new StateStore({ count: 0 });
 * const stop = store.subscribe((s) => console.log(s.count));
 * store.patch({ count: 1 }); // logs 1
 * stop();
 * ```
 */
export class StateStore<S extends object> {
  private current: S;
  private readonly listeners = new Set<StateListener<S>>();

  constructor(initial: S) {
    this.current = initial;
  }

  /** Returns the current immutable snapshot. */
  getState(): S {
    return this.current;
  }

  /** Registers a listener and returns a function that removes it. */
  subscribe(listener: StateListener<S>): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  /** Replaces the state and notifies listeners. */
  set(next: S): void {
    this.current = next;
    for (const listener of [...this.listeners]) {
      listener(next);
    }
  }

  /** Shallow-merges `partial` into the state and notifies listeners. */
  patch(partial: Partial<S>): void {
    this.set({ ...this.current, ...partial });
  }
}

/** Read-only view a controller exposes to UI adapters. */
export interface ReadableState<S> {
  /** Returns the current immutable snapshot. */
  getState(): S;
  /** Registers a listener and returns a function that removes it. */
  subscribe(listener: StateListener<S>): () => void;
}
