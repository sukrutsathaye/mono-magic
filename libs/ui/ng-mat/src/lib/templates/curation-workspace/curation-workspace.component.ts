import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
  signal,
} from '@angular/core';
import type {
  CurationWorkspaceTemplateProps,
  MagicCurationIngestionProps,
  MagicCurationKeywordsProps,
  MagicCurationQuestionsProps,
  MagicCurationWorkspaceTab,
  MagicIngestionValues,
  MagicKeywordDecision,
  MagicQuestionCurationFilter,
  TabItem,
} from '@mono-magic/atomic-design-interfaces';
import { CURATION_WORKSPACE_TABS } from '@mono-magic/atomic-design-interfaces';
import { MagicButtonComponent } from '../../atoms/button/button.component';
import type { SignalProps } from '../../core/signal-props';
import {
  MagicTabPanelDirective,
  MagicTabsComponent,
} from '../../molecules/tabs/tabs.component';
import { MagicKeywordCurationDeckComponent } from '../../organisms/keyword-curation-deck/keyword-curation-deck.component';
import { MagicQuestionCurationPanelComponent } from '../../organisms/question-curation-panel/question-curation-panel.component';
import { MagicTopicIngestionPanelComponent } from '../../organisms/topic-ingestion-panel/topic-ingestion-panel.component';

export type {
  MagicCurationIngestionProps,
  MagicCurationKeywordsProps,
  MagicCurationQuestionsProps,
  MagicCurationWorkspaceTab,
};

type CurationWorkspaceTemplateSignalInputs = Omit<
  CurationWorkspaceTemplateProps,
  | 'onBack'
  | 'onTabChange'
  | 'onKeywordDecision'
  | 'onKeywordIndexChange'
  | 'onKeywordFinish'
  | 'onQuestionApprovalChange'
  | 'onQuestionPromptSave'
  | 'onQuestionFilterChange'
  | 'onQuestionSearchChange'
  | 'onIngestionValuesChange'
  | 'onIngestionSubmit'
  | 'onIngestionReset'
>;

const TAB_META: Record<MagicCurationWorkspaceTab, { label: string; icon: string }> = {
  keywords: { label: 'Keywords', icon: 'label' },
  questions: { label: 'Questions', icon: 'quiz' },
  ingestion: { label: 'Content', icon: 'upload_file' },
};

/**
 * Angular 22 Material 3 standalone implementation of `MagicCurationWorkspaceTemplate` (Template).
 *
 * The teacher/admin workspace for one topic: a header with a back link, then
 * `MagicTabsComponent` with `MagicKeywordCurationDeckComponent`,
 * `MagicQuestionCurationPanelComponent` and `MagicTopicIngestionPanelComponent`.
 * Pending keyword and question counts show as tab badges. Organism outputs are
 * re-emitted with `keyword*`, `question*` and `ingestion*` prefixes.
 *
 * @example
 * ```html
 * <magic-curation-workspace-template
 *   topicTitle="Black Hole"
 *   [keywords]="{ keywords: keywords() }"
 *   [questions]="{ questions: questions(), savingIds: saving() }"
 *   (keywordDecision)="decide($event.keywordId, $event.decision)"
 *   (questionApprovalChange)="approve($event.questionId, $event.approved)"
 * />
 * ```
 */
