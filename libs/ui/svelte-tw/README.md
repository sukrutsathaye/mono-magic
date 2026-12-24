# `@mono-magic/svelte-tw` (`libs/ui/svelte-tw`)

Svelte 5 (`5.x` runes) + Tailwind CSS v4 + Bits UI Material-inspired design-system component library adhering to **Atomic Design**, **contract-first interfaces** from `@mono-magic/atomic-design-interfaces`, and interactive Storybook visual regression testing (`storybook-addon-vis`).

- **npm Package**: `@mono-magic/svelte-tw` (private workspace package, ESM)
- **Nx Project**: `svelte-tw`
- **Tags**: `scope:ui`, `type:ui`, `framework:svelte`, `ds:tailwind`, `lang:ts`
- **Dependencies**: `svelte ^5.59`, `tailwindcss ^4.3`, `bits-ui ^2.22`, `@mono-magic/atomic-design-interfaces`
- **Domain Boundary**: Presentational components only. Depends on `atomic-design-interfaces` for contracts and must never import `libs/data-access/*`, `libs/features/*` or another UI implementation library.

## Architecture

- **Contract-first runes components**: each `Magic*.svelte` exports a `Magic*Props` interface extending the matching `@mono-magic/atomic-design-interfaces` contract (Root Framework Superset + Smart Polymorphic Props) and reads it with `$props()`. Derived state uses `$derived` / `$state`; organisms expose two-way state with `$bindable` (e.g. `MagicDataTable` `sortBy`, `page`, `selectedRowKeys`).
- **Headless primitives + Tailwind**: interactive atoms (button, checkbox, radio, switch, toggle group, progress, tooltip) wrap [Bits UI](https://bits-ui.com/) primitives for keyboard and ARIA behavior, and are styled only with Tailwind utility classes.
- **Callbacks and snippets**: events are plain callback props (`onclick`, `oninput(value)`, `onchange(value)`), and composition uses Svelte 5 `Snippet` props (`children`, `prefixSlot`, `suffixSlot`, …) instead of legacy slots.
- **Design tokens** (`src/lib/styles/tailwind.css`): a Tailwind v4 `@theme` block defines `--color-magic-<intent>` / `-hover` / `-soft` tokens for every `ColorIntent`. `[data-palette="…"]` selectors swap in the 11 shared Material 3 themes (colors plus `--font-magic-body`, `--font-magic-display`, `--radius-magic` and the advisory `--magic-icon-font`), and a `dark` custom variant applies under `.dark` or `[data-theme="dark"]`.
- **Theme helpers** (`src/lib/theme.ts`): `COLOR_INTENT_CLASSES` / `getColorIntentClasses`, `ATOMIC_SIZE_CLASSES` / `getAtomicSizeClasses`, and the `cn(...)` class joiner map contract tokens to utility classes.
- **Bottom-up tiers**: atoms → molecules → organisms, each re-exported from `src/index.ts`.

## Official Documentation & References

| Topic / Technology | Reference | Why It Is Used Here |
| :--- | :--- | :--- |
| **Svelte 5** | [Svelte Docs](https://svelte.dev/docs/svelte/overview) | Runes (`$props`, `$state`, `$derived`, `$bindable`) and `Snippet` composition |
| **Tailwind CSS v4** | [Tailwind CSS Docs](https://tailwindcss.com/docs) | Utility styling and the CSS-first `@theme` / `@custom-variant` configuration |
| **Bits UI** | [Bits UI](https://bits-ui.com/docs/introduction) | Headless, accessible Svelte primitives behind interactive atoms |
| **Material Design 3** | [m3.material.io](https://m3.material.io/) | Shared color roles, variants and the 11 named themes |
| **Atomic Design** | [Atomic Design (Brad Frost)](https://atomicdesign.bradfrost.com/) | Atom → molecule → organism tiers |
| **WCAG 2.1 AA / WAI-ARIA APG** | [WCAG 2.1](https://www.w3.org/TR/WCAG21/), [ARIA APG](https://www.w3.org/WAI/ARIA/apg/) | Accessible names, roles and keyboard patterns |
| **Svelte Testing Library** | [@testing-library/svelte](https://testing-library.com/docs/svelte-testing-library/intro/) | Component unit tests with Vitest |
| **Storybook (Svelte + Vite)** | [Storybook for Svelte](https://storybook.js.org/docs/get-started/frameworks/svelte-vite) | Interactive stories and visual regression (`storybook-addon-vis`) |

## Implemented Component Catalog

### Atoms (11)

| Component | Contract | Description |
| --- | --- | --- |
| `MagicBadge` | `BadgeAtomProps` | Notification badge overlay supporting numeric counts, `maxCount`, dot mode, 4 corner positions, overlap, and hidden/disabled states. |
| `MagicButton` | `ButtonAtomProps` | Material 3 button supporting 5 variants (`filled`, `tonal`, `outlined`, `elevated`, `text`), 5 kinds (`default`, `icon`, `fab`, `mini-fab`, `extended-fab`), 4 shapes, loading spinner, and `disabledInteractive`. |
| `MagicButtonToggle` | `ButtonToggleAtomProps` | Segmented toggle group supporting single and multi-select (`multiple`), horizontal/vertical layout, and per-option icons. |
| `MagicCheckBox` | `CheckBoxAtomProps` | Tri-state checkbox (`checked`, `indeterminate`) and recursive hierarchical `CheckBoxTask` checklists. |
| `MagicChip` | `ChipAtomProps` | Interactive chip supporting `selectable`, `removable`, `editable`, `draggable` keyboard/pointer reordering, and chip lists. |
| `MagicProgressIndicator` | `ProgressIndicatorAtomProps` | Linear (`bar`) and circular (`spinner`) progress indicators across `determinate`, `indeterminate`, `buffer`, and `query` modes. |
| `MagicRadioButton` | `RadioButtonAtomProps` | Accessible radio group supporting horizontal/vertical orientation, label placement, and `disabledInteractive`. |
| `MagicSlideToggle` | `SlideToggleAtomProps` | Switch control with checked/unchecked track icons (`hideIcon`), label placement, and `disabledInteractive`. |
| `MagicSlider` | `SliderAtomProps` | Single-thumb and dual-thumb (`range`) slider with discrete steps, tick marks, and custom value formatting. |
| `MagicTextInput` | `TextInputAtomProps` | Bare input control supporting `text`, `email`, `password`, `number`, `search`, `tel`, `url`, and multiline mode. |
| `MagicToolTip` | `ToolTipAtomProps` | Accessible tooltip wrapper supporting 6 placements, show/hide delays, and standalone fallback trigger. |

### Molecules (17)

| Component | Contract | Description |
| --- | --- | --- |
| `MagicAccordion` | `AccordionMoleculeProps` | Expandable accordion panels supporting single/multi expand, icons, and disabled items. |
| `MagicAlert` | `AlertMoleculeProps` | Contextual alert banner with 4 intents, dismissible close button, and action slot. |
| `MagicAvatar` | `AvatarMoleculeProps` | User avatar supporting image, initials fallback, status indicator, and shape presets. |
| `MagicBreadcrumbs` | `BreadcrumbsMoleculeProps` | Hierarchical breadcrumb navigation with custom separators and overflow collapsing. |
| `MagicCard` | `CardMoleculeProps` | Surface card supporting `raised` and `outlined` appearances, media, chips, and action slots. |
| `MagicDatePicker` | `DatePickerMoleculeProps` | Date input and range picker supporting min/max bounds, datetime mode, and clearable state. |
| `MagicDialog` | `DialogMoleculeProps` | Modal dialog supporting sizes, backdrop/Escape dismissal, and header/footer slots. |
| `MagicFormField` | `FormFieldMoleculeProps` | Form field wrapper with label, required marker, helper/error text, and prefix/suffix slots. |
| `MagicListItem` | `ListItemMoleculeProps` | Interactive list row with leading/trailing slots, metadata, and active/disabled states. |
| `MagicMenu` | `MenuMoleculeProps` | Contextual dropdown menu supporting links, icons, backdrop, and Escape dismissal. |
| `MagicPagination` | `PaginationMoleculeProps` | Page navigation bar with boundary buttons, sibling counts, and page-size selector. |
| `MagicRating` | `RatingMoleculeProps` | Interactive star rating control supporting read-only mode, custom icons, and review count. |
| `MagicSearchBar` | `SearchBarMoleculeProps` | Search input with clear button, query binding, and submit/loading support. |
| `MagicSelect` | `SelectMoleculeProps` | Single/multi-select dropdown with option groups, custom trigger summary, and ARIA listbox. |
| `MagicStepper` | `StepperMoleculeProps` | Multi-step wizard supporting horizontal/vertical orientation, linear mode, and error states. |
| `MagicTabs` | `TabsMoleculeProps` | Tabbed navigation bar with icons, badges, lazy panels, and vertical orientation. |
| `MagicToast` | `ToastMoleculeProps` | Transient notification toast supporting 4 severities, auto-dismiss duration, and action button. |

### Organisms (6)

| Component | Contract | Description |
| --- | --- | --- |
| `MagicNavbar` | `NavbarOrganismProps` | Responsive top navigation bar with brand slot, nav items, search, theme toggle, notifications, and user menu. |
| `MagicDataTable` | `DataTableOrganismProps` | Sortable, filterable, selectable, expandable, paginated data table with sticky header and striped/dense modes. |
| `MagicShowcaseCatalog` | `MagicShowcaseCatalogProps` | Filterable multi-column showcase grid with category buttons, search bar, metrics, and status badges. |
| `MagicSidebar` | `SidebarOrganismProps` | Persistent, collapsible mini-rail, and modal navigation drawer with nested items, cycle/depth guards, and collapsible groups. |
| `MagicAuthForm` | `AuthFormOrganismProps` | Sign-In, Sign-Up, and Forgot Password authentication organism with OAuth providers, validation alerts, and password visibility toggle. |
| `MagicNotificationFeed` | `NotificationFeedOrganismProps` | Filterable activity and alert stream (`all`, `unread`, `critical`) with count badges, category chips, inline actions, and read/dismiss controls. |

## Usage Examples

### 1. Load the Tokens and Pick a Palette

The package does not export its stylesheet yet, so import `src/lib/styles/tailwind.css` by path from your app's CSS entry (this is what `.storybook/preview.ts` does):

```css
/* apps/<app>/src/app.css */
@import '../../../libs/ui/svelte-tw/src/lib/styles/tailwind.css';
```

```svelte
<script lang="ts">
  let { children } = $props();
</script>

<div data-palette="rose-red" data-theme="light">
  {@render children()}
</div>
```

### 2. Form Field + Text Input

```svelte
<script lang="ts">
  import { MagicButton, MagicFormField, MagicTextInput } from '@mono-magic/svelte-tw';

  let email = $state('');
  const invalid = $derived(email.length > 0 && !email.includes('@'));
</script>

<MagicFormField label="Email" hint="We never share it" errorText={invalid ? 'Enter a valid email' : undefined}>
  <MagicTextInput type="email" value={email} oninput={(value) => (email = value)} required />
</MagicFormField>
<MagicButton label="Subscribe" variant="filled" disabled={invalid} onclick={() => console.log(email)} />
```

### 3. Data Table with Bindable State

```svelte
<script lang="ts">
  import { MagicDataTable } from '@mono-magic/svelte-tw';

  let page = $state(1);
  let selected = $state<readonly string[]>([]);
</script>

<MagicDataTable {columns} {rows} selectable bind:page bind:selectedRowKeys={selected} />
```

---

## Development & Verification Commands

Run all commands from the workspace root via Nx:

```bash
pnpm nx lint svelte-tw
pnpm nx typecheck svelte-tw
pnpm nx test svelte-tw -- --coverage
pnpm nx storybook svelte-tw
pnpm nx build-storybook svelte-tw
pnpm nx test-storybook svelte-tw
```

---

<!-- COVERAGE_TABLE_START -->
## Test & Coverage Summary

> Auto-synced by `node tools/ci/sync-readmes-and-coverage.mjs`. Updated whenever new functions or unit tests are written.

| Project | Runner | Lines | Statements | Functions | Branches | Threshold | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `svelte-tw` | Vitest V8 + Storybook Vitest | **95.9%** | **94.4%** | **93.2%** | **83.6%** | `>= 80%` | Passing |
<!-- COVERAGE_TABLE_END -->

## Standalone themed showcase

```bash
pnpm exec nx run svelte-tw:showcase
pnpm exec nx run svelte-tw:build-showcase
pnpm exec nx run svelte-tw:test-showcase
```

The showcase builds its component catalog from every component `*.stories.ts` file with Storybook portable stories (`composeStories`), so each story is a live example on its component's page (`#/components/<id>`) with a "Show code" snippet. A new story appears in the showcase without any extra code. `showcase/stories.spec.ts` (run by `nx test svelte-tw`) fails when a story file is missing from the catalog or an example fails to render.
