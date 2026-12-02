import { describe, expect, it, vi } from 'vitest';
import { StateStore } from './store.js';

describe('StateStore', () => {
  it('patches, replaces and notifies listeners until they unsubscribe', () => {
    const store = new StateStore({ count: 0, label: 'a' });
    const listener = vi.fn();
    const stop = store.subscribe(listener);

    store.patch({ count: 1 });
    expect(store.getState()).toEqual({ count: 1, label: 'a' });
    expect(listener).toHaveBeenLastCalledWith({ count: 1, label: 'a' });

    store.set({ count: 5, label: 'b' });
    expect(listener).toHaveBeenCalledTimes(2);

    stop();
    store.patch({ count: 6 });
    expect(listener).toHaveBeenCalledTimes(2);
    expect(store.getState().count).toBe(6);
  });

  it('lets a listener unsubscribe while being notified', () => {
    const store = new StateStore({ n: 0 });
    const second = vi.fn();
    const stop = store.subscribe(() => stop());
    store.subscribe(second);
    store.patch({ n: 1 });
    store.patch({ n: 2 });
    expect(second).toHaveBeenCalledTimes(2);
  });
});
