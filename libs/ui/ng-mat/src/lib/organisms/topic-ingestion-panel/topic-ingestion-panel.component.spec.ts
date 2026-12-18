import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import type { MagicIngestionValues } from '@mono-magic/atomic-design-interfaces';
import { MagicTopicIngestionPanelComponent } from './topic-ingestion-panel.component';

type Internals = {
  updateField<K extends keyof MagicIngestionValues>(key: K, value: MagicIngestionValues[K]): void;
  updateSource(value: unknown): void;
  updateContent(event: Event): void;
  handleSubmit(event?: Event): void;
  handleReset(): void;
  stages(): { id: string; state: string }[];
  sourceOptions(): { value: string; label: string }[];
};

function setup(inputs: Record<string, unknown> = {}) {
  TestBed.configureTestingModule({ imports: [MagicTopicIngestionPanelComponent] });
  const fixture = TestBed.createComponent(MagicTopicIngestionPanelComponent);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  const component = fixture.componentInstance;
  const host = fixture.nativeElement as HTMLElement;
  const submitted = vi.fn();
  const changed = vi.fn();
  const reset = vi.fn();
  component.submitted.subscribe(submitted);
  component.valuesChange.subscribe(changed);
  component.resetRequested.subscribe(reset);
  return {
    fixture,
    component,
    host,
    submitted,
    changed,
    reset,
    internals: component as unknown as Internals,
  };
}

