# `@mono-magic/rn-paper` (`libs/ui/rn-paper`)

React Native (`0.85.x`) + React (`19.3.x`) + **React Native Paper v5** (`5.15.x`) + **React Native Web** (`0.21.x`) Material 3 component library adhering to **Atomic Design**, **contract-first interfaces** from `@mono-magic/atomic-design-interfaces`, **7 dynamic Material 3 theme palettes**, and cross-platform web + mobile support.

- **npm Package**: `@mono-magic/rn-paper` (private workspace package, ESM)
- **Nx Project**: `rn-paper`
- **Tags**: `scope:ui`, `type:ui`, `framework:expo`, `ds:paper`, `lang:ts`
- **Framework Versions** (pinned in the root `package.json`): React Native `0.85`, React Native Paper `^5.15`, React Native Web `^0.21`, `@expo/vector-icons`
- **Workspace Dependencies**: `@mono-magic/atomic-design-interfaces`
- **Domain Boundary**: Presentational components only. Must never import `libs/data-access/*`, `libs/features/*` or another UI implementation library.

---

## Architectural Principles

- **Contract-first typing**: Every atom and molecule implements the framework-agnostic `*AtomProps` / `*MoleculeProps` contracts from `@mono-magic/atomic-design-interfaces` (never exposing raw `react-native-paper` internal types in public contracts).
- **React 19 ref-as-prop**: All components accept `ref` directly as a prop (`ref?: Ref<View>` / `Ref<RNTextInput>`) without legacy `React.forwardRef` wrappers.
- **Controlled & uncontrolled dual mode**: Form controls use `useControllableState` so they work seamlessly with either controlled (`value` / `checked` + change callbacks) or uncontrolled (`defaultValue` / `defaultChecked`) state.
- **Atomic purity (`MagicFormField` + `MagicTextInput`)**: `MagicTextInput` is a bare text control that consumes `MagicFormFieldContext` when nested inside `MagicFormField`. `MagicFormField` owns the Material 3 outlined/filled container chrome, floating/stacked label, helper hint, error message, character counter, and prefix/suffix adornments.
- **Zero demo data in component sources**: Component `.tsx` files contain zero hardcoded showcase defaults; sample data lives strictly inside `.stories.tsx` and `.spec.tsx`.

---

## Material 3 Theming & Palettes

