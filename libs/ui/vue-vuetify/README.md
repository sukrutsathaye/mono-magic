# `@mono-magic/vue-vuetify` (`libs/ui/vue-vuetify`)

Vue 3 (`3.5.x`) + Vuetify 3 (`3.12.x`) Material 3 design-system component library adhering to **Atomic Design**, **contract-first interfaces** from `@mono-magic/atomic-design-interfaces`, and interactive Storybook visual regression testing (`storybook-addon-vis`).

- **npm Package**: `@mono-magic/vue-vuetify` (private workspace package, ESM)
- **Nx Project**: `vue-vuetify`
- **Tags**: `scope:ui`, `type:ui`, `framework:vue`, `ds:material`, `lang:ts`
- **Dependencies**: `vue ^3.5`, `vuetify ^3.13`, `@mdi/font`, `@mono-magic/atomic-design-interfaces`
- **Domain Boundary**: Presentational components only. Depends on `atomic-design-interfaces` for contracts and must never import `libs/data-access/*`, `libs/features/*` or another UI implementation library.

## Architecture

- **Contract-first SFCs**: every component is a `<script setup lang="ts">` single-file component whose exported `Magic*Props` interface extends the matching `@mono-magic/atomic-design-interfaces` contract (Root Framework Superset + Smart Polymorphic Props), declared with `withDefaults(defineProps<...>())` and typed `defineEmits`.
- **Vue-idiomatic bindings**: stateful components support `v-model` (`modelValue` + `update:modelValue`) alongside the contract's `value` / `checked` props, and expose named slots (`label`, `hint`, `error`, `media`, `header`, `footer`, …) for composition.
- **Theme bridge** (`src/lib/theme.ts`): `mapColorIntentToVuetify`, `mapAtomicSizeToVuetify`, `mapAtomicSizeToDensity` and `normalizeMdiIcon` translate contract tokens into Vuetify props, so no component hard-codes colors or sizes. `MAGIC_VUETIFY_THEME_COLORS` holds the light and dark Material 3 role colors.
- **Vuetify instance** (`src/lib/vuetify.ts`): `createMagicVuetify(overrides)` registers all components and directives, the MDI icon set, the `magicLight` / `magicDark` themes, and the 11 named Material 3 themes shared with the other UI libraries. `MAGIC_VUETIFY_THEME_TOKENS` exposes each theme's typefaces, preferred icon style and radius, also emitted as `--v-magic-font-body`, `--v-magic-font-display`, `--v-magic-radius` and `--v-magic-icon-style`; import `src/lib/styles/magic-theme.css` to apply the typefaces. Vuetify keeps the MDI icon set and its own rounding, so icon style and radius are advisory here.
- **Bottom-up tiers**: atoms (`src/lib/atoms`) → molecules (`src/lib/molecules`, composing atoms) → organisms (`src/lib/organisms`), each re-exported from `src/index.ts`.
- **Vite pre-bundling**: `vite.config.mts` lists `vuetify` and its subpaths in `optimizeDeps.include` so Storybook and Vitest browser runs do not re-optimize mid-test.

## Official Documentation & References