describe('MagicTopicIngestionPanelComponent (ng-mat)', () => {
  it('renders the title, a Wikipedia query field and the disabled LLM hint', () => {
    const { host, component, internals } = setup({ title: 'Add a topic', testId: 'ingest' });
    expect(host.querySelector('[data-testid="ingest"]')).not.toBeNull();
    expect(host.textContent).toContain('Add a topic');
    expect(component.currentValues().source).toBe('wikipedia');
    expect(component.usesQuery()).toBe(true);
    expect(host.textContent).toContain('Wikipedia article title');
    expect(host.textContent).toContain('LLM tier is not configured');
    expect(host.querySelector('[data-testid="topic-ingestion-content"]')).toBeNull();
    expect(internals.sourceOptions().map((o) => o.value)).toEqual([
      'wikipedia',
      'raw-text',
      'markdown',
      'pdf',
      'epub',
    ]);
    expect(component.canSubmit()).toBe(false);
  });

  it('collects a Wikipedia query and submits only the fields the source uses', () => {
    const { component, internals, submitted, changed } = setup({ llmAvailable: true });
    internals.updateField('title', '  Black Hole ');
    internals.updateField('query', ' Black hole ');
    internals.updateField('content', 'ignored');
    internals.updateField('useLlm', true);
    expect(changed).toHaveBeenLastCalledWith(
      expect.objectContaining({ title: '  Black Hole ', useLlm: true }),
    );
    expect(component.canSubmit()).toBe(true);

    const event = new Event('submit');
    const preventDefault = vi.spyOn(event, 'preventDefault');
    internals.handleSubmit(event);
    expect(preventDefault).toHaveBeenCalled();
    expect(submitted).toHaveBeenCalledWith({
      title: 'Black Hole',
      source: 'wikipedia',
      query: 'Black hole',
      useLlm: true,
    });
  });

  it('switches to pasted content, ignores unknown sources and omits useLlm when unavailable', () => {
    const { fixture, host, component, internals, submitted } = setup();
    internals.updateSource('nope');
    internals.updateSource(42);
    expect(component.currentValues().source).toBe('wikipedia');

    internals.updateSource('markdown');
    fixture.detectChanges();
    expect(component.usesQuery()).toBe(false);
    expect(host.textContent).toContain('Markdown content');
    const textarea = host.querySelector<HTMLTextAreaElement>('[data-testid="topic-ingestion-content"]');
    if (!textarea) throw new Error('content textarea missing');
    textarea.value = '# Black holes\nRegions of spacetime.';
    textarea.dispatchEvent(new Event('input'));
    internals.updateField('title', 'Black Hole');
    fixture.detectChanges();
    expect(host.textContent).toContain('35 characters');

    internals.handleSubmit();
    expect(submitted).toHaveBeenCalledWith({
      title: 'Black Hole',
      source: 'markdown',
      content: '# Black holes\nRegions of spacetime.',
    });
  });

  it('uses a URL field for document sources and respects available sources', () => {
    const { fixture, host, component, internals } = setup({
      availableSources: ['pdf', 'raw-text'],
      showLlmToggle: false,
    });
    expect(component.currentValues().source).toBe('pdf');
    expect(host.textContent).toContain('Document URL');
    expect(host.querySelector('[data-testid="topic-ingestion-llm"]')).toBeNull();
    expect(internals.sourceOptions()).toHaveLength(2);

    fixture.componentRef.setInput('availableSources', []);
    fixture.detectChanges();
    expect(component.currentValues().source).toBe('wikipedia');
  });

  it('honours controlled and default values', () => {
    const { fixture, component, internals, submitted } = setup({
      defaultValues: { title: 'Default', query: 'Neutron star' },
    });
    expect(component.currentValues().title).toBe('Default');
    expect(component.canSubmit()).toBe(true);

    fixture.componentRef.setInput('values', { title: 'Controlled', source: 'raw-text', content: '' });
    fixture.detectChanges();
    internals.updateField('title', 'Typed');
    expect(component.currentValues().title).toBe('Controlled');
    expect(component.canSubmit()).toBe(false);
    internals.handleSubmit();
    expect(submitted).not.toHaveBeenCalled();
  });

  it('locks the form while a job runs and tracks stages', () => {
    const { fixture, host, component, internals, changed, reset } = setup({
      defaultValues: { title: 'Black Hole', query: 'Black hole' },
      progress: { stage: 'extracting', percent: 55, message: 'Extracting keywords' },
    });
    expect(component.jobActive()).toBe(true);
    expect(component.locked()).toBe(true);
    expect(component.canSubmit()).toBe(false);
    expect(internals.stages().map((s) => s.state)).toEqual([
      'done',
      'done',
      'current',
      'upcoming',
      'upcoming',
    ]);
    expect(host.textContent).toContain('Extracting keywords · 55%');
    expect(host.className).toContain('magic-topic-ingestion-panel--stage-extracting');

    internals.updateField('title', 'Changed');
    expect(changed).not.toHaveBeenCalled();
    internals.handleReset();
    expect(reset).not.toHaveBeenCalled();

    fixture.componentRef.setInput('progress', { stage: 'pending', percent: 0 });
    fixture.detectChanges();
    expect(host.textContent).toContain('Queued · 0%');
    expect(component.stageLabel('generating')).toBe('Questions');
  });

  it('shows the ready state and resets to defaults', () => {
    const { fixture, host, component, internals, reset } = setup({
      defaultValues: { title: 'Black Hole' },
      progress: { stage: 'ready', percent: 100 },
    });
    internals.updateField('title', 'ignored while locked');
    expect(component.jobEnded()).toBe(true);
    expect(internals.stages().every((s) => s.state === 'done')).toBe(true);
    const resetButton =
      host.querySelector<HTMLButtonElement>('[data-testid="topic-ingestion-reset"] button') ??
      host.querySelector<HTMLButtonElement>('button[data-testid="topic-ingestion-reset"]');
    expect(resetButton).not.toBeNull();
    resetButton?.click();
    expect(reset).toHaveBeenCalledTimes(1);
    expect(component.currentValues().title).toBe('Black Hole');

    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    internals.handleReset();
    expect(reset).toHaveBeenCalledTimes(1);
  });

  it('shows failure, form errors, field errors and host classes', () => {
    const { host } = setup({
      progress: { stage: 'failed', percent: 30, message: 'Wikipedia returned 404' },
      errors: { form: 'Could not start ingestion.', title: 'Title is required' },
      size: 'xl',
      color: 'secondary',
      elevated: true,
      loading: true,
      disabled: true,
    });
    expect(host.textContent).toContain('Ingestion failed');
    expect(host.textContent).toContain('Wikipedia returned 404');
    expect(host.textContent).toContain('Could not start ingestion.');
    expect(host.textContent).toContain('Title is required');
    expect(host.querySelector('[data-testid="topic-ingestion-progress"]')).toBeNull();
    expect(host.className).toContain('magic-topic-ingestion-panel--size-xl');
    expect(host.className).toContain('magic-topic-ingestion-panel--disabled');
    expect(host.className).toContain('magic-topic-ingestion-panel--loading');
    expect(host.className).toContain('magic-topic-ingestion-panel--stage-failed');
  });

  it('falls back to a default failure message', () => {
    const { host } = setup({ progress: { stage: 'failed', percent: 0 } });
    expect(host.textContent).toContain('The job stopped before the topic was ready.');
  });
});
