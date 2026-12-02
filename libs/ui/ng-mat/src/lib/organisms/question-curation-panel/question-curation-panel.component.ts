import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { MatInput } from '@angular/material/input';
import type {
  AtomicSize,
  ChipItem,
  ColorIntent,
  MagicCurationQuestion,
  MagicQuestionCurationFilter,
  QuestionCurationPanelOrganismProps,
} from '@mono-magic/atomic-design-interfaces';
import { QUESTION_CURATION_FILTERS } from '@mono-magic/atomic-design-interfaces';
import { MagicButtonComponent } from '../../atoms/button/button.component';
import { MagicChipComponent } from '../../atoms/chip/chip.component';
import { MagicProgressIndicatorComponent } from '../../atoms/progress-indicator/progress-indicator.component';
import { MagicSlideToggleComponent } from '../../atoms/slide-toggle/slide-toggle.component';
import type { SignalProps } from '../../core/signal-props';
import { MagicCardComponent } from '../../molecules/card/card.component';
import { MagicFormFieldComponent } from '../../molecules/form-field/form-field.component';
import { MagicSearchBarComponent } from '../../molecules/search-bar/search-bar.component';

export type { MagicCurationQuestion, MagicQuestionCurationFilter };

type QuestionCurationPanelSignalInputs = Omit<
  QuestionCurationPanelOrganismProps,
  'onApprovalChange' | 'onPromptSave' | 'onFilterChange' | 'onSearchChange'
>;

const FILTER_LABEL: Record<MagicQuestionCurationFilter, string> = {
  all: 'All',
  pending: 'Pending',
  approved: 'Approved',
};

/**
 * Angular 22 Material 3 standalone implementation of `MagicQuestionCurationPanel` (Organism).
 *
 * Composes `MagicCardComponent`, `MagicChipComponent`, `MagicSearchBarComponent`,
 * `MagicSlideToggleComponent`, `MagicFormFieldComponent` (wrapping a Material
 * `textarea`) and `MagicButtonComponent` into a filterable list of generated
 * questions. Teachers approve a question with its toggle, or edit the prompt
 * in place and save or cancel.
 *
 * @example
 * ```html
 * <magic-question-curation-panel
 *   [questions]="questions()"
 *   [savingIds]="saving()"
 *   (approvalChange)="approve($event.questionId, $event.approved)"
 *   (promptSave)="rename($event.questionId, $event.prompt)"
 * />
 * ```
 */