@Component({
  selector: 'magic-curation-workspace-template',
  standalone: true,
  imports: [
    MagicButtonComponent,
    MagicKeywordCurationDeckComponent,
    MagicQuestionCurationPanelComponent,
    MagicTabPanelDirective,
    MagicTabsComponent,
    MagicTopicIngestionPanelComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.id]': 'null',
    '[class]': 'hostClasses()',
  },
  templateUrl: './curation-workspace.component.html',
  styleUrl: './curation-workspace.component.scss',
})
export class MagicCurationWorkspaceTemplateComponent
  implements SignalProps<CurationWorkspaceTemplateSignalInputs>
{
  /** Id applied to the page (removed from the host). */
  readonly id = input<string>();
  /** Rendered as `data-testid` on the page. */
  readonly testId = input<string>();
  /** Accessible name of the main region. */
  readonly ariaLabel = input<string>();
  /** Topic title shown in the header and the keyword deck. */
  readonly topicTitle = input.required<string>();
  /** Text under the title. */
  readonly subtitle = input<string>();
  /** Back link label. */
  readonly backLabel = input<string>('Back to library');
  /** Tabs to show, in order. */
  readonly availableTabs = input<readonly MagicCurationWorkspaceTab[] | undefined>(undefined);
  /** Controlled active tab. */
  readonly activeTab = input<MagicCurationWorkspaceTab | undefined>(undefined);
  /** Initial active tab when uncontrolled. */
  readonly defaultTab = input<MagicCurationWorkspaceTab | undefined>(undefined);
  /** Keyword deck props. */
  readonly keywords = input<MagicCurationKeywordsProps | undefined>(undefined);
  /** Question panel props. */
  readonly questions = input<MagicCurationQuestionsProps | undefined>(undefined);
  /** Ingestion panel props. */
  readonly ingestion = input<MagicCurationIngestionProps | undefined>(undefined);

  /** Emits when the back link is activated. */
  readonly back = output<void>();
  /** Emits the active tab when it changes. */
  readonly tabChange = output<MagicCurationWorkspaceTab>();
  /** Emits `{ keywordId, decision }`. */
  readonly keywordDecision = output<{ keywordId: string; decision: MagicKeywordDecision }>();
  /** Emits the keyword deck index. */
  readonly keywordIndexChange = output<number>();
  /** Emits when keyword review is finished. */
  readonly keywordFinished = output<void>();
  /** Emits `{ questionId, approved }`. */
  readonly questionApprovalChange = output<{ questionId: string; approved: boolean }>();
  /** Emits `{ questionId, prompt }` when an edited prompt is saved. */
  readonly questionPromptSave = output<{ questionId: string; prompt: string }>();
  /** Emits the question filter. */
  readonly questionFilterChange = output<MagicQuestionCurationFilter>();
  /** Emits the question search query. */
  readonly questionSearchChange = output<string>();
  /** Emits the ingestion form values. */
  readonly ingestionValuesChange = output<MagicIngestionValues>();
  /** Emits the values when ingestion starts. */
  readonly ingestionSubmitted = output<MagicIngestionValues>();
  /** Emits when the ingestion panel is reset after a job. */
  readonly ingestionReset = output<void>();

  private readonly internalTab = signal<MagicCurationWorkspaceTab | undefined>(undefined);

  /** Tabs shown, in order. */
  readonly tabs = computed<readonly MagicCurationWorkspaceTab[]>(() => {
    const explicit = this.availableTabs();
    if (explicit && explicit.length > 0) {
      return explicit;
    }
    const provided: Record<MagicCurationWorkspaceTab, unknown> = {
      keywords: this.keywords(),
      questions: this.questions(),
      ingestion: this.ingestion(),
    };
    const withProps = CURATION_WORKSPACE_TABS.filter((tab) => provided[tab] !== undefined);
    return withProps.length > 0 ? withProps : CURATION_WORKSPACE_TABS;
  });

  /** Effective active tab, always one of `tabs()`. */
  readonly currentTab = computed<MagicCurationWorkspaceTab>(() => {
    const tabs = this.tabs();
    const requested = this.activeTab() ?? this.internalTab() ?? this.defaultTab();
    return requested !== undefined && tabs.includes(requested) ? requested : tabs[0];
  });

  /** Keywords still awaiting a decision. */
  readonly pendingKeywordCount = computed(
    () => (this.keywords()?.keywords ?? []).filter((k) => !k.decision).length,
  );

  /** Questions not yet approved. */
  readonly pendingQuestionCount = computed(
    () => (this.questions()?.questions ?? []).filter((q) => !q.approved).length,
  );

  protected readonly tabItems = computed<TabItem[]>(() =>
    this.tabs().map((tab) => {
      const pending =
        tab === 'keywords'
          ? this.pendingKeywordCount()
          : tab === 'questions'
            ? this.pendingQuestionCount()
            : 0;
      return {
        id: tab,
        label: TAB_META[tab].label,
        icon: TAB_META[tab].icon,
        ...(pending > 0 ? { badgeContent: pending } : {}),
      };
    }),
  );

  protected readonly hostClasses = computed(() =>
    ['magic-curation-workspace-template', `magic-curation-workspace-template--tab-${this.currentTab()}`].join(' '),
  );

  protected handleTabChange(id: string): void {
    const next = this.tabs().find((tab) => tab === id);
    if (next === undefined || next === this.currentTab()) {
      return;
    }
    if (this.activeTab() === undefined) {
      this.internalTab.set(next);
    }
    this.tabChange.emit(next);
  }
}
