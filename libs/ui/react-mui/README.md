# `@mono-magic/react-mui` (`libs/ui/react-mui`)

React 19 (`19.3.x`) + Material UI (`@mui/material` `9.5.x`) design-system component library adhering to **Atomic Design**, **contract-first interfaces** from `@mono-magic/atomic-design-interfaces`, **Material 3 (MD3) theming** across 7 curated palettes, and dual controlled/uncontrolled React ergonomics with direct React 19 `ref` prop forwarding.

- **npm Package**: `@mono-magic/react-mui` (private workspace package, ESM)
- **Nx Project**: `react-mui`
- **Tags**: `scope:ui`, `type:ui`, `framework:react`, `ds:material`, `lang:ts`
- **Framework Versions** (pinned in the root `package.json`): React `19`, `@mui/material ^9.5` (+ Emotion)
- **Workspace Dependencies**: `@mono-magic/atomic-design-interfaces`
- **Domain Boundary**: Presentational components only. Must never import `libs/data-access/*`, `libs/features/*` or another UI implementation library.


## Architecture & Conventions

- **Component prefix**: `Magic*` (`MagicButton`, `MagicFormField`, etc.), matching `@mono-magic/ng-mat` feature-for-feature.
- **Contract-first typing**: every component extends its corresponding `*AtomProps` or `*MoleculeProps` contract from `@mono-magic/atomic-design-interfaces`, keeping shared design contracts framework-agnostic.
- **React 19 ergonomics**:
  - Direct `ref` prop forwarding without `forwardRef` wrappers.
  - Controlled (`value` / `checked` + `onChange`) and uncontrolled (`defaultValue` / `defaultChecked`) support via `useControllableState`.
- **Strict Atomic Design boundaries**:
  - **Atoms** (`MagicTextInput`, `MagicButton`, `MagicChip`, etc.) are bare, single-purpose UI primitives. `MagicTextInput` renders only an input control (`OutlinedInput` / `FilledInput` / `InputBase`) and never renders a `FormControl`, `<label>`, or helper text on its own.
  - **Molecules** (`MagicFormField`, `MagicSearchBar`, `MagicCard`, `MagicMenu`, `MagicSelect`) compose atoms and provide layout, labels, hints, validation messages, and prefix/suffix slots via `MagicFormFieldContext`.
- **Zero demo data in component source**: showcase fixtures live strictly in `.stories.tsx` and `.spec.tsx`.

---

## Material 3 Theming