@Component({
  selector: 'magic-question-curation-panel',
  standalone: true,
  imports: [
    MatInput,
    MagicButtonComponent,
    MagicCardComponent,
    MagicChipComponent,
    MagicFormFieldComponent,
    MagicProgressIndicatorComponent,
    MagicSearchBarComponent,
    MagicSlideToggleComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.id]': 'null',
    '[class]': 'hostClasses()',
  },
  templateUrl: './question-curation-panel.component.html',
  styleUrl: './question-curation-panel.component.scss',
})
export class MagicQuestionCurationPanelComponent
  implements SignalProps<QuestionCurationPanelSignalInputs>
{
  /** Id applied to the inner panel region (removed from the host). */
  readonly id = input<string>();
  /** Rendered as `data-testid` on the panel region. */
  readonly testId = input<string>();
  /** Accessible name of the panel region. */
  readonly ariaLabel = input<string>();
  /** Optional heading. */
  readonly title = input<string>();
  /** Questions to curate. */
  readonly questions = input<readonly MagicCurationQuestion[]>([]);
  /** Controlled approval filter. */
  readonly filter = input<MagicQuestionCurationFilter | undefined>(undefined);
  /** Initial approval filter when uncontrolled. */
  readonly defaultFilter = input<MagicQuestionCurationFilter>('all');
  /** Renders the search bar. */
  readonly searchable = input<boolean>(true);
  /** Two-way bindable search query. */
  readonly searchQuery = model<string>('');
  /** Ids of questions being saved. */
  readonly savingIds = input<readonly string[]>([]);
  /** Maximum prompt length while editing. */
  readonly maxPromptLength = input<number>(1000);
  /** Message shown when there are no questions. */
  readonly emptyMessage = input<string>('No questions have been generated yet.');
  /** Message shown when nothing matches the filter or search. */
  readonly emptyFilterMessage = input<string>('No questions match.');
  /** Applies raised card styling. */
  readonly elevated = input<boolean>(false);
  /** Semantic color intent. */
  readonly color = input<ColorIntent>('primary');
  /** Density preset. */
  readonly size = input<AtomicSize>('md');
  /** Disables every control. */
  readonly disabled = input<boolean>(false);
  /** Shows a loading bar. */
  readonly loading = input<boolean>(false);

  /** Emits `{ questionId, approved }` when a toggle changes. */
  readonly approvalChange = output<{ questionId: string; approved: boolean }>();
  /** Emits `{ questionId, prompt }` with the trimmed prompt when an edit is saved. */
  readonly promptSave = output<{ questionId: string; prompt: string }>();
  /** Emits the approval filter when it changes. */
  readonly filterChange = output<MagicQuestionCurationFilter>();
  /** Emits the search query on every change. */
  readonly searchChange = output<string>();

  private readonly internalFilter = signal<
    MagicQuestionCurationFilter | undefined
  >(undefined);

  /** Id of the question being edited, if any. */
  readonly editingId = signal<string | undefined>(undefined);
  /** Draft prompt of the question being edited. */
  readonly draft = signal('');

  /** Effective approval filter. */
  readonly currentFilter = computed<MagicQuestionCurationFilter>(
    () => this.filter() ?? this.internalFilter() ?? this.defaultFilter(),
  );

  /** Approved question count. */
  readonly approvedCount = computed(
    () => this.questions().filter((q) => q.approved).length,
  );

  /** Questions matching the filter and search. */
  readonly visibleQuestions = computed<readonly MagicCurationQuestion[]>(() => {
    const filter = this.currentFilter();
    const query = this.searchQuery().trim().toLowerCase();
    return this.questions().filter((question) => {
      if (filter === 'approved' && !question.approved) {
        return false;
      }
      if (filter === 'pending' && question.approved) {
        return false;
      }
      return (
        !query ||
        question.keyword.toLowerCase().includes(query) ||
        question.prompt.toLowerCase().includes(query)
      );
    });
  });

  /** True when the current draft can be saved. */
  readonly canSave = computed(() => {
    const id = this.editingId();
    const draft = this.draft().trim();
    const original = this.questions().find((q) => q.id === id)?.prompt;
    return (
      id !== undefined &&
      !this.isSaving(id) &&
      draft.length > 0 &&
      draft.length <= this.maxPromptLength() &&
      draft !== original
    );
  });

  protected readonly filterChips = computed<ChipItem[]>(() => {
    const total = this.questions().length;
    const approved = this.approvedCount();
    const counts: Record<MagicQuestionCurationFilter, number> = {
      all: total,
      pending: total - approved,
      approved,
    };
    return QUESTION_CURATION_FILTERS.map((filter) => ({
      id: filter,
      label: `${FILTER_LABEL[filter]} (${counts[filter]})`,
      selected: filter === this.currentFilter(),
      disabled: this.disabled(),
    }));
  });

  protected readonly hostClasses = computed(() =>
    [
      'magic-question-curation-panel',
      `magic-question-curation-panel--size-${this.size()}`,
      `magic-question-curation-panel--color-${this.color()}`,
      this.disabled() ? 'magic-question-curation-panel--disabled' : '',
      this.loading() ? 'magic-question-curation-panel--loading' : '',
    ]
      .filter(Boolean)
      .join(' '),
  );

  /** True while `questionId` is being saved. */
  isSaving(questionId: string): boolean {
    return this.savingIds().includes(questionId);
  }

  protected handleFilterChip(event: { chip: ChipItem; selected: boolean }): void {
    if (this.disabled()) {
      return;
    }
    const next = (event.selected ? event.chip.id : 'all') as MagicQuestionCurationFilter;
    if (this.filter() === undefined) {
      this.internalFilter.set(next);
    }
    this.filterChange.emit(next);
  }

  protected handleSearch(query: string): void {
    this.searchQuery.set(query);
    this.searchChange.emit(query);
  }

  protected toggleApproval(question: MagicCurationQuestion, approved: boolean): void {
    if (this.disabled() || this.isSaving(question.id)) {
      return;
    }
    this.approvalChange.emit({ questionId: question.id, approved });
  }

  protected startEdit(question: MagicCurationQuestion): void {
    if (this.disabled() || this.isSaving(question.id)) {
      return;
    }
    this.editingId.set(question.id);
    this.draft.set(question.prompt);
  }

  protected updateDraft(event: Event): void {
    this.draft.set((event.target as HTMLTextAreaElement).value);
  }

  protected cancelEdit(): void {
    this.editingId.set(undefined);
    this.draft.set('');
  }

  protected saveEdit(): void {
    const id = this.editingId();
    if (id === undefined || !this.canSave()) {
      return;
    }
    this.promptSave.emit({ questionId: id, prompt: this.draft().trim() });
    this.cancelEdit();
  }
}
