import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import type { MagicStudyReaderReaderProps } from '@mono-magic/atomic-design-interfaces';
import { MagicStudyReaderTemplateComponent } from './study-reader.component';

const READER: MagicStudyReaderReaderProps = {
  topicTitle: 'Black Hole',
  chapterTitle: 'Formation',
  chapterIndex: 1,
  totalChapters: 3,
  paragraphs: [{ index: 10, text: 'Black holes form when massive stars collapse.' }],
};

const CHAPTERS = [
  { index: 0, title: 'Overview', read: true },
  { index: 1, title: 'Formation' },
  { index: 2, title: 'Observation' },
];

type Internals = {
  handleChapter(index: number): void;
  handleMcqCount(value: number): void;
  launch(kind: 'mcq' | 'subjective'): void;
};

function setup(inputs: Record<string, unknown> = {}) {
  TestBed.configureTestingModule({ imports: [MagicStudyReaderTemplateComponent] });
  const fixture = TestBed.createComponent(MagicStudyReaderTemplateComponent);
  fixture.componentRef.setInput('reader', READER);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  const component = fixture.componentInstance;
  const host = fixture.nativeElement as HTMLElement;
  const spies = { back: vi.fn(), chapter: vi.fn(), count: vi.fn(), start: vi.fn(), retry: vi.fn() };
  component.back.subscribe(spies.back);
  component.chapterChange.subscribe(spies.chapter);
  component.mcqCountChange.subscribe(spies.count);
  component.startQuiz.subscribe(spies.start);
  component.retry.subscribe(spies.retry);
  const button = (testId: string) =>
    host.querySelector<HTMLButtonElement>(`[data-testid="${testId}"] button`) ??
    host.querySelector<HTMLButtonElement>(`button[data-testid="${testId}"]`);
  const query = (name: string) => fixture.debugElement.query((el) => el.name === name);
  return { fixture, component, host, spies, button, query, internals: component as unknown as Internals };
}

describe('MagicStudyReaderTemplateComponent (ng-mat)', () => {
  it('renders the outline, reader and launcher and navigates chapters', () => {
    const { host, spies, button } = setup({
      testId: 'study',
      chapters: CHAPTERS,
      availableMcqCount: 8,
      availableSubjectiveCount: 3,
    });
    expect(host.querySelector('[data-testid="study"]')).not.toBeNull();
    expect(host.className).toContain('magic-study-reader-template--with-outline');
    const items = host.querySelectorAll<HTMLButtonElement>('.magic-study-reader-template__chapter');
    expect(items).toHaveLength(3);
    expect(items[1].getAttribute('aria-current')).toBe('page');
    expect(items[0].textContent).toContain('✓');
    expect(host.textContent).toContain('Black holes form when massive stars collapse.');
    expect(host.textContent).toContain('Practice this chapter');
    expect(host.textContent).toContain('5 of 8');
    expect(host.textContent).toContain('Written questions (3)');

    items[1].click();
    items[2].click();
    expect(spies.chapter.mock.calls).toEqual([[2]]);
    button('study-reader-back')?.click();
    expect(spies.back).toHaveBeenCalledTimes(1);
  });

  it('launches MCQ and written quizzes with the chosen count', () => {
    const { fixture, component, internals, spies, button } = setup({
      availableMcqCount: 8,
      availableSubjectiveCount: 2,
    });
    internals.handleMcqCount(3);
    fixture.detectChanges();
    expect(spies.count).toHaveBeenLastCalledWith(3);
    button('study-reader-start-mcq')?.click();
    expect(spies.start).toHaveBeenLastCalledWith({ kind: 'mcq', chapterIndex: 1, questionCount: 3 });
    button('study-reader-start-subjective')?.click();
    expect(spies.start).toHaveBeenLastCalledWith({ kind: 'subjective', chapterIndex: 1 });

    internals.handleMcqCount(40);
    expect(component.currentMcqCount()).toBe(8);
    internals.handleMcqCount(0);
    expect(component.currentMcqCount()).toBe(1);
  });

  it('respects a controlled count and clamps the default to availability', () => {
    const { fixture, component, internals, spies } = setup({ availableMcqCount: 4, mcqCount: 2 });
    internals.handleMcqCount(4);
    expect(component.currentMcqCount()).toBe(2);
    expect(spies.count).toHaveBeenLastCalledWith(2);

    fixture.componentRef.setInput('mcqCount', undefined);
    fixture.detectChanges();
    expect(component.currentMcqCount()).toBe(4);
  });

  it('disables launches without questions and while locked', () => {
    const { fixture, host, component, internals, spies } = setup({ chapters: CHAPTERS });
    expect(component.currentMcqCount()).toBe(0);
    expect(host.textContent).toContain('No multiple-choice questions for this chapter yet.');
    internals.launch('mcq');
    internals.launch('subjective');
    expect(spies.start).not.toHaveBeenCalled();

    fixture.componentRef.setInput('availableMcqCount', 5);
    fixture.componentRef.setInput('reader', { ...READER, loading: true });
    fixture.detectChanges();
    expect(component.locked()).toBe(true);
    expect(host.className).toContain('magic-study-reader-template--locked');
    internals.launch('mcq');
    internals.handleChapter(0);
    expect(spies.start).not.toHaveBeenCalled();
    expect(spies.chapter).not.toHaveBeenCalled();
  });

  it('re-emits reader navigation, quiz and retry events', () => {
    const { query, spies } = setup({ availableMcqCount: 6, defaultMcqCount: 4 });
    const reader = query('magic-chapter-reader');
    reader.triggerEventHandler('chapterChange', 2);
    reader.triggerEventHandler('quizClick', 1);
    reader.triggerEventHandler('retry', undefined);
    expect(spies.chapter).toHaveBeenCalledWith(2);
    expect(spies.start).toHaveBeenCalledWith({ kind: 'mcq', chapterIndex: 1, questionCount: 4 });
    expect(spies.retry).toHaveBeenCalledTimes(1);
  });
});
