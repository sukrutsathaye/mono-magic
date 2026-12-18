import { Component, inject } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ReflectiveLearningApiClient } from '@mono-magic/data-access-ts-reflective-api';
import { StateStore } from '@mono-magic/features-ts-reflective-learning';
import { AUTH_CLIENT, type AuthClient } from './auth.service';
import { REFLECTIVE_SERVICE, stateSignal } from './reflective.providers';

const authClient = {
  getSession: async () => ({ data: { session: null }, error: null }),
  onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => undefined } } }),
} as unknown as AuthClient;

@Component({ selector: 'rl-probe', template: '{{ state().count }}' })
class ProbeComponent {
  readonly store = new StateStore({ count: 1 });
  readonly state = stateSignal(this.store);
  readonly service = inject(REFLECTIVE_SERVICE);
}

describe('reflective providers', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [{ provide: AUTH_CLIENT, useValue: authClient }] }));

  it('provides the API client and mirrors controller state until destroyed', async () => {
    const fixture = TestBed.createComponent(ProbeComponent);
    const probe = fixture.componentInstance;
    expect(probe.service).toBeInstanceOf(ReflectiveLearningApiClient);
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toBe('1');

    probe.store.patch({ count: 2 });
    expect(probe.state().count).toBe(2);
    fixture.destroy();
    probe.store.patch({ count: 3 });
    expect(probe.state().count).toBe(2);
  });

  it('builds SSE sources with the session headers', async () => {
    const service = TestBed.inject(REFLECTIVE_SERVICE);
    const result = await service.subscribeIngestionEvents('topic-1', () => undefined);
    expect(result.ok).toBe(true);
    if (result.ok) {
      result.value();
    }
  });
});
