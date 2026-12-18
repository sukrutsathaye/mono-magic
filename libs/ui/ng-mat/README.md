# `@mono-magic/ng-mat` (`libs/ui/ng-mat`)

Angular Material (`22.2.x`) design-system component library adhering to **Atomic Design**, **contract-first interfaces** from `@mono-magic/atomic-design-interfaces`, **Angular 22 signal APIs** (`input()`, `model()`, `output()`, `computed()`), **Material 3 (MD3) SCSS theming**, and dual forms integration (**Signal Forms** + **Reactive / Template-driven Forms**).

- **npm Package**: `@mono-magic/ng-mat` (private workspace package; entry points `.`, `./theme` (Sass) and `./theme/styles.css`)
- **Nx Project**: `ng-mat`
- **Tags**: `scope:ui`, `type:ui`, `framework:angular`, `ds:material`, `lang:ts`
- **Framework Versions** (pinned in the root `package.json`): Angular `~22.2`, Angular Material / CDK `^22.2`
- **Workspace Dependencies**: `@mono-magic/atomic-design-interfaces`
- **Domain Boundary**: Presentational components only. Must never import `libs/data-access/*`, `libs/features/*` or another UI implementation library.


## Conventions

- **Selector prefix**: `magic-*` (`Magic*Component`), enforced by ESLint and `project.json`.
- **Standalone & separate files**: every component is standalone (`ChangeDetectionStrategy.OnPush`) with separate `.component.ts`, `.component.html`, `.component.scss`, `.component.spec.ts`, and `.component.stories.ts`.
- **Contract-first typing**: every component implements `SignalProps<*AtomProps>` or `SignalProps<*MoleculeProps>` from `@mono-magic/atomic-design-interfaces`, keeping public interfaces framework-agnostic.
- **No demo data in component classes**: showcase fixtures live strictly in `.stories.ts` and `.spec.ts`.
- **Atomic purity**: `magic-text-input` renders only a native `<input>`, while `magic-form-field` is the sole component rendering `mat-form-field`.

## Official Documentation & References

