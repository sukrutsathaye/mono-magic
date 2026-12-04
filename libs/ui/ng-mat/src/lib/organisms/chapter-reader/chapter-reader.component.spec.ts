import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import type { MagicReaderParagraph } from '@mono-magic/atomic-design-interfaces';
import {
  MagicChapterReaderComponent,
  splitHighlights,
} from './chapter-reader.component';

const PARAGRAPHS: readonly MagicReaderParagraph[] = [
  {
    index: 10,
    heading: 'Formation',
    text: 'Stellar black holes form when massive stars collapse.',
  },
  {
    index: 11,
    text: 'The event horizon is the boundary; an Event Horizon Telescope imaged one.',
  },
];

function setup(inputs: Record<string, unknown> = {}) {
  TestBed.configureTestingModule({ imports: [MagicChapterReaderComponent] });
  const fixture = TestBed.createComponent(MagicChapterReaderComponent);
  fixture.componentRef.setInput('topicTitle', 'Black Hole');
  fixture.componentRef.setInput('chapterIndex', 1);
  fixture.componentRef.setInput('totalChapters', 4);
  fixture.componentRef.setInput('paragraphs', PARAGRAPHS);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  const host = fixture.nativeElement as HTMLElement;
  const button = (testId: string) =>
    host.querySelector<HTMLButtonElement>(`[data-testid="${testId}"] button`) ??
    host.querySelector<HTMLButtonElement>(`button[data-testid="${testId}"]`);
  return { fixture, host, button, component: fixture.componentInstance };
}

describe('splitHighlights', () => {
  it('returns the text untouched when there are no terms', () => {
    expect(splitHighlights('plain', [])).toEqual([
      { text: 'plain', highlighted: false },
    ]);
    expect(splitHighlights('', ['x'])).toEqual([{ text: '', highlighted: false }]);
  });

  it('marks whole-word, case-insensitive matches and prefers longer terms', () => {
    expect(
      splitHighlights('An Event horizon, the event.', ['event', 'event horizon']),
    ).toEqual([
      { text: 'An ', highlighted: false },
      { text: 'Event horizon', highlighted: true },
      { text: ', the ', highlighted: false },
      { text: 'event', highlighted: true },
      { text: '.', highlighted: false },
    ]);
  });

  it('ignores partial-word matches and escapes regex characters', () => {
    expect(splitHighlights('eventual c++ use', ['event', 'c++', ' '])).toEqual([
      { text: 'eventual ', highlighted: false },
      { text: 'c++', highlighted: true },
      { text: ' use', highlighted: false },
    ]);
  });
});

