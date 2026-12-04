# `@mono-magic/atomic-design-interfaces` (`atomic-design-interfaces`)

Framework-agnostic TypeScript Atomic Design component contracts (`Atoms`, `Molecules`, `Organisms`, `Templates`) and shared semantic design tokens (`ColorIntent`, `AtomicSize`, `ButtonShape`, `FormFieldAppearance`) powering 1:1 prop and behavioral parity across `react-mui`, `ng-mat`, `rn-paper`, `fl-mat` (mirrored in Dart), `vue-vuetify`, and `svelte-tw`.

## Architectural Rules

- **Tags**: `scope:ui`, `type:interfaces`, `lang:ts`
- **Workspace Dependencies**: `@mono-magic/proto-ui-contracts` only (re-exported through the `./proto` entry point).
- **Domain Boundary**: Contracts only. No runtime logic, styling, or I/O, and no imports from `scope:data-access`, `scope:utils`, or `scope:features`. Every concrete UI library (`react-mui`, `ng-mat`, `rn-paper`, `vue-vuetify`, `svelte-tw`) implements these interfaces, and `fl-mat` mirrors them in Dart.
- **Zero Framework Dependencies**: Pure TypeScript interfaces and type aliases with zero imports from React, Angular, Vue, Svelte, or vendor UI kits.
- **Bottom-Up Tier Hierarchy**:
  - `src/lib/common/` — Shared tier primitives and semantic tokens (`AtomicTier`, `ATOMIC_TIERS`, `ColorIntent`, `AtomicSize`, `BaseAtomicProps`, `BaseAtomProps`).
  - `src/lib/atoms/` — 11 foundational Atom contracts (`*AtomProps`).
  - `src/lib/molecules/` — 17 composite Molecule contracts (`*MoleculeProps`).
  - `src/lib/organisms/` — 6 Core Organism contracts (`AuthFormOrganismProps`, `DataTableOrganismProps`, `NavbarOrganismProps`, `NotificationFeedOrganismProps`, `MagicShowcaseCatalogProps`, `SidebarOrganismProps`) and Reflective Learning domain organisms (`TopicCatalogGridOrganismProps`, `ChapterReaderOrganismProps`, `McqQuizRunnerOrganismProps`, `SubjectiveQuizRunnerOrganismProps`, `KeywordCurationDeckOrganismProps`, `QuestionCurationPanelOrganismProps`, `TopicIngestionPanelOrganismProps`, `QuizResultSummaryOrganismProps`).
  - `src/lib/templates/` — Page Template contracts: `PageLayoutTemplateProps` extension point plus Reflective Learning `AuthTemplateProps`, `TopicLibraryTemplateProps`, `StudyReaderTemplateProps`, `AssessmentTemplateProps` and `CurationWorkspaceTemplateProps`.
  - `src/proto.ts` (`./proto`) — Re-exports generated TypeScript enums, tokens, and `PageGraphDocument` AST from workspace package `@mono-magic/proto-ui-contracts` ([`libs/ui/proto-ui-contracts`](../proto-ui-contracts/README.md)).

---

## Official Documentation & References