`@mono-magic/rn-paper` ships 11 Material 3 themes shared with every other Mono-Magic UI library. Each theme owns its color roles (generated from seed colors with Material's HCT tonal palettes), heading and body typefaces, Material Icons style, and base corner radius. Colors and `roundness` apply on every platform. Typefaces and the Material Icons style apply on React Native Web, where `MagicPaperProvider` loads them; native keeps the platform font and filled `@expo/vector-icons` glyphs unless the app bundles the fonts. Tokens are exported as `MAGIC_PAPER_THEME_TOKENS`.

| Theme id | Name | Mode | Primary | Tertiary | Headings / Body | Icons | Radius | Designed for |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `azure-blue` *(default)* | Azure | light | `#055ac2` | `#8b5000` | Roboto / Roboto | filled | 12 | The dependable default for everyday product UI |
| `light-theme` | Iris | light | `#693ed5` | `#a43c25` | Plus Jakarta Sans / Plus Jakarta Sans | rounded | 16 | Friendly and creative |
| `dark-theme` | Terminal | dark | `#57df8d` | `#f7bd4f` | Space Grotesk / Inter | sharp | 4 | A focused dark workspace for developer and operations tools |
| `rose-red` | Rosewood | light | `#b5185e` | `#a33c2b` | Fraunces / Inter | outlined | 20 | Editorial and expressive |
| `cyan-orange` | Deep Sea | dark | `#49d7f4` | `#ffb786` | Inter / Inter | outlined | 8 | High-contrast dark for dashboards and analytics |
| `orange-red` | Terracotta | light | `#9a460d` | `#ae2f32` | Fraunces / Plus Jakarta Sans | rounded | 16 | Warm and welcoming |
| `magenta-violet` | Nebula | dark | `#fface9` | `#cebdff` | Space Grotesk / Plus Jakarta Sans | rounded | 20 | Vivid night mode for media and entertainment |
| `emerald-forest` | Emerald Forest | light | `#136c48` | `#835424` | Fraunces / Inter | outlined | 12 | Calm and grounded |
| `midnight-violet` | Midnight Violet | dark | `#d0bcff` | `#3cddc7` | Space Grotesk / Space Grotesk | sharp | 2 | Obsidian canvas with electric violet and neon teal for bold, technical, cyberpunk-leaning products. |
| `nordic-slate` | Nordic Slate | light | `#4b6078` | `#00658e` | Inter / Inter | outlined | 6 | Understated enterprise neutral |
| `amber-copper` | Amber Copper | dark | `#ffb94c` | `#ffb596` | Fraunces / Roboto | filled | 12 | Espresso-dark surfaces with rich amber and copper for premium, crafted, late-evening experiences. |

### `MagicPaperProvider` & `useMagicPaperColors()`

Wrap your application or screen in `MagicPaperProvider` and consume semantic Material 3 tokens (`primary`, `secondary`, `tertiary`, `success`, `warning`, `error`, `neutral`) via `useMagicPaperColors()` or `resolveMagicColorTokens()`:

```tsx
import {
  MagicPaperProvider,
  useMagicPaperColors,
  resolveMagicColorTokens,
} from '@mono-magic/rn-paper';

export function AppRoot() {
  return (
    <MagicPaperProvider palette="azure-blue">
      <DashboardScreen />
    </MagicPaperProvider>
  );
}
```

---

## Official Documentation & References

| Topic / Technology | Reference | Why It Is Used Here |
| :--- | :--- | :--- |
| **React Native** | [reactnative.dev](https://reactnative.dev/) | Core primitives (`View`, `Text`, `Pressable`) and accessibility props |
| **React Native Paper v5** | [callstack.github.io/react-native-paper](https://callstack.github.io/react-native-paper/) | MD3 components, `PaperProvider`, `MD3LightTheme` / `MD3DarkTheme` |
| **React Native Web** | [necolas.github.io/react-native-web](https://necolas.github.io/react-native-web/) | Web rendering for Storybook and the Expo web target |
| **Expo** | [docs.expo.dev](https://docs.expo.dev/) | Expo SDK 56 apps consuming the library (`@expo/vector-icons` Material Icons) |
| **Material Design 3** | [m3.material.io](https://m3.material.io/) | Color roles, variants, shapes and the 11 shared themes |
| **Atomic Design** | [Atomic Design (Brad Frost)](https://atomicdesign.bradfrost.com/) | Atom → molecule → organism tiers with 1:1 contract parity |
| **WCAG 2.1 AA / WAI-ARIA APG** | [WCAG 2.1](https://www.w3.org/TR/WCAG21/), [ARIA APG](https://www.w3.org/WAI/ARIA/apg/) | Accessible names, roles and keyboard patterns |
| **Storybook** | [Storybook Docs](https://storybook.js.org/docs) | Interactive stories, `play` tests and visual regression (`storybook-addon-vis`) |

## Component Catalog

### Atoms (11)

| Component | Contract | Description |
| --- | --- | --- |
| `MagicBadge` | `BadgeAtomProps` | Standalone or child-wrapping status badge with numeric count, `maxCount` truncation (`99+`), dot mode, 4 corner positions, 5 sizes, and 7 semantic colors. |
| `MagicButton` | `ButtonAtomProps` | Material 3 button supporting 4 variants (`filled`, `outlined`, `text`, `tonal`), 4 kinds (`standard`, `elevated`, `fab`, `mini-fab`), 3 shapes (`pill`, `rounded`, `square`), 5 sizes (`xs`..`xl`), leading/trailing icons, loading spinner, and `fullWidth`. |
| `MagicButtonToggle` | `ButtonToggleAtomProps` | Segmented button toggle group supporting single (`value`) and multi-select (`values` / `multiple`), horizontal/vertical orientation, `standard` and `legacy` appearances, icons, and per-option disablement. |
| `MagicCheckBox` | `CheckBoxAtomProps` | Tri-state Material 3 checkbox (`checked`, `unchecked`, `indeterminate`) with configurable label placement (`before`/`after`), required indicator, and hierarchical `task` checklists with automatic parent tri-state aggregation. |
| `MagicChip` | `ChipAtomProps` | Material 3 chip supporting `selectable` filter chips, `removable` input chips, `draggable` step adjustment (`ArrowLeft`/`ArrowRight`), avatar/leading/remove icons, horizontal/vertical stack lists (`items`), and 7 semantic colors. |
| `MagicProgressIndicator` | `ProgressIndicatorAtomProps` | Linear (`bar`) and circular (`spinner`) Material 3 progress indicators supporting `determinate`, `indeterminate`, `buffer` (`bufferValue`), and `query` modes with custom `diameter` and `strokeWidth`. |
| `MagicRadioButton` | `RadioButtonAtomProps` | Accessible Material 3 radio group (`role="radiogroup"`) with single-selection keyboard/press handling, horizontal/vertical orientation, label positioning (`before`/`after`), and per-option disablement. |
| `MagicSlideToggle` | `SlideToggleAtomProps` | Material 3 switch atom with animated track/thumb, optional `showIcons` check/close glyphs, configurable `iconChecked` / `iconUnchecked`, `labelPosition`, and `required` state. |
| `MagicSlider` | `SliderAtomProps` | Single-thumb (`value`) and dual-thumb range (`rangeStart` / `rangeEnd`) Material 3 slider with `step` quantization, `discrete` value bubble (`displayWith`), `showTickMarks`, and keyboard arrow/Home/End navigation. |
| `MagicTextInput` | `TextInputAtomProps` | Bare Material 3 text input control supporting `type` (`text`, `email`, `password`, `number`, `search`, `tel`, `url`), `multiline` textarea, `readOnly`, `maxLength`, and automatic integration with `MagicFormField`. |
| `MagicToolTip` | `ToolTipAtomProps` | Accessible Material 3 tooltip (`role="tooltip"`) supporting 6 placements (`above`, `below`, `left`, `right`, `before`, `after`), `showDelay` / `hideDelay`, `touchGestures` (`auto`, `on`, `off`), and fallback `MagicButton` trigger. |

### Molecules (17)

| Component | Contract | Composes / Description |
| --- | --- | --- |
| `MagicAccordion` | `AccordionMoleculeProps` | Expandable disclosure panels supporting single and multi-expansion (`multiple`), `outlined`/`filled`/`flush` variants, icons, and badges. |
| `MagicAlert` | `AlertMoleculeProps` | Contextual status banner supporting 7 semantic severities, `tonal`/`filled`/`outlined` appearances, dismiss trigger, and `MagicButton` actions. |
| `MagicAvatar` | `AvatarMoleculeProps` | User/entity avatar with image fallback to initials or icon, `circle`/`rounded`/`square` shapes, status dot, and `MagicAvatarGroup` overlap stack. |
| `MagicBreadcrumbs` | `BreadcrumbsMoleculeProps` | Hierarchical breadcrumb navigation trail with custom separators, leading icons, and automatic middle-item collapse (`maxItems`). |
| `MagicCard` | `CardMoleculeProps` | Material 3 card (`outlined` / `raised`) composing `MagicChip` (`chips`) and `MagicButton` (`actions`) with title, subtitle, header/media/content/actions slots, and 5 `imageSize` presets (`small`, `medium`, `large`, `extra-large`, `full`). |
| `MagicDatePicker` | `DatePickerMoleculeProps` | Single-date and date-range (`mode="range"`) calendar picker composing `MagicFormField`, quick presets, and min/max date constraints. |
| `MagicDialog` | `DialogMoleculeProps` | Accessible Material 3 modal dialog (`sm`, `md`, `lg`, `fullscreen`) with backdrop scrim, close button, scrollable body, and footer `MagicButton` actions. |
| `MagicFormField` | `FormFieldMoleculeProps` | Material 3 form-field decorator (`outlined` / `filled`, `floatLabel`, `hint`, `errorMessage`, `maxLength` counter, `prefix` / `suffix` slots) providing `MagicFormFieldContext` to nested controls (`MagicTextInput`). |
| `MagicListItem` | `ListItemMoleculeProps` | Structured list row composing `MagicAvatar`/icon, title, subtitle, overline, and trailing `MagicBadge`/metadata with selection and divider options. |
| `MagicMenu` | `MenuMoleculeProps` | Anchored Material 3 menu composing `MagicButton` (`triggerType="button"` / `"icon"`) or custom `triggerSlot`, supporting recursive nested submenus (`children` drill-down with Back navigation), dividers, and keyboard dismissal (`Escape` / `Tab`). |
| `MagicPagination` | `PaginationMoleculeProps` | Page navigation bar with first/prev/next/last buttons, sibling windowing with ellipses, page-size selector, and item range summary. |
| `MagicRating` | `RatingMoleculeProps` | Interactive star/icon rating molecule supporting full (`1`) and half-star (`0.5`) precision, clearable selection, value labels, and read-only display. |
| `MagicSearchBar` | `SearchBarMoleculeProps` | Search landmark (`role="search"`) composing `MagicFormField`, `MagicTextInput`, and `MagicButton` with live query change (`onValueChange`), clear action (`onClear`), and submit action (`onSearch`). |
| `MagicSelect` | `SelectMoleculeProps` | Material 3 dropdown select supporting single (`value`) and multi-select (`values` / `multiple` with checkboxes), flat `options` or grouped `optionGroups`, `panelWidth`, and custom `triggerSlot` / `optionRenderer` / `footerSlot`. |
| `MagicStepper` | `StepperMoleculeProps` | Multi-step workflow wizard supporting horizontal and vertical orientations, linear/non-linear step selection, error/optional badges, and navigation buttons. |
| `MagicTabs` | `TabsMoleculeProps` | Tabbed navigation & panel switcher supporting `primary`, `secondary`, and `pills` variants, icons, badges, horizontal scrolling, and closable tabs. |
| `MagicToast` | `ToastMoleculeProps` | Transient snackbar notification supporting 6 placement positions, severity colors, auto-hide countdown progress bar, and action trigger. |

### Organisms (6)

| Component | Contract | Description |
| --- | --- | --- |
| `MagicNavbar` | `NavbarOrganismProps` | Responsive top app bar with brand slot, navigation items, search, theme toggle and user menu |
| `MagicDataTable<T>` | `DataTableOrganismProps` | Sortable, filterable, selectable data table with expandable rows and pagination |
| `MagicShowcaseCatalog` | `MagicShowcaseCatalogProps` | Filterable showcase grid composing cards, chips, badges, progress and search |
| `MagicSidebar` | `SidebarOrganismProps` | Persistent, collapsible mini-rail, and modal navigation drawer with nested items, cycle/depth guards, and collapsible groups |
| `MagicAuthForm` | `AuthFormOrganismProps` | Sign-In, Sign-Up, and Forgot Password authentication organism with OAuth providers, validation alerts, and password visibility toggle |
| `MagicNotificationFeed` | `NotificationFeedOrganismProps` | Filterable activity and alert stream (`all`, `unread`, `critical`) with count badges, category chips, inline actions, and read/dismiss controls |

---

## Usage Examples

### Atomic Form Field + Text Input Composition

```tsx
import { useState } from 'react';
import { MagicFormField, MagicTextInput, MagicIcon } from '@mono-magic/rn-paper';

export function EmailInputField() {
  const [email, setEmail] = useState('');
  const isInvalid = email.length > 0 && !email.includes('@');

  return (
    <MagicFormField
      label="Work Email"
      appearance="outlined"
      hint="We'll never share your email."
      invalid={isInvalid}
      errorMessage="Please enter a valid email address"
      required
      maxLength={64}
      valueLength={email.length}
      prefix={<MagicIcon name="mail" />}
    >
      <MagicTextInput
        type="email"
        placeholder="alex@mono-magic.dev"
        value={email}
        onValueChange={setEmail}
      />
    </MagicFormField>
  );
}
```

### Card with Chips and Actions

```tsx
import { MagicCard } from '@mono-magic/rn-paper';

export function ProjectCard() {
  return (
    <MagicCard
      appearance="raised"
      title="Material 3 Design System"
      subtitle="React Native Paper v5"
      content="Cross-platform atomic components for Expo and React Native Web."
      chips={[
        { id: 'rn', label: 'React Native', selected: true },
        { id: 'm3', label: 'Material 3' },
      ]}
      actions={[
        { id: 'docs', label: 'Documentation', variant: 'text' },
        { id: 'explore', label: 'Explore', variant: 'filled', color: 'primary' },
      ]}
    />
  );
}
```

---

## Development & Verification Commands

Run all commands from the workspace root via Nx:

```bash
# Lint source, test, and story files
pnpm exec nx run rn-paper:lint

# Type-check declarations and strict TypeScript contracts
pnpm exec nx run rn-paper:typecheck

# Run Vitest unit tests with V8 coverage (>= 80% across lines, statements, functions, branches)
pnpm exec nx run rn-paper:test -- --coverage

# Launch interactive Storybook dev server
pnpm exec nx run rn-paper:storybook

# Build static Storybook showcase
pnpm exec nx run rn-paper:build-storybook

# Run Storybook play interaction and accessibility tests in headless Chromium
pnpm exec nx run rn-paper:test-storybook
```

---

<!-- COVERAGE_TABLE_START -->
## Test & Coverage Summary

> Auto-synced by `node tools/ci/sync-readmes-and-coverage.mjs`. Updated whenever new functions or unit tests are written.

| Project | Runner | Lines | Statements | Functions | Branches | Threshold | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `rn-paper` | Vitest V8 + Storybook Vitest | **95.0%** | **94.5%** | **94.4%** | **87.0%** | `>= 80%` | Passing |
<!-- COVERAGE_TABLE_END -->

## Standalone themed showcase

The showcase is separate from Storybook/Widgetbook and stays out of the public library API.
It contains overview, colors, typography, iconography and a searchable live gallery.
The eleven themes remain selectable throughout.

```bash
pnpm exec nx run rn-paper:showcase
pnpm exec nx run rn-paper:build-showcase
```

The showcase builds its component catalog from every `*.stories.tsx` file with Storybook portable stories (`composeStories`), so each story is a live example on its component's page (`#/components/<id>`) with a "Show code" snippet. A new story appears in the showcase without any extra code. `showcase/stories.spec.tsx` (run by `nx test rn-paper`) fails when a story file is missing from the catalog or an example fails to render.