| Topic / Technology | Reference | Why It Is Used Here |
| :--- | :--- | :--- |
| **Angular** | [angular.dev](https://angular.dev/) | Standalone components, signal `input()` / `model()` / `output()` / `computed()` |
| **Angular Material & CDK** | [material.angular.dev](https://material.angular.dev/) | Material 3 component primitives and the CDK overlay / a11y utilities |
| **Material 3 Theming (Sass)** | [Angular Material Theming](https://material.angular.dev/guide/theming) | `mat.theme()` palettes behind `@mono-magic/ng-mat/theme` |
| **Signal Forms** | [Angular Forms](https://angular.dev/guide/forms) | `FormValueControl` / `FormCheckboxControl` bridges alongside `ControlValueAccessor` |
| **Material Design 3** | [m3.material.io](https://m3.material.io/) | Color roles, variants, shapes and the 11 shared themes |
| **Atomic Design** | [Atomic Design (Brad Frost)](https://atomicdesign.bradfrost.com/) | Atom → molecule → organism tiers with 1:1 contract parity |
| **WCAG 2.1 AA / WAI-ARIA APG** | [WCAG 2.1](https://www.w3.org/TR/WCAG21/), [ARIA APG](https://www.w3.org/WAI/ARIA/apg/) | Accessible names, roles and keyboard patterns |
| **Storybook** | [Storybook Docs](https://storybook.js.org/docs) | Interactive stories, `play` tests and visual regression (`storybook-addon-vis`) |

## Component Inventory

### Implemented Atoms (11)

| Selector | Class | Forms Contract |
| --- | --- | --- |
| `magic-badge` | `MagicBadgeComponent` | — |
| `magic-button` | `MagicButtonComponent` | — |
| `magic-button-toggle` | `MagicButtonToggleComponent` | `FormValueControl` + CVA |
| `magic-check-box` | `MagicCheckBoxComponent` | `FormCheckboxControl` + CVA |
| `magic-chip` | `MagicChipComponent` | — |
| `magic-progress-indicator` | `MagicProgressIndicatorComponent` | — |
| `magic-radio-button` | `MagicRadioButtonComponent` | `FormValueControl` + CVA |
| `magic-slide-toggle` | `MagicSlideToggleComponent` | `FormCheckboxControl` + CVA |
| `magic-slider` | `MagicSliderComponent` | `FormValueControl` + CVA |
| `magic-text-input` | `MagicTextInputComponent` | `FormValueControl` + CVA + `MatFormFieldControl` |
| `magic-tool-tip` | `MagicToolTipComponent` | — |

### Implemented Molecules (17)

| Selector | Class | Composes |
| --- | --- | --- |
| `magic-accordion` | `MagicAccordionComponent` | Expandable disclosure panels (`single`/`multiple`, `outlined`/`filled`/`flush`, icons, badges) |
| `magic-alert` | `MagicAlertComponent` | Contextual status banner (`tonal`/`filled`/`outlined`, 7 severities, dismiss & `magic-button` actions) |
| `magic-avatar` | `MagicAvatarComponent` | Image / initials / icon avatar (`circle`/`rounded`/`square`, status badge, avatar group) |
| `magic-breadcrumbs` | `MagicBreadcrumbsComponent` | Accessible breadcrumb trail with custom separators and overflow collapse (`maxItems`) |
| `magic-card` | `MagicCardComponent` | `mat-card`, `magic-button`, `magic-chip` |
| `magic-date-picker` | `MagicDatePickerComponent` | Single-date & date-range calendar popover (`magic-form-field`, presets, CVA + Signal Forms) |
| `magic-dialog` | `MagicDialogComponent` | Accessible Material 3 modal dialog (`sm`/`md`/`lg`/`fullscreen`, scrollable body, `magic-button` actions) |
| `magic-form-field` | `MagicFormFieldComponent` | `mat-form-field`, projected `[magicPrefix]` / `[magicSuffix]` |
| `magic-list-item` | `MagicListItemComponent` | Structured list row (`magic-avatar`, icon, title/subtitle/overline, `magic-badge`, selection) |
| `magic-menu` | `MagicMenuComponent` | `mat-menu`, `magic-button`, recursive `magic-menu-submenu` |
| `magic-pagination` | `MagicPaginationComponent` | Page navigation bar with sibling windowing, page-size selector, and range summary |
| `magic-rating` | `MagicRatingComponent` | Interactive full/half-star rating control (`FormValueControl` + CVA, keyboard navigation) |
| `magic-search-bar` | `MagicSearchBarComponent` | `magic-form-field`, `magic-text-input`, `magic-button` |
| `magic-select` | `MagicSelectComponent` | `magic-form-field`, `mat-select` (`FormValueControl` + CVA) |
| `magic-stepper` | `MagicStepperComponent` | Horizontal & vertical multi-step workflow wizard with linear/non-linear progression |
| `magic-tabs` | `MagicTabsComponent` | Accessible tablist & tabpanel switcher (`primary`/`secondary`/`pills`, badges, closable tabs) |
| `magic-toast` | `MagicToastComponent` | Transient notification banner with 6 anchor positions, auto-hide progress, and action button |

### Organisms (14)

| Selector | Component | Description |
| --- | --- | --- |
| `magic-navbar` | `MagicNavbarComponent` | Responsive Material 3 top app bar with brand slot, navigation items, search, theme toggle and user menu (`NavbarOrganismProps`) |
| `magic-data-table` | `MagicDataTableComponent` | Sortable, filterable, selectable data table with expandable rows and pagination (`DataTableOrganismProps`) |
| `magic-showcase-catalog` | `MagicShowcaseCatalogComponent` | Filterable showcase grid composing cards, chips, badges, progress and search (`MagicShowcaseCatalogProps`) |
| `magic-sidebar` | `MagicSidebarComponent` | Persistent, collapsible mini-rail, and modal navigation drawer with nested items, collapsible groups, and active route highlighting (`MagicSidebarProps`) |
| `magic-auth-form` | `MagicAuthFormComponent` | Multi-mode authentication card (`sign-in`, `sign-up`, `forgot-password`) with OAuth providers, validation alerts, and password visibility toggle (`MagicAuthFormProps`) |
| `magic-notification-feed` | `MagicNotificationFeedComponent` | Filterable real-time activity/alert stream (`all`, `unread`, `critical`) with unread/critical badges, category chips, and item actions (`MagicNotificationFeedProps`) |
| `magic-topic-catalog-grid` | `MagicTopicCatalogGridComponent` | Reflective Learning topic library: searchable, status-filterable card grid with role-aware actions (students read, teachers and admins also curate), reading or ingestion progress and curation counts (`MagicTopicCatalogGridProps`) |
| `magic-chapter-reader` | `MagicChapterReaderComponent` | Reflective Learning chapter reader: one chapter at a time with whole-word keyword highlighting, reading progress, Previous/Next navigation, a chapter quiz action and loading/empty/error states (`MagicChapterReaderProps`) |
| `magic-mcq-quiz-runner` | `MagicMcqQuizRunnerComponent` | Reflective Learning multiple-choice quiz: one question at a time with Previous/Next, answered-count progress, single submit, then a read-only review with correct/incorrect marks, score and explanations (`MagicMcqQuizRunnerProps`) |
| `magic-subjective-quiz-runner` | `MagicSubjectiveQuizRunnerComponent` | Reflective Learning written-answer question: Material textarea in `magic-form-field`, minimum-length gate, then a similarity meter, grade band chip, reference answer, feedback, and Try again / Next actions (`MagicSubjectiveQuizRunnerProps`) |
| `magic-keyword-curation-deck` | `MagicKeywordCurationDeckComponent` | Reflective Learning teacher review deck: one extracted keyword at a time with highlighted context snippet, frequency and tag chips, Approve/Reject buttons, auto-advance, live approved/rejected/pending counters and a Finish action (`MagicKeywordCurationDeckProps`) |
| `magic-question-curation-panel` | `MagicQuestionCurationPanelComponent` | Reflective Learning question review list: All/Pending/Approved filter chips with counts, keyword/prompt search, slide-toggle approval, in-place prompt editing with length validation and per-question saving spinners (`MagicQuestionCurationPanelProps`) |
| `magic-topic-ingestion-panel` | `MagicTopicIngestionPanelComponent` | Reflective Learning admin ingestion form: title, source select (Wikipedia, pasted text/Markdown, PDF/EPUB URL), source-specific query or content field, optional LLM-tier toggle, then a locked stage tracker with progress, failure alert and reset (`MagicTopicIngestionPanelProps`) |
| `magic-quiz-result-summary` | `MagicQuizResultSummaryComponent` | Reflective Learning end-of-quiz analysis: score ring with pass/fail chip, All/Missed/Correct review filter, per-question answers with similarity bar and grade band for written answers, a "Reread paragraph N" link on missed items with a source paragraph, Retry and Continue actions (`MagicQuizResultSummaryProps`) |

### Templates (5)

| Selector | Component | Description |
| --- | --- | --- |
| `magic-auth-template` | `MagicAuthTemplateComponent` | Reflective Learning sign-in/sign-up page: brand panel beside `magic-auth-form`, with a Student/Teacher `magic-button-toggle` role picker in sign-up mode; emits `submitted` with `{ values, mode, role? }` (`MagicAuthTemplateProps`) |
| `magic-topic-library-template` | `MagicTopicLibraryTemplateComponent` | Reflective Learning home page: `magic-navbar`, heading, headline stats, a primary action for teachers and admins, then the role-aware `magic-topic-catalog-grid` (`MagicTopicLibraryTemplateProps`) |
| `magic-study-reader-template` | `MagicStudyReaderTemplateComponent` | Reflective Learning study page: back link with progress summary, collapsible chapter outline, `magic-chapter-reader` (with `focusParagraphIndex`), a Practice button that expands into the quiz launcher card (question-count slider, MCQ/written quiz buttons), and an end-of-chapter quiz prompt in `magic-dialog` (`MagicStudyReaderTemplateProps`) |
| `magic-assessment-template` | `MagicAssessmentTemplateComponent` | Reflective Learning quiz page: header with back link, then `magic-mcq-quiz-runner`, `magic-subjective-quiz-runner` or `magic-quiz-result-summary` by `mode`; outputs re-emitted as `mcq*`, `subjective*`, `result*` (`MagicAssessmentTemplateProps`) |
| `magic-curation-workspace-template` | `MagicCurationWorkspaceTemplateComponent` | Reflective Learning teacher/admin workspace: header, then `magic-tabs` over the keyword deck, question panel and ingestion panel, with pending-count badges; outputs re-emitted as `keyword*`, `question*`, `ingestion*` (`MagicCurationWorkspaceTemplateProps`) |

## Material 3 Theming

Include the shipped theme entry point in your global stylesheet:

```scss
@use '@mono-magic/ng-mat/theme' as magic;
```

Or import `@mono-magic/ng-mat/theme/styles.css`. Available theme classes: `azure-blue`, `light-theme`, `dark-theme`, `rose-red`, `cyan-orange`, `orange-red`, `magenta-violet`, `emerald-forest`, `midnight-violet`, `nordic-slate`, `amber-copper`. Each class sets its Material 3 color roles, typefaces (`--magic-font-body`, `--magic-font-display`), `<mat-icon>` family (`--magic-icon-font`) and corner radius (`--magic-radius`, scaled into `--mat-sys-corner-*`); host apps load the typefaces and the four Material Icons families. Theme classes are paired with utility classes for size (`magic-size-{xs..xl}`), semantic color intent (`magic-color-{primary,secondary,tertiary,success,warning,error,neutral}`), and shape (`magic-shape-{square,rounded,pill}`).

## Forms Integration

Every form control in `ng-mat` bridges both Angular Signal Forms (`[formField]` via `FormValueControl<T>` / `FormCheckboxControl`) and Reactive / Template-driven Forms (`formControl`, `formControlName`, `[(ngModel)]` via `MagicValueAccessor` in `src/lib/forms/magic-cva.ts`).

## Usage Examples

### 1. Form Field + Text Input with Reactive Forms

```ts
import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import {
  MagicButtonComponent,
  MagicFormFieldComponent,
  MagicPrefixDirective,
  MagicTextInputComponent,
} from '@mono-magic/ng-mat';

@Component({
  selector: 'app-subscribe',
  imports: [ReactiveFormsModule, MatIconModule, MagicFormFieldComponent, MagicPrefixDirective, MagicTextInputComponent, MagicButtonComponent],
  template: `
    <magic-form-field label="Email" hint="We never share it" [errorText]="email.invalid && email.touched ? 'Enter a valid email' : undefined">
      <mat-icon magicPrefix>mail</mat-icon>
      <magic-text-input type="email" [formControl]="email" />
    </magic-form-field>
    <magic-button label="Subscribe" variant="filled" [disabled]="email.invalid" (clicked)="submit()" />
  `,
})
export class SubscribeComponent {
  readonly email = new FormControl('', { nonNullable: true, validators: [Validators.email] });
  submit(): void {
    console.log(this.email.value);
  }
}
```

### 2. Signal Two-Way Binding with `model()`

```html
<magic-select
  label="Toppings"
  [multiple]="true"
  [optionGroups]="[
    { label: 'Veg', options: [{ value: 'olive', label: 'Olive' }, { value: 'onion', label: 'Onion' }] },
    { label: 'Meat', options: [{ value: 'ham', label: 'Ham' }] }
  ]"
  [(value)]="toppings"
/>
```

`toppings` is a `signal<string[]>([])` in the host component. Every `model()` input (`value`, `checked`, …) supports `[( )]` banana-box binding.

## Development Commands

```bash
pnpm nx lint ng-mat
pnpm nx test ng-mat
pnpm nx build ng-mat
pnpm nx storybook ng-mat
pnpm nx build-storybook ng-mat --configuration=ci
```

## Checklist for Adding New Components

1. Define `*AtomProps` / `*MoleculeProps` in `@mono-magic/atomic-design-interfaces` without Material types.
2. Scaffold standalone component with separate `.component.{ts,html,scss,spec.ts,stories.ts}` using `magic-` prefix and `ChangeDetectionStrategy.OnPush`.
3. Use `input()`, `model()`, `output()`, `computed()` (`SignalProps<...>`), removing duplicate `id` from `:host` (`'[attr.id]': 'null'`).
4. Add unit tests covering every variant, size, state, form binding, and projection slot, plus Storybook stories with `play` tests and TSDoc comments for Compodoc Autodocs.
5. Re-export from the tier barrel (`atoms/index.ts`, `molecules/index.ts`, etc.).

---

<!-- COVERAGE_TABLE_START -->
## Test & Coverage Summary

> Auto-synced by `node tools/ci/sync-readmes-and-coverage.mjs`. Updated whenever new functions or unit tests are written.

| Project | Runner | Lines | Statements | Functions | Branches | Threshold | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `ng-mat` | Vitest V8 (AnalogJS) + Storybook Vitest | **95.9%** | **95.4%** | **95.3%** | **84.0%** | `>= 80%` | Passing |
<!-- COVERAGE_TABLE_END -->

## Standalone themed showcase

The showcase is separate from Storybook/Widgetbook and stays out of the public library API.
It contains overview, colors, typography, iconography and a searchable live gallery.
The eleven themes remain selectable throughout.

```bash
pnpm exec nx run ng-mat:showcase
pnpm exec nx run ng-mat:build-showcase
```
