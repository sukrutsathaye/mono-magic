import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import type { MagicCurationKeyword } from '@mono-magic/atomic-design-interfaces';
import { MagicKeywordCurationDeckComponent } from './keyword-curation-deck.component';

const KEYWORDS: readonly MagicCurationKeyword[] = [
  {
    id: 'k1',
    term: 'event horizon',
    contextSnippet: 'The event horizon is the boundary of a black hole.',
    frequency: 7,
    tags: ['NN NN'],
    decision: 'approved',
  },
  { id: 'k2', term: 'accretion disk', contextSnippet: 'An accretion disk glows.' },
  { id: 'k3', term: 'quasar' },
];

type Internals = {
  decide(choice: 'approved' | 'rejected'): void;
  goTo(index: number): void;
  finish(): void;
};

function setup(inputs: Record<string, unknown> = {}) {
  TestBed.configureTestingModule({
    imports: [MagicKeywordCurationDeckComponent],
  });
  const fixture = TestBed.createComponent(MagicKeywordCurationDeckComponent);
  fixture.componentRef.setInput('topicTitle', 'Black Hole');
  fixture.componentRef.setInput('keywords', KEYWORDS);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  const component = fixture.componentInstance;
  const host = fixture.nativeElement as HTMLElement;
  const button = (testId: string) =>
    host.querySelector<HTMLButtonElement>(`[data-testid="${testId}"] button`) ??
    host.querySelector<HTMLButtonElement>(`button[data-testid="${testId}"]`);
  return {
    fixture,
    component,
    host,
    button,
    internals: component as unknown as Internals,
  };
}

describe('MagicKeywordCurationDeckComponent (ng-mat)', () => {
  it('starts on the first pending keyword and shows counts', () => {
    const { component, host } = setup({ testId: 'deck' });
    expect(component.index()).toBe(1);
    expect(component.current()?.term).toBe('accretion disk');
    expect(component.counts()).toEqual({ approved: 1, rejected: 0, pending: 2 });
    expect(component.progressPercent()).toBe(33);
    expect(host.textContent).toContain('Keyword 2 of 3');
    expect(host.textContent).toContain('Approved 1');
    expect(host.querySelector('mark')?.textContent).toBe('accretion disk');
    expect(host.querySelector('[data-testid="deck"]')).not.toBeNull();
  });

  it('records a decision locally, emits it and advances to the next pending card', () => {
    const { fixture, component, button } = setup();
    const decisionSpy = vi.fn();
    const indexSpy = vi.fn();
    component.decision.subscribe(decisionSpy);
    component.indexChange.subscribe(indexSpy);

    button('keyword-deck-reject')?.click();
    fixture.detectChanges();
    expect(decisionSpy).toHaveBeenCalledWith({ keywordId: 'k2', decision: 'rejected' });
    expect(indexSpy).toHaveBeenCalledWith(2);
    expect(component.current()?.id).toBe('k3');
    expect(component.counts().rejected).toBe(1);
  });

  it('completes the deck and emits finish only when complete', () => {
    const { fixture, component, internals, host } = setup();
    const finishSpy = vi.fn();
    component.finished.subscribe(finishSpy);

    internals.finish();
    expect(finishSpy).not.toHaveBeenCalled();

    internals.decide('approved');
    fixture.detectChanges();
    internals.decide('approved');
    fixture.detectChanges();
    expect(component.complete()).toBe(true);
    expect(component.progressPercent()).toBe(100);
    expect(host.textContent).toContain('Every keyword has a decision');
    expect(host.querySelector('[data-testid="keyword-deck-decision"]')?.textContent).toContain(
      'Approved',
    );

    internals.finish();
    expect(finishSpy).toHaveBeenCalledTimes(1);
  });

  it('stays put when autoAdvance is off', () => {
    const { fixture, component, internals } = setup({ autoAdvance: false });
    internals.decide('approved');
    fixture.detectChanges();
    expect(component.current()?.id).toBe('k2');
    expect(component.current()?.decision).toBe('approved');
  });

  it('navigates with previous/next and ignores invalid navigation', () => {
    const { fixture, component, internals, button } = setup();
    const indexSpy = vi.fn();
    component.indexChange.subscribe(indexSpy);

    button('keyword-deck-previous')?.click();
    fixture.detectChanges();
    expect(component.index()).toBe(0);
    internals.goTo(0);
    internals.goTo(-1);
    internals.goTo(9);
    button('keyword-deck-next')?.click();
    fixture.detectChanges();
    expect(indexSpy.mock.calls).toEqual([[0], [1]]);
  });

  it('respects a controlled index and defaultIndex', () => {
    const controlled = setup({ currentIndex: 2 });
    controlled.internals.goTo(0);
    expect(controlled.component.index()).toBe(2);
    TestBed.resetTestingModule();
    const initial = setup({ defaultIndex: 0 });
    expect(initial.component.index()).toBe(0);
  });

  it('blocks decisions while loading or disabled and when empty', () => {
    const { fixture, component, internals } = setup({ loading: true });
    const decisionSpy = vi.fn();
    component.decision.subscribe(decisionSpy);
    internals.decide('approved');
    fixture.componentRef.setInput('loading', false);
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    internals.decide('approved');
    internals.goTo(0);
    internals.finish();
    expect(decisionSpy).not.toHaveBeenCalled();
    expect(fixture.nativeElement.className).toContain('magic-keyword-curation-deck--disabled');

    fixture.componentRef.setInput('disabled', false);
    fixture.componentRef.setInput('keywords', []);
    fixture.detectChanges();
    internals.decide('approved');
    expect(component.progressPercent()).toBe(0);
    expect(component.complete()).toBe(false);
    expect(fixture.nativeElement.textContent).toContain('No keywords to review.');
  });

  it('hides context and highlighting when turned off', () => {
    const { fixture, component, host } = setup({ highlightInContext: false });
    expect(host.querySelector('mark')).toBeNull();
    fixture.componentRef.setInput('showContext', false);
    fixture.detectChanges();
    expect(host.querySelector('blockquote')).toBeNull();

    fixture.componentRef.setInput('defaultIndex', 2);
    fixture.detectChanges();
    expect(component.snippetSegments()).toEqual([]);
  });

  it('applies size, color and loading host classes', () => {
    const { host } = setup({ size: 'sm', color: 'tertiary', loading: true, elevated: false });
    expect(host.className).toContain('magic-keyword-curation-deck--size-sm');
    expect(host.className).toContain('magic-keyword-curation-deck--color-tertiary');
    expect(host.className).toContain('magic-keyword-curation-deck--loading');
  });
});