`@mono-magic/react-mui` ships 11 Material 3 themes shared with every other Mono-Magic UI library. Each theme owns its color roles (generated from seed colors with Material's HCT tonal palettes), heading and body typefaces, Material Icons style, and base corner radius. `createMagicMuiTheme` applies all of them through the MUI theme (`typography`, `shape.borderRadius`, `MuiIcon` `baseClassName`); host apps load the typefaces and the four Material Icons families.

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

### Theme Provider & Factory Usage

Wrap your application in `MagicMuiThemeProvider` (or build a custom MUI `Theme` with `createMagicMuiTheme`):

```tsx
import {
  MagicMuiThemeProvider,
  createMagicMuiTheme,
  MagicButton,
} from '@mono-magic/react-mui';

export function App() {
  return (
    <MagicMuiThemeProvider palette="azure-blue">
      <MagicButton label="Save Changes" variant="contained" color="primary" />
    </MagicMuiThemeProvider>
  );
}

// Or construct a theme instance directly:
const customDarkTheme = createMagicMuiTheme('cyan-orange');
```

### Semantic Tokens

- **Color Intents (`ColorIntent`)**: `'primary' | 'secondary' | 'tertiary' | 'success' | 'warning' | 'error' | 'neutral'`
- **Atomic Sizes (`AtomicSize`)**: `'xs' | 'sm' | 'md' | 'lg' | 'xl'` (accessible via `MAGIC_SIZE_METRICS`)
- **Shapes (`ButtonShape`)**: `'square' | 'rounded' | 'pill'` (accessible via `MAGIC_SHAPE_RADIUS`)

---

## Official Documentation & References

| Topic / Technology | Reference | Why It Is Used Here |
| :--- | :--- | :--- |
| **React 19** | [react.dev](https://react.dev/) | Function components, ref-as-prop, controlled / uncontrolled state |
| **Material UI v9** | [MUI Material UI](https://mui.com/material-ui/getting-started/) | Component primitives, `createTheme`, `ThemeProvider`, `sx` |
| **MUI Theming** | [MUI Theming](https://mui.com/material-ui/customization/theming/) | 11 Material 3 themes and semantic intent tokens |
| **Material Design 3** | [m3.material.io](https://m3.material.io/) | Color roles, variants, shapes and the 11 shared themes |
| **Atomic Design** | [Atomic Design (Brad Frost)](https://atomicdesign.bradfrost.com/) | Atom → molecule → organism tiers with 1:1 contract parity |
| **WCAG 2.1 AA / WAI-ARIA APG** | [WCAG 2.1](https://www.w3.org/TR/WCAG21/), [ARIA APG](https://www.w3.org/WAI/ARIA/apg/) | Accessible names, roles and keyboard patterns |
| **Storybook** | [Storybook Docs](https://storybook.js.org/docs) | Interactive stories, `play` tests and visual regression (`storybook-addon-vis`) |

## Component Catalog

### Atoms (11)

| Component | Contract | Description |
| --- | --- | --- |
| `MagicBadge` | `BadgeAtomProps` | Notification badge overlay supporting content counts, dot indicator, overlap, 4 corner positions, hidden/disabled states, and standalone or wrapped children. |
| `MagicButton` | `ButtonAtomProps` | Material 3 button supporting 4 visual variants (`contained`, `outlined`, `text`, `tonal`), 4 kinds (`regular`, `icon`, `fab`, `mini-fab`), 3 shapes (`square`, `rounded`, `pill`), leading/trailing icons, loading spinner, and `disabledInteractive`. |
| `MagicButtonToggle` | `ButtonToggleAtomProps` | Segmented toggle group supporting exclusive (`single`) and multi-selection (`multiple`), horizontal/vertical orientation, `standard`/`legacy` appearance, per-option icons, and disabled states. |
| `MagicCheckBox` | `CheckBoxAtomProps` | Checkbox atom supporting `checked`, `indeterminate`, label positioning (`before`/`after`), recursive hierarchical task trees (`task` + `subtasks` with `allComplete` / `someComplete`), and `disabledInteractive`. |
| `MagicChip` | `ChipAtomProps` | Interactive chip supporting `selectable`, `removable`, `editable` (double-click or Enter inline editing), `draggable` (HTML5 drag events + Arrow key reordering), avatars, leading/remove icons, and vertical stacked layout. |
| `MagicProgressIndicator` | `ProgressIndicatorAtomProps` | Linear (`bar`) and circular (`spinner`) progress indicators supporting `determinate`, `indeterminate`, `buffer`, and `query` modes across all 5 sizes and 7 color intents. |
| `MagicRadioButton` | `RadioButtonAtomProps` | Radio group atom supporting horizontal/vertical layout, label positioning (`before`/`after`), per-option disabled state, and `disabledInteractive`. |
| `MagicSlideToggle` | `SlideToggleAtomProps` | Material 3 switch atom with checked/unchecked track icons (`hideIcon`), label positioning (`before`/`after`), and `disabledInteractive`. |
| `MagicSlider` | `SliderAtomProps` | Single-thumb and dual-thumb (`range`) slider supporting discrete steps, tick marks (`showTickMarks`), value tooltip formatting (`displayWith`), and all 7 color intents. |
| `MagicTextInput` | `TextInputAtomProps` | Bare input control atom (`text`, `email`, `password`, `number`, `search`, `tel`, `url`) that automatically binds to enclosing `MagicFormField` context or renders standalone. |
| `MagicToolTip` | `ToolTipAtomProps` | Accessible tooltip wrapper supporting 6 placements (`above`, `below`, `left`, `right`, `before`, `after`), show/hide delays, touch gestures, and standalone fallback trigger. |

### Molecules (17)

| Component | Contract | Composes / Description |
| --- | --- | --- |
| `MagicAccordion` | `AccordionMoleculeProps` | Expandable disclosure panels supporting single and multi-expansion (`multiple`), `outlined`/`filled`/`flush` appearances, subtitles, badges, and leading icons. |
| `MagicAlert` | `AlertMoleculeProps` | Contextual status banner supporting 7 color severities, `tonal`/`filled`/`outlined` variants, title, description, dismiss button, and `MagicButton` action slots. |
| `MagicAvatar` | `AvatarMoleculeProps` | User/entity representation with image fallback to initials or icon, `circle`/`rounded`/`square` shapes, status indicator dot, and stacked `MagicAvatarGroup`. |
| `MagicBreadcrumbs` | `BreadcrumbsMoleculeProps` | Accessible `aria-label="breadcrumb"` navigation trail with custom separators, item icons, and automatic middle-item collapse (`maxItems`). |
| `MagicCard` | `CardMoleculeProps` | Content container composing `MagicButton` actions and `MagicChip` tags with header title/subtitle, avatar slot, media image sizing (`sm`, `md`, `lg`, `full`), `outlined`/`raised` appearances, and footer slot. |
| `MagicDatePicker` | `DatePickerMoleculeProps` | Single-date and date-range (`mode="range"`) calendar popover composing `MagicFormField`, `MagicTextInput`, quick-select presets, and min/max date constraints. |
| `MagicDialog` | `DialogMoleculeProps` | Accessible modal dialog composing header title/subtitle, close trigger, optional scrollable body, and footer `MagicButton` actions across `sm`, `md`, `lg`, and `fullscreen` sizes. |
| `MagicFormField` | `FormFieldMoleculeProps` | Form field decorator providing `FormControl`, floating label (`auto`/`always`), required marker (`hideRequiredMarker`), prefix/suffix slots, hint text, and live `role="alert"` error messages via `MagicFormFieldContext`. |
| `MagicListItem` | `ListItemMoleculeProps` | Structured list row composing leading `MagicAvatar`/icon, primary title, secondary subtitle, overline, and trailing `MagicBadge`/action metadata with selection and divider support. |
| `MagicMenu` | `MenuMoleculeProps` | Action dropdown menu composing `MagicButton` trigger, Material icons, dividers, per-item disabled states, and recursive nested submenus (`MagicMenuSubmenu`) with hover and keyboard navigation. |
| `MagicPagination` | `PaginationMoleculeProps` | Page navigation bar with first/prev/next/last controls, ellipsis sibling windowing, items-per-page selector, and total range summary. |
| `MagicRating` | `RatingMoleculeProps` | Interactive star/icon rating molecule supporting full (`1`) and half-star (`0.5`) precision, keyboard arrow selection, hover preview labels, clearable state, and read-only display. |
| `MagicSearchBar` | `SearchBarMoleculeProps` | Semantic `role="search"` landmark composing `MagicFormField`, `MagicTextInput`, clear action, and `MagicButton` submit trigger with Enter key submission and loading state. |
| `MagicSelect` | `SelectMoleculeProps<T>` | Dropdown select molecule composing `MagicFormField` and MUI `Select` with flat `options`, grouped `optionGroups`, multi-select checkboxes, and `customTriggerSummary` (`"First (+N others)"`). |
| `MagicStepper` | `StepperMoleculeProps` | Multi-step workflow wizard supporting horizontal and vertical layouts, linear and non-linear navigation, optional/error step states, and step action controls. |
| `MagicTabs` | `TabsMoleculeProps` | Accessible `role="tablist"` and `role="tabpanel"` switcher supporting `primary`, `secondary`, and `pills` variants, icons, badges, scrollable overflow, and closable tabs. |
| `MagicToast` | `ToastMoleculeProps` | Transient snackbar notification supporting 6 viewport anchor positions, severity theming, auto-hide countdown progress bar, action button, and pause-on-hover. |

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

`MagicFormField` owns the field chrome (label, prefix/suffix, hint, error text) while `MagicTextInput` provides the bare input control:

```tsx
import { useState } from 'react';
import { MagicFormField, MagicTextInput, MagicIcon } from '@mono-magic/react-mui';

export function EmailField() {
  const [email, setEmail] = useState('');
  const hasError = email.length > 0 && !email.includes('@');

  return (
    <MagicFormField
      label="Work Email"
      appearance="outlined"
      hint="We'll never share your email."
      errorText={hasError ? 'Please enter a valid email address' : undefined}
      required
      prefix={<MagicIcon name="mail" />}
    >
      <MagicTextInput
        type="email"
        placeholder="alex@example.com"
        value={email}
        onChange={setEmail}
      />
    </MagicFormField>
  );
}
```

### Select with Option Groups & Custom Multi-Select Summary

```tsx
import { useState } from 'react';
import { MagicSelect } from '@mono-magic/react-mui';

export function PokemonSelect() {
  const [selected, setSelected] = useState<string[]>(['bulbasaur', 'pikachu']);

  return (
    <MagicSelect<string>
      label="Starter Pokémon"
      multiple
      customTriggerSummary
      value={selected}
      onChange={(next) => setSelected((next as string[]) ?? [])}
      optionGroups={[
        {
          label: 'Grass',
          options: [
            { value: 'bulbasaur', label: 'Bulbasaur' },
            { value: 'chikorita', label: 'Chikorita' },
          ],
        },
        {
          label: 'Electric',
          options: [{ value: 'pikachu', label: 'Pikachu' }],
        },
      ]}
    />
  );
}
```

### Card with Chips & Actions

```tsx
import { MagicCard } from '@mono-magic/react-mui';

export function ProjectCard() {
  return (
    <MagicCard
      title="Material 3 Design System"
      subtitle="React 19 + MUI v9.5"
      appearance="outlined"
      content="Contract-first atomic components with 11 Material 3 themes."
      chips={['React 19', 'MUI v9', 'Material 3']}
      actions={[
        { label: 'Documentation', variant: 'text' },
        { label: 'Explore', variant: 'tonal', color: 'primary' },
      ]}
    />
  );
}
```

---

## Development & Verification Commands

Run all commands from the workspace root via Nx:

```bash
# Lint the library
pnpm exec nx run react-mui:lint

# Typecheck library, unit tests, and Storybook stories
pnpm exec nx run react-mui:typecheck

# Run unit tests with V8 coverage (>= 80% threshold enforced)
pnpm exec nx run react-mui:test -- --coverage

# Launch interactive Storybook dev server
pnpm exec nx run react-mui:storybook

# Build static Storybook showcase
pnpm exec nx run react-mui:build-storybook

# Run Storybook interaction (play) and accessibility tests in headless Chromium
pnpm exec nx run react-mui:test-storybook
```

---

<!-- COVERAGE_TABLE_START -->
## Test & Coverage Summary

> Auto-synced by `node tools/ci/sync-readmes-and-coverage.mjs`. Updated whenever new functions or unit tests are written.

| Project | Runner | Lines | Statements | Functions | Branches | Threshold | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `react-mui` | Vitest V8 + Storybook Vitest | **95.4%** | **95.1%** | **96.4%** | **89.4%** | `>= 80%` | Passing |
<!-- COVERAGE_TABLE_END -->

## Standalone themed showcase

```bash
pnpm exec nx run react-mui:showcase
pnpm exec nx run react-mui:build-showcase
pnpm exec nx run react-mui:typecheck-showcase
```

The showcase builds its component catalog from every `*.stories.tsx` file with Storybook portable stories (`composeStories`), so each story is a live example on its component's page (`#/components/<id>`) with a "Show code" snippet. A new story appears in the showcase without any extra code. `showcase/stories.spec.tsx` (run by `nx test react-mui`) fails when a story file is missing from the catalog or an example fails to render.