| Topic / Technology | Reference | Why It Is Used Here |
| :--- | :--- | :--- |
| **Vue 3** | [Vue 3 Guide](https://vuejs.org/guide/introduction.html) | `<script setup>` SFCs, `defineProps` / `defineEmits`, component `v-model` |
| **Vuetify 3** | [Vuetify Documentation](https://vuetifyjs.com/en/getting-started/installation/) | Material component primitives, themes and density |
| **Material Design 3** | [m3.material.io](https://m3.material.io/) | Color roles, component variants and shapes |
| **Material Design Icons** | [MDI Icon Library](https://pictogrammers.com/library/mdi/) | `mdi-*` icon names used through `normalizeMdiIcon` |
| **Atomic Design** | [Atomic Design (Brad Frost)](https://atomicdesign.bradfrost.com/) | Atom → molecule → organism tiers |
| **WCAG 2.1 AA / WAI-ARIA APG** | [WCAG 2.1](https://www.w3.org/TR/WCAG21/), [ARIA APG](https://www.w3.org/WAI/ARIA/apg/) | Accessible names, roles and keyboard patterns |
| **Vue Test Utils** | [Vue Test Utils](https://test-utils.vuejs.org/) | Component unit tests with Vitest |
| **Storybook (Vue 3 + Vite)** | [Storybook for Vue](https://storybook.js.org/docs/get-started/frameworks/vue3-vite) | Interactive stories and visual regression (`storybook-addon-vis`) |

## Implemented Component Catalog

### Atoms (11)

| Component | Contract | Description |
| --- | --- | --- |
| `MagicBadge` | `BadgeAtomProps` | Notification badge overlay supporting numeric counts, `maxCount`, dot mode, 4 corner positions, overlap, and hidden/disabled states. |
| `MagicButton` | `ButtonAtomProps` | Material 3 button supporting 5 variants (`filled`, `tonal`, `outlined`, `elevated`, `text`), 5 kinds (`default`, `icon`, `fab`, `mini-fab`, `extended-fab`), 4 shapes, loading spinner, and `disabledInteractive`. |
| `MagicButtonToggle` | `ButtonToggleAtomProps` | Segmented toggle group supporting single and multi-select (`multiple`), horizontal/vertical layout, and per-option icons. |
| `MagicCheckBox` | `CheckBoxAtomProps` | Tri-state checkbox (`checked`, `indeterminate`) and recursive hierarchical `CheckBoxTask` checklists. |
| `MagicChip` | `ChipAtomProps` | Interactive Material 3 chip supporting `selectable`, `removable`, `editable`, `draggable` reordering, and chip lists. |
| `MagicProgressIndicator` | `ProgressIndicatorAtomProps` | Linear (`bar`) and circular (`spinner`) progress indicators across `determinate`, `indeterminate`, `buffer`, and `query` modes. |
| `MagicRadioButton` | `RadioButtonAtomProps` | Accessible radio group supporting horizontal/vertical orientation, label placement, and `disabledInteractive`. |
| `MagicSlideToggle` | `SlideToggleAtomProps` | Material 3 switch control with track icons (`hideIcon`), label placement, and `disabledInteractive`. |
| `MagicSlider` | `SliderAtomProps` | Single-thumb and dual-thumb (`range`) slider with discrete steps, tick marks, and custom tooltip formatting. |
| `MagicTextInput` | `TextInputAtomProps` | Bare input control supporting `text`, `email`, `password`, `number`, `search`, `tel`, `url`, and multiline mode. |
| `MagicToolTip` | `ToolTipAtomProps` | Accessible tooltip wrapper supporting 6 placements, show/hide delays, and standalone fallback trigger. |

### Molecules (17)

| Component | Contract | Description |
| --- | --- | --- |
| `MagicAccordion` | `AccordionMoleculeProps` | Expandable accordion panels supporting single/multi expand, icons, and disabled items. |
| `MagicAlert` | `AlertMoleculeProps` | Contextual alert banner with 4 intents, dismissible close button, and action slot. |
| `MagicAvatar` | `AvatarMoleculeProps` | User avatar supporting image, initials fallback, status indicator, and avatar groups. |
| `MagicBreadcrumbs` | `BreadcrumbsMoleculeProps` | Hierarchical breadcrumb navigation with custom separators and overflow collapsing. |
| `MagicCard` | `CardMoleculeProps` | Material 3 surface card supporting `elevated`, `filled`, and `outlined` variants, media, and action slots. |
| `MagicDatePicker` | `DatePickerMoleculeProps` | Date input and calendar picker supporting min/max bounds, range mode, and clearable state. |
| `MagicDialog` | `DialogMoleculeProps` | Modal dialog supporting sizes, persistent/fullscreen modes, and header/footer slots. |
| `MagicFormField` | `FormFieldMoleculeProps` | Form field wrapper with label, required marker, helper/error text, and prefix/suffix slots. |
| `MagicListItem` | `ListItemMoleculeProps` | Interactive list row with leading/trailing slots, metadata, and active/disabled states. |
| `MagicMenu` | `MenuMoleculeProps` | Contextual dropdown menu supporting nested items, icons, dividers, and keyboard navigation. |
| `MagicPagination` | `PaginationMoleculeProps` | Page navigation bar with boundary buttons, sibling counts, and page-size selector. |
| `MagicRating` | `RatingMoleculeProps` | Interactive star rating control supporting half-steps, read-only mode, and custom icons. |
| `MagicSearchBar` | `SearchBarMoleculeProps` | Search input with clear button, debounce/submit callbacks, and suggestion support. |
| `MagicSelect` | `SelectMoleculeProps` | Single/multi-select dropdown with search filtering, clearable state, and option groups. |
| `MagicStepper` | `StepperMoleculeProps` | Multi-step wizard supporting horizontal/vertical orientation, linear mode, and step validation. |
| `MagicTabs` | `TabsMoleculeProps` | Tabbed navigation bar with icons, badges, and scrollable overflow. |
| `MagicToast` | `ToastMoleculeProps` | Transient notification toast supporting 4 intents, auto-dismiss, and action buttons. |

### Organisms (3)

| Component | Contract | Description |
| --- | --- | --- |
| `MagicNavbar` | `NavbarOrganismProps` | Responsive top navigation bar with brand slot, nav items, search, theme toggle, and user menu. |
| `MagicDataTable` | `DataTableOrganismProps` | Sortable, selectable data table with sticky header, striped/dense modes, and custom cell slots. |
| `MagicShowcaseCatalog` | `MagicShowcaseCatalogProps` | Filterable multi-column showcase grid with category chips, search bar, metrics, and status badges. |
| `MagicSidebar` | `SidebarOrganismProps` | Persistent, collapsible mini-rail, and modal navigation drawer with nested items, cycle/depth guards, and collapsible groups. |
| `MagicAuthForm` | `AuthFormOrganismProps` | Sign-In, Sign-Up, and Forgot Password authentication organism with OAuth providers, validation alerts, and password visibility toggle. |
| `MagicNotificationFeed` | `NotificationFeedOrganismProps` | Filterable activity and alert stream (`all`, `unread`, `critical`) with count badges, category chips, inline actions, and read/dismiss controls. |

## Usage Examples

### 1. Install the Vuetify Instance

```ts
import { createApp } from 'vue';
import '@mdi/font/css/materialdesignicons.css';
import { createMagicVuetify } from '@mono-magic/vue-vuetify';
import App from './App.vue';

createApp(App).use(createMagicVuetify()).mount('#app');
```

### 2. Form Field + Text Input with `v-model`

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { MagicButton, MagicFormField, MagicTextInput } from '@mono-magic/vue-vuetify';

const email = ref('');
const submit = () => console.log('subscribe', email.value);
</script>

<template>
  <MagicFormField label="Email" hint="We never share it" :error-text="email.includes('@') ? undefined : 'Enter a valid email'">
    <MagicTextInput v-model="email" type="email" required />
  </MagicFormField>
  <MagicButton label="Subscribe" variant="filled" leading-icon="email" @click="submit" />
</template>
```

### 3. Multi-Select with Option Groups

```vue
<MagicSelect
  v-model="toppings"
  label="Toppings"
  multiple
  :option-groups="[
    { label: 'Veg', options: [{ value: 'olive', label: 'Olive' }, { value: 'onion', label: 'Onion' }] },
    { label: 'Meat', options: [{ value: 'ham', label: 'Ham' }] },
  ]"
/>
```

---

## Development & Verification Commands

Run all commands from the workspace root via Nx:

```bash
pnpm nx lint vue-vuetify
pnpm nx typecheck vue-vuetify
pnpm nx test vue-vuetify -- --coverage
pnpm nx storybook vue-vuetify
pnpm nx build-storybook vue-vuetify
pnpm nx test-storybook vue-vuetify
```

---

<!-- COVERAGE_TABLE_START -->
## Test & Coverage Summary

> Auto-synced by `node tools/ci/sync-readmes-and-coverage.mjs`. Updated whenever new functions or unit tests are written.

| Project | Runner | Lines | Statements | Functions | Branches | Threshold | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `vue-vuetify` | Vitest V8 + Storybook Vitest | **90.0%** | **89.5%** | **89.5%** | **82.3%** | `>= 80%` | Passing |
<!-- COVERAGE_TABLE_END -->

## Standalone themed showcase

The showcase is separate from Storybook/Widgetbook and stays out of the public library API.
It contains overview, colors, typography, iconography and a searchable components grid with a page per component.
The eleven themes remain selectable throughout.

```bash
pnpm exec nx run vue-vuetify:showcase
pnpm exec nx run vue-vuetify:build-showcase
pnpm exec nx run vue-vuetify:typecheck-showcase
```

The showcase builds its component catalog from every component `*.stories.ts` file with Storybook portable stories (`composeStories`), so each story is a live example on its component's page (`#/components/<id>`) with a "Show code" snippet. A new story appears in the showcase without any extra code. `showcase/stories.spec.ts` (run by `nx test vue-vuetify`) fails when a story file is missing from the catalog or an example fails to render.