| Topic / Standard | Reference | Why It Is Used Here |
| :--- | :--- | :--- |
| **Atomic Design** | [Atomic Design by Brad Frost](https://atomicdesign.bradfrost.com/) | Defines the strict bottom-up `Atoms → Molecules → Organisms → Templates` contract hierarchy. |
| **WCAG 2.1 AA** | [W3C WCAG 2.1 Guidelines](https://www.w3.org/TR/WCAG21/) | Mandates contrast, keyboard navigation, and accessible naming semantics across all component contracts. |
| **WAI-ARIA APG** | [WAI-ARIA Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/) | Reference keyboard & role patterns for Dialog, Tabs, Accordion, Menu, Select, Slider, and Breadcrumbs. |
| **Material Design 3** | [Material Design 3 Spec](https://m3.material.io/) | Shared visual intent & surface hierarchy (`filled`, `tonal`, `outlined`, `elevated`, `text`). |
| **UI Proto Contracts** | [`proto-ui-contracts`](../proto-ui-contracts/README.md) | Language-agnostic `.proto` source for shared UI enums, design tokens, and XYFlow `PageGraph` AST. |

---

## Contract Catalog

### Atoms (11)

| Contract Interface | Module | Description |
| --- | --- | --- |
| `BadgeAtomProps` | `atoms/badge.interface.ts` | Notification badge overlay (`content`, `dot`, `maxCount`, `position`, `overlap`, `hidden`, `disabled`). |
| `ButtonAtomProps` | `atoms/button.interface.ts` | Action button (`variant`: `filled`/`tonal`/`outlined`/`elevated`/`text`, `kind`: `standard`/`icon`/`fab`/`mini-fab`/`extended-fab`, `shape`, `loading`, `disabledInteractive`). |
| `ButtonToggleAtomProps` | `atoms/button-toggle.interface.ts` | Segmented toggle group supporting single (`value`) and multi-selection (`values` / `multiple`), horizontal/vertical layout, and `standard`/`legacy` appearance. |
| `CheckBoxAtomProps` | `atoms/check-box.interface.ts` | Tri-state checkbox (`checked`, `indeterminate`) and recursive hierarchical `CheckBoxTask` trees. |
| `ChipAtomProps` | `atoms/chip.interface.ts` | Interactive chip (`basic`, `selectable`, `removable`, `editable`, `draggable`) and chip lists (`items`). |
| `ProgressIndicatorAtomProps` | `atoms/progress-indicator.interface.ts` | Linear (`bar`) and circular (`spinner`) progress indicators (`determinate`, `indeterminate`, `buffer`, `query`). |
| `RadioButtonAtomProps` | `atoms/radio-button.interface.ts` | Radio group (`options`, `value`, `orientation`, `labelPosition`, `disabledInteractive`). |
| `SlideToggleAtomProps` | `atoms/slide-toggle.interface.ts` | Switch control (`checked`, `hideIcon`, `labelPosition`, `disabledInteractive`). |
| `SliderAtomProps` | `atoms/slider.interface.ts` | Single-thumb (`value`) and dual-thumb (`range`, `rangeStart`, `rangeEnd`) slider with `step`, `discrete`, `showTickMarks`, and `displayWith`. |
| `TextInputAtomProps` | `atoms/text-input.interface.ts` | Bare text input control (`type`, `value`, `placeholder`, `readOnly`, `maxLength`, `multiline`) binding automatically to `FormFieldMoleculeProps`. |
| `ToolTipAtomProps` | `atoms/tool-tip.interface.ts` | Accessible tooltip wrapper (`message`, `position`, `showDelay`, `hideDelay`, `touchGestures`, `disabled`). |

### Molecules (17)

| Contract Interface | Module | Description |
| --- | --- | --- |
| `AccordionMoleculeProps` | `molecules/accordion.interface.ts` | Expandable disclosure panels (`items`, `multiple`, `expandedIds`, `variant`: `outlined`/`filled`/`flush`, `togglePosition`). |
| `AlertMoleculeProps` | `molecules/alert.interface.ts` | Inline contextual status banner (`severity`/`color`, `variant`: `tonal`/`filled`/`outlined`, `title`, `description`, `dismissible`, `actions`). |
| `AvatarMoleculeProps` | `molecules/avatar.interface.ts` | User/entity representation (`src`, `alt`, `initials`, `icon`, `shape`: `circle`/`rounded`/`square`, `status`, `group`). |
| `BreadcrumbsMoleculeProps` | `molecules/breadcrumbs.interface.ts` | Hierarchical navigation trail (`items`, `separator`, `maxItems`, `itemsBeforeCollapse`, `itemsAfterCollapse`). |
| `CardMoleculeProps` | `molecules/card.interface.ts` | Content surface composing `MagicButton` actions and `MagicChip` tags (`appearance`: `outlined`/`raised`, `variant`, `imageSize`). |
| `DatePickerMoleculeProps` | `molecules/date-picker.interface.ts` | Single-date (`value`) and date-range (`mode: 'range'`, `rangeValue`) calendar picker with `minDate`, `maxDate`, `presets`, and `MagicFormField` integration. |
| `DialogMoleculeProps` | `molecules/dialog.interface.ts` | Accessible modal dialog (`open`, `title`, `subtitle`, `content`, `size`: `sm`/`md`/`lg`/`fullscreen`, `dismissible`, `scrollable`, `actions`). |
| `FormFieldMoleculeProps` | `molecules/form-field.interface.ts` | Form control container (`appearance`: `outlined`/`filled`, `floatLabel`, `hint`, `errorText`/`errorMessage`, `prefix`, `suffix`, `subscriptSizing`). |
| `ListItemMoleculeProps` | `molecules/list-item.interface.ts` | Structured row item (`title`, `subtitle`, `overline`, `leadingAvatar`/`leadingIcon`, `trailingBadge`/`trailingMeta`, `selectable`, `selected`, `divider`). |
| `MenuMoleculeProps` | `molecules/menu.interface.ts` | Action dropdown menu with `MagicButton` trigger and recursive nested submenus (`items`, `triggerType`, `xPosition`, `yPosition`). |
| `PaginationMoleculeProps` | `molecules/pagination.interface.ts` | Page navigation bar (`page`, `totalPages`, `totalItems`, `pageSize`, `pageSizeOptions`, `siblingCount`, `showFirstLast`, `variant`). |
| `RatingMoleculeProps` | `molecules/rating.interface.ts` | Interactive star/icon rating control (`value`, `max`, `precision`: `1`/`0.5`, `readOnly`, `allowClear`, `showValueLabel`, `labels`). |
| `SearchBarMoleculeProps` | `molecules/search-bar.interface.ts` | Semantic `role="search"` landmark composing `MagicFormField`, `MagicTextInput`, and `MagicButton` (`value`, `loading`, `onSearch`, `onClear`). |
| `SelectMoleculeProps` | `molecules/select.interface.ts` | Single and multi-select dropdown (`options`, `optionGroups`, `multiple`, `customTriggerSummary`) composing `MagicFormField`. |
| `StepperMoleculeProps` | `molecules/stepper.interface.ts` | Multi-step workflow wizard (`steps`, `activeStep`, `orientation`: `horizontal`/`vertical`, `linear`, `showControls`). |
| `TabsMoleculeProps` | `molecules/tabs.interface.ts` | Tabbed navigation & panel switcher (`tabs`, `activeTabId`, `variant`: `primary`/`secondary`/`pills`, `scrollable`, `closable`). |
| `ToastMoleculeProps` | `molecules/toast.interface.ts` | Transient snackbar notification (`open`, `message`, `title`, `severity`, `position`, `autoHideDuration`, `actionLabel`, `showProgress`). |

### Organisms (14)

| Contract Interface | Module | Description |
| --- | --- | --- |
| `AuthFormOrganismProps` (`MagicAuthFormProps`) | `organisms/auth-form.interface.ts` | Authentication workflow organism (`mode`: `sign-in`/`sign-up`/`forgot-password`, `availableModes`, `values`, field/form `errors`, `statusMessage`/`statusSeverity`, `oauthProviders`, `showRememberMe`, `showTermsCheckbox`, `showPasswordToggle`, `loading`, and `onSubmit`/`onOAuthClick`). |
| `DataTableOrganismProps<T>` (`MagicDataTableProps`) | `organisms/data-table.interface.ts` | Generic data grid (`columns: MagicDataTableColumn<T>[]`, `rows`, `rowKey`) with sorting (`sortBy`, `sortDirection`), search, pagination (`page`, `pageSize`, `totalItems`), row selection and expansion (`selectedRowKeys`, `expandedRowKeys`), `loading`, `emptyMessage`, `dense`, and `onRowClick`. |
| `NavbarOrganismProps` (`MagicNavbarProps`) | `organisms/navbar.interface.ts` | Application top bar (`brandTitle`, `brandLogo`, nested `MagicNavItem` links, search, `themeMode`: `light`/`dark`/`system`, `notificationCount`, user avatar and `userMenuItems` composing the Menu molecule, `sticky`, `elevated`). |
| `NotificationFeedOrganismProps` (`MagicNotificationFeedProps`) | `organisms/notification-feed.interface.ts` | Filterable alert/activity stream (`items: MagicNotificationItem[]`, `activeFilter`: `all`/`unread`/`critical`, `showFilters`, `showMarkAllRead`, `showClearAll`, `showCategoryChips`, `maxHeight`, inline item actions, and `onActionClick`/`onMarkRead`/`onDismiss`). |
| `TopicCatalogGridOrganismProps` (`MagicTopicCatalogGridProps`) | `organisms/topic-catalog-grid.interface.ts` | Reflective Learning topic library (`topics: MagicTopicCardItem[]`, `role`: `student`/`teacher`/`admin`, role- and status-gated `actions`, `searchQuery`, `statusFilter`: `all`/`ready`/`ingesting`/`needs-review`/`failed`, `columns`, and `onActionClick`/`onSearchChange`/`onStatusFilterChange`). |
| `ChapterReaderOrganismProps` (`MagicChapterReaderProps`) | `organisms/chapter-reader.interface.ts` | Paginated chapter reader (`topicTitle`, `chapterIndex`, `totalChapters`, `paragraphs: MagicReaderParagraph[]`, `highlightTerms`, `chaptersReadCount`, `showParagraphNumbers`, `showQuizAction`, `errorMessage`, and `onChapterChange`/`onQuizClick`/`onRetry`). |
| `McqQuizRunnerOrganismProps` (`MagicMcqQuizRunnerProps`) | `organisms/mcq-quiz-runner.interface.ts` | One-question-at-a-time MCQ quiz (`questions: MagicMcqQuestion[]`, controlled/uncontrolled `questionIndex` and `answers`, `feedback: MagicMcqFeedback[]` switching to review mode, `allowPartialSubmit`, and `onAnswerChange`/`onQuestionChange`/`onSubmit`/`onFinish`). |
| `SubjectiveQuizRunnerOrganismProps` (`MagicSubjectiveQuizRunnerProps`) | `organisms/subjective-quiz-runner.interface.ts` | Written-answer question with semantic grading (`prompt`, `keyword`, controlled/uncontrolled `answer`, `minAnswerLength`, `grade: MagicSubjectiveGrade` with `band`: `correct`/`likely-ok`/`likely-wrong`/`wrong`, and `onSubmit`/`onNext`/`onRetry`). |
| `KeywordCurationDeckOrganismProps` (`MagicKeywordCurationDeckProps`) | `organisms/keyword-curation-deck.interface.ts` | Teacher keyword review deck (`keywords: MagicCurationKeyword[]` with `contextSnippet`, `frequency`, `tags`, `decision`; `KEYWORD_DECISIONS`: `approved`/`rejected`), controlled/uncontrolled `currentIndex`, `autoAdvance`, `showContext`, `highlightInContext`, callbacks `onDecision`, `onIndexChange`, `onFinish` |
| `QuestionCurationPanelOrganismProps` (`MagicQuestionCurationPanelProps`) | `organisms/question-curation-panel.interface.ts` | Generated-question review list (`questions: MagicCurationQuestion[]`, `QUESTION_CURATION_FILTERS`: `all`/`pending`/`approved`, controlled/uncontrolled `filter`, `searchQuery`, `savingIds`, `maxPromptLength`), callbacks `onApprovalChange`, `onPromptSave`, `onFilterChange`, `onSearchChange` |
| `TopicIngestionPanelOrganismProps` (`MagicTopicIngestionPanelProps`) | `organisms/topic-ingestion-panel.interface.ts` | Topic ingestion form (`MagicIngestionValues`, `INGESTION_SOURCES`: `wikipedia`/`raw-text`/`markdown`/`pdf`/`epub`, `availableSources`, `showLlmToggle`, `llmAvailable`, `progress: MagicIngestionProgress` over `INGESTION_STAGES`, `errors`), callbacks `onValuesChange`, `onSubmit`, `onReset` |
| `QuizResultSummaryOrganismProps` (`MagicQuizResultSummaryProps`) | `organisms/quiz-result-summary.interface.ts` | End-of-quiz analysis (`kind`: `mcq`/`subjective` from `QUIZ_RESULT_KINDS`, `correctCount`, `totalCount`, `passPercent`, `items: MagicQuizResultItem[]` with answers, `similarity`, grade `band` and `sourceParagraphIndex`, `QUIZ_RESULT_FILTERS`: `all`/`missed`/`correct`, `reviewSourceLabel`), callbacks `onFilterChange`, `onReviewSource`, `onRetry`, `onContinue` |
| `MagicShowcaseCatalogProps` (`ShowcaseCatalogOrganismProps`) | `organisms/showcase-catalog.interface.ts` | Filterable portfolio grid (`items: MagicShowcaseItem[]` with `status` and `metrics`, `categories`, `selectedCategory`, search, `columns`: 1–4, `emptyMessage`, `onSelectItem`). |
| `SidebarOrganismProps` (`MagicSidebarProps`) | `organisms/sidebar.interface.ts` | Navigation drawer (`variant`: `persistent`/`mini`/`modal`, `position`: `left`/`right`, `open`, `collapsed`, `width`/`collapsedWidth`, flat/nested `items`, collapsible `groups`, `activeItemId`, `disablePortal`, and `onSelect`/`onCollapsedChange`). |

`organisms/index.ts` also keeps the minimal `CardOrganismProps` extension point (`title`, `subtitle`, `elevated`).

### Templates

| Contract Interface | Module | Description |
| --- | --- | --- |
| `PageLayoutTemplateProps` | `templates/index.ts` | Extension point for page layouts (`title`, `maxWidth`: `sm`/`md`/`lg`/`xl`/`full`). |
| `AuthTemplateProps` (`MagicAuthTemplateProps`) | `templates/auth.interface.ts` | Sign-in/sign-up page: brand panel (`brandTitle`, `tagline`, `highlights`), forwarded `form: MagicAuthTemplateFormProps`, controlled/uncontrolled `mode`, sign-up `roles` (`AUTH_TEMPLATE_ROLES`: `student`/`teacher`) and `role`; `onSubmit(values, mode, role?)` |
| `TopicLibraryTemplateProps` (`MagicTopicLibraryTemplateProps`) | `templates/topic-library.interface.ts` | Home page: navbar (`brandTitle`, `navItems`, `userName`, `userMenuItems`), `heading`, headline `stats`, role-gated `primaryActionLabel`, forwarded `catalog: MagicTopicLibraryCatalogProps`; navigation, search, filter and card action callbacks |
| `StudyReaderTemplateProps` (`MagicStudyReaderTemplateProps`) | `templates/study-reader.interface.ts` | Study page: forwarded `reader: MagicStudyReaderReaderProps`, chapter outline (`MagicStudyChapter[]`), learner `progress: MagicStudyProgress`, controlled/uncontrolled `outlineCollapsed` and `launcherOpen` (a Practice button expanding into the quiz launcher: `availableMcqCount`, `availableSubjectiveCount`, controlled/uncontrolled `mcqCount` defaulting to every available question), host-controlled end-of-chapter `quizPromptOpen`; `onStartQuiz(MagicQuizLaunchRequest)`, `onOutlineCollapsedChange`, `onLauncherOpenChange`, `onQuizPromptDismiss` |
| `AssessmentTemplateProps` (`MagicAssessmentTemplateProps`) | `templates/assessment.interface.ts` | Quiz page: header (`topicTitle`, `chapterLabel`, `backLabel`), `mode` (`ASSESSMENT_MODES`: `mcq`/`subjective`/`result`) selecting forwarded `mcq`, `subjective` or `result` organism props; organism callbacks lifted as `onMcq*`, `onSubjective*`, `onResult*` |
| `CurationWorkspaceTemplateProps` (`MagicCurationWorkspaceTemplateProps`) | `templates/curation-workspace.interface.ts` | Teacher/admin topic workspace: header, tabs (`CURATION_WORKSPACE_TABS`: `keywords`/`questions`/`ingestion`, `availableTabs`, controlled/uncontrolled `activeTab`) over forwarded `keywords`, `questions` and `ingestion` organism props; callbacks lifted as `onKeyword*`, `onQuestion*`, `onIngestion*` |

### Shared Primitives (`common/atomic.interface.ts`)

| Export | Kind | Description |
| --- | --- | --- |
| `AtomicTier` / `ATOMIC_TIERS` | type / const | `'atom' \| 'molecule' \| 'organism' \| 'template'` and its ordered list. |
| `AtomicSize` | type | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'` size scale shared by every tier. |
| `ColorIntent` | type | `primary`, `secondary`, `tertiary`, `success`, `warning`, `error`, `neutral` semantic colors. |
| `BaseAtomicProps` | interface | `id`, `testId`, `ariaLabel` carried by every contract. |
| `BaseAtomProps` | interface | `BaseAtomicProps` plus `disabled`. |
| `BaseMoleculeProps` / `BaseOrganismProps` / `BaseTemplateProps` | type | Tier aliases of `BaseAtomicProps`. |

---

## Usage Examples

### Typing a concrete component against its contract

Concrete libraries extend the contract with framework-specific props, so every implementation keeps the same core API:

```ts
import type { ButtonAtomProps } from '@mono-magic/atomic-design-interfaces';

// e.g. react-mui adds its own event and ref props on top of the shared contract
export type MagicButtonProps = ButtonAtomProps & { onClick?: () => void };

const save: ButtonAtomProps = { label: 'Save', variant: 'filled', color: 'primary', size: 'md' };
```

### Generic organism props

```ts
import type {
  DataTableOrganismProps,
  MagicDataTableColumn,
} from '@mono-magic/atomic-design-interfaces';

interface Order {
  id: string;
  customer: string;
  total: number;
}

const columns: MagicDataTableColumn<Order>[] = [
  { id: 'customer', accessorKey: 'customer', header: 'Customer', sortable: true },
  { id: 'total', accessorKey: 'total', header: 'Total', align: 'right', sortable: true },
];

const table: DataTableOrganismProps<Order> = {
  columns,
  rows: [{ id: 'o-1', customer: 'Ada', total: 42 }],
  rowKey: (row) => row.id,
  paginated: true,
  pageSize: 10,
  sortBy: 'total',
  sortDirection: 'desc',
};
```

### Proto entry point (`./proto`)

```ts
import { create, fromBinary, toBinary } from '@bufbuild/protobuf';
import { uiPageGraphPb, uiTokensPb } from '@mono-magic/atomic-design-interfaces/proto';

const doc = create(uiPageGraphPb.PageGraphDocumentSchema, {
  id: 'demo',
  appName: 'Demo',
  schemaVersion: '1',
  targetFramework: uiTokensPb.UiFramework.REACT_MUI,
  entryPageId: 'home',
  pages: [{ id: 'home', title: 'Home', routePath: '/' }],
});

const bytes = toBinary(uiPageGraphPb.PageGraphDocumentSchema, doc);
fromBinary(uiPageGraphPb.PageGraphDocumentSchema, bytes).pages[0].routePath; // '/'
```

---

## Nx Targets

```bash
pnpm nx lint atomic-design-interfaces
pnpm nx typecheck atomic-design-interfaces
pnpm nx test atomic-design-interfaces -- --coverage
```

---

<!-- COVERAGE_TABLE_START -->
## Test & Coverage Summary

> Auto-synced by `node tools/ci/sync-readmes-and-coverage.mjs`. Updated whenever new functions or unit tests are written.

| Project | Runner | Lines | Statements | Functions | Branches | Threshold | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `atomic-design-interfaces` | Vitest V8 (`@vitest/coverage-v8`) | **100.0%** | **100.0%** | **100.0%** | **100.0%** | `>= 80%` | Passing |
<!-- COVERAGE_TABLE_END -->
