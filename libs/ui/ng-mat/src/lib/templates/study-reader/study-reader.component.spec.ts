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
  toggleOutline(): void;
  setLauncherOpen(open: boolean): void;
  dismissPrompt(): void;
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
  const spies = {
    back: vi.fn(),
    chapter: vi.fn(),
    count: vi.fn(),
    start: vi.fn(),
    retry: vi.fn(),
    outline: vi.fn(),
    launcher: vi.fn(),
    dismiss: vi.fn(),
  };
  component.back.subscribe(spies.back);
  component.outlineCollapsedChange.subscribe(spies.outline);
  component.launcherOpenChange.subscribe(spies.launcher);
  component.quizPromptDismiss.subscribe(spies.dismiss);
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
      defaultMcqCount: 5,
      defaultLauncherOpen: true,
    });
    expect(host.querySelector('[data-testid="study"]')).not.toBeNull();
    expect(host.className).toContain('magic-study-reader-template--with-outline');
    const items = host.querySelectorAll<HTMLButtonElement>('.magic-study-reader-template__chapter');
    expect(items).toHaveLength(3);
    expect(items[1].getAttribute('aria-current')).toBe('page');
    expect(items[0].textContent).toContain('✓');
    expect(host.textContent).toContain('Black holes form when massive stars collapse.');
    expect(host.textContent).toContain('Everything up to chapter 2');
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
      launcherOpen: true,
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
    expect(host.textContent).not.toContain('No new multiple-choice questions yet.');
    fixture.componentRef.setInput('launcherOpen', true);
    fixture.detectChanges();
    expect(host.textContent).toContain('No new multiple-choice questions yet. Keep reading.');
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

  it('defaults the MCQ count to every available question', () => {
    const { component } = setup({ availableMcqCount: 14 });
    expect(component.currentMcqCount()).toBe(14);
  });

  it('collapses the outline, uncontrolled and controlled', () => {
    const { fixture, host, component, spies, button, internals } = setup({ chapters: CHAPTERS });
    expect(component.isOutlineCollapsed()).toBe(false);
    button('study-reader-toggle-outline')?.click();
    fixture.detectChanges();
    expect(spies.outline).toHaveBeenLastCalledWith(true);
    expect(host.className).toContain('magic-study-reader-template--outline-collapsed');
    expect(host.querySelectorAll('.magic-study-reader-template__chapter')).toHaveLength(0);
    expect(host.textContent).not.toContain('Chapters');

    fixture.componentRef.setInput('outlineCollapsed', false);
    fixture.detectChanges();
    internals.toggleOutline();
    fixture.detectChanges();
    expect(spies.outline).toHaveBeenLastCalledWith(true);
    expect(component.isOutlineCollapsed()).toBe(false);
    expect(host.querySelectorAll('.magic-study-reader-template__chapter')).toHaveLength(3);
  });

  it('shows a Practice button that expands into the launcher card', () => {
    const { fixture, host, component, spies, button, internals } = setup({ availableMcqCount: 3 });
    expect(host.querySelector('[data-testid="study-reader-launcher"]')).toBeNull();
    button('study-reader-open-launcher')?.click();
    fixture.detectChanges();
    expect(spies.launcher).toHaveBeenLastCalledWith(true);
    expect(host.className).toContain('magic-study-reader-template--launcher-open');
    expect(host.querySelector('[data-testid="study-reader-launcher"]')).not.toBeNull();
    expect(host.querySelector('[data-testid="study-reader-open-launcher"]')).toBeNull();
    button('study-reader-close-launcher')?.click();
    fixture.detectChanges();
    expect(spies.launcher).toHaveBeenLastCalledWith(false);
    expect(component.isLauncherOpen()).toBe(false);

    fixture.componentRef.setInput('launcherOpen', false);
    internals.setLauncherOpen(true);
    fixture.detectChanges();
    expect(component.isLauncherOpen()).toBe(false);
  });

  it('summarises progress and the overall score', () => {
    const { fixture, host, component } = setup({
      progress: { chaptersCompleted: 1, totalChapters: 3 },
    });
    expect(host.querySelector('[data-testid="study-reader-progress"]')?.textContent).toContain('1 of 3 chapters');
    expect(component.topicComplete()).toBe(false);
    fixture.componentRef.setInput('progress', { chaptersCompleted: 4, totalChapters: 3, scorePercent: 66.6 });
    fixture.detectChanges();
    expect(component.progressLabel()).toBe('3 of 3 chapters · Score 67%');
    expect(component.topicComplete()).toBe(true);
    fixture.componentRef.setInput('progress', undefined);
    fixture.detectChanges();
    expect(component.progressLabel()).toBe('');
    expect(host.querySelector('[data-testid="study-reader-progress"]')).toBeNull();
  });

  it('forwards the quiz prompt dialog state and its dismissal', () => {
    const { fixture, query, spies, internals } = setup({ availableMcqCount: 2, quizPromptOpen: true });
    const dialog = query('magic-dialog');
    expect(dialog.componentInstance.open()).toBe(true);
    expect(dialog.componentInstance.title()).toBe('Chapter 2 done');
    dialog.triggerEventHandler('closed', undefined);
    internals.dismissPrompt();
    expect(spies.dismiss).toHaveBeenCalledTimes(2);
    fixture.componentRef.setInput('progress', { chaptersCompleted: 3, totalChapters: 3, scorePercent: 80 });
    fixture.detectChanges();
    expect(dialog.componentInstance.title()).toBe('Topic complete!');
    expect(dialog.componentInstance.subtitle()).toBe('3 of 3 chapters · Score 80%');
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