describe('MagicChapterReaderComponent (ng-mat)', () => {
  it('renders the topic, default chapter title, headings and paragraphs', () => {
    const { host, component } = setup({ testId: 'reader' });

    expect(host.textContent).toContain('Black Hole');
    expect(component.resolvedChapterTitle()).toBe('Chapter 2 of 4');
    expect(host.textContent).toContain('Chapter 2 of 4');
    expect(host.querySelector('h3')?.textContent).toContain('Formation');
    expect(host.querySelectorAll('[data-paragraph-index]')).toHaveLength(2);
    expect(host.querySelector('[data-testid="reader"]')).not.toBeNull();
  });

  it('uses an explicit chapter title and renders paragraph numbers', () => {
    const { host } = setup({ chapterTitle: 'Formation', showParagraphNumbers: true });
    expect(host.textContent).toContain('Formation');
    expect(
      host.querySelector('.magic-chapter-reader__number')?.textContent?.trim(),
    ).toBe('11');
  });

  it('scrolls to and emphasises the focused paragraph', async () => {
    const scrolled = vi.fn();
    const original = HTMLElement.prototype.scrollIntoView;
    HTMLElement.prototype.scrollIntoView = scrolled;
    try {
      const { fixture, host } = setup({ focusParagraphIndex: 11 });
      await fixture.whenStable();
      const focused = host.querySelector('[data-paragraph-index="11"]');
      expect(focused?.classList).toContain('magic-chapter-reader__paragraph--focused');
      expect(focused?.getAttribute('id')).toBe('paragraph-11');
      expect(host.querySelectorAll('.magic-chapter-reader__paragraph--focused')).toHaveLength(1);
      expect(scrolled).toHaveBeenCalled();
    } finally {
      HTMLElement.prototype.scrollIntoView = original;
    }
  });

  it('highlights terms with <mark> elements', () => {
    const { host } = setup({ highlightTerms: ['event horizon'] });
    const marks = Array.from(host.querySelectorAll('mark')).map((m) => m.textContent);
    expect(marks).toEqual(['event horizon', 'Event Horizon']);
  });

  it('computes reading progress from chaptersReadCount or the chapter index', () => {
    const { fixture, component, host } = setup();
    expect(component.progressPercent()).toBe(25);
    expect(host.textContent).toContain('25% read');

    fixture.componentRef.setInput('chaptersReadCount', 9);
    fixture.detectChanges();
    expect(component.progressPercent()).toBe(100);

    fixture.componentRef.setInput('showProgress', false);
    fixture.detectChanges();
    expect(host.querySelector('[data-testid="chapter-reader-progress"]')).toBeNull();
  });

  it('clamps invalid chapter indices and totals', () => {
    const { fixture, component } = setup({ chapterIndex: 9, totalChapters: 0 });
    expect(component.safeTotal()).toBe(1);
    expect(component.safeIndex()).toBe(0);
    expect(component.previousEnabled()).toBe(false);
    expect(component.nextEnabled()).toBe(false);

    fixture.componentRef.setInput('chapterIndex', -3);
    fixture.componentRef.setInput('totalChapters', 5);
    fixture.detectChanges();
    expect(component.safeIndex()).toBe(0);
  });

  it('emits chapterChange for previous and next', () => {
    const { component, button } = setup();
    const spy = vi.fn();
    component.chapterChange.subscribe(spy);

    button('chapter-reader-previous')?.click();
    button('chapter-reader-next')?.click();
    expect(spy.mock.calls).toEqual([[0], [2]]);
  });

  it('honours canGoPrevious/canGoNext overrides and disabled state', () => {
    const { fixture, component, button } = setup({
      canGoPrevious: false,
      canGoNext: false,
    });
    const spy = vi.fn();
    component.chapterChange.subscribe(spy);
    (component as unknown as { goPrevious(): void; goNext(): void }).goPrevious();
    (component as unknown as { goPrevious(): void; goNext(): void }).goNext();
    expect(spy).not.toHaveBeenCalled();

    fixture.componentRef.setInput('canGoNext', true);
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    button('chapter-reader-next')?.click();
    expect(spy).not.toHaveBeenCalled();
    expect(fixture.nativeElement.className).toContain('magic-chapter-reader--disabled');
  });

  it('emits quizClick with the current chapter unless disabled or loading', () => {
    const { fixture, component, button } = setup();
    const spy = vi.fn();
    component.quizClick.subscribe(spy);

    button('chapter-reader-quiz')?.click();
    expect(spy).toHaveBeenCalledWith(1);

    fixture.componentRef.setInput('loading', true);
    fixture.detectChanges();
    (component as unknown as { startQuiz(): void }).startQuiz();
    expect(spy).toHaveBeenCalledTimes(1);

    fixture.componentRef.setInput('loading', false);
    fixture.componentRef.setInput('showQuizAction', false);
    fixture.detectChanges();
    expect(button('chapter-reader-quiz')).toBeNull();
  });

  it('shows loading, empty and error states', () => {
    const { fixture, host, component } = setup({ loading: true });
    expect(host.querySelector('[data-testid="chapter-reader-loading"]')).not.toBeNull();
    expect(host.className).toContain('magic-chapter-reader--loading');

    fixture.componentRef.setInput('loading', false);
    fixture.componentRef.setInput('paragraphs', []);
    fixture.componentRef.setInput('emptyMessage', 'Nothing here');
    fixture.detectChanges();
    expect(host.textContent).toContain('Nothing here');

    const retrySpy = vi.fn();
    component.retry.subscribe(retrySpy);
    fixture.componentRef.setInput('errorMessage', 'Network down');
    fixture.detectChanges();
    expect(host.textContent).toContain('Network down');
    (component as unknown as { handleRetry(): void }).handleRetry();
    expect(retrySpy).toHaveBeenCalledTimes(1);
  });

  it('applies size and color host classes', () => {
    const { host } = setup({ size: 'xl', color: 'tertiary', elevated: false });
    expect(host.className).toContain('magic-chapter-reader--size-xl');
    expect(host.className).toContain('magic-chapter-reader--color-tertiary');
  });
});
