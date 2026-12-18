# `fl_mat` — Flutter Material 3 Atomic Design Component Library

`fl_mat` is Mono-Magic's Flutter 3.50 Material 3 UI library implementing strict interface parity with `@mono-magic/atomic-design-interfaces` and Angular Material (`libs/ui/ng-mat`).

- **Dart Package**: `fl_mat` (`libs/ui/fl-mat`, Dart SDK `^3.14`, depends only on `flutter` and `widgetbook ^3.25`)
- **Nx Project**: `fl-mat`
- **Tags**: `scope:ui`, `type:ui`, `framework:flutter`, `ds:material`, `lang:dart`
- **Domain Boundary**: Presentational widgets only. Dart mirrors of the TypeScript contracts live in `lib/src/interfaces/atomic_interfaces.dart`; the package must never depend on data-access or feature code.

---

## Architecture & Design Principles

- **Atomic Design Taxonomy**: Organized into `atoms`, `molecules`, `organisms`, and `templates`, with unified contracts in `lib/src/interfaces/atomic_interfaces.dart`.
- **Material 3 Theme & Semantic Tokens**: Dynamic `ColorScheme` resolution plus `MagicSemanticColors` (`ThemeExtension`) for `success`, `warning`, and `neutral` roles alongside `primary`, `secondary`, `tertiary`, and `error`.
- **Strict Form Field Composition**: `MagicTextInput` is a bare input control (`TextInputControlProps`). Labels, hints, validation errors, container appearance (`outlined` / `filled`), floating labels, and affixes belong on `MagicFormField`, propagated via `MagicFormFieldScope` without double borders.
- **Tree-Shake-Safe Icons**: `MagicIcon` and `resolveMagicIconData` map string icon names (`snake_case` / `kebab-case`) to compile-time `Icons.*` constants so `flutter build web --release --tree-shake-icons` succeeds without `--no-tree-shake-icons`.

---

## Official Documentation & References

| Topic / Technology | Reference | Why It Is Used Here |
| :--- | :--- | :--- |
| **Flutter** | [Flutter Documentation](https://docs.flutter.dev/) | Widget framework, `StatelessWidget` / `StatefulWidget` composition |
| **Material 3 in Flutter** | [Material 3 for Flutter](https://docs.flutter.dev/ui/design/material) | `ColorScheme`, `ThemeData(useMaterial3: true)` and M3 widgets |
| **Material Design 3** | [m3.material.io](https://m3.material.io/) | Color roles, variants, shapes and the 7 shared palettes |
| **`ThemeExtension`** | [ThemeExtension API](https://api.flutter.dev/flutter/material/ThemeExtension-class.html) | `MagicSemanticColors` (`success`, `warning`, `neutral`) |
| **Semantics & Accessibility** | [Flutter Accessibility](https://docs.flutter.dev/ui/accessibility-and-internationalization/accessibility) | `Semantics` labels and roles on every interactive widget |
| **Icon Tree Shaking** | [`flutter build web`](https://docs.flutter.dev/deployment/web) | Constant `Icons.*` lookups keep `--tree-shake-icons` working |
| **Widgetbook 3** | [Widgetbook Docs](https://docs.widgetbook.io/) | Interactive use-case catalog with theme, viewport and text-scale addons |
| **flutter_test** | [Testing Flutter apps](https://docs.flutter.dev/testing/overview) | Widget tests and `flutter test --coverage` |
| **Atomic Design** | [Atomic Design (Brad Frost)](https://atomicdesign.bradfrost.com/) | Atom → molecule → organism → template tiers |

---

## Material 3 Palettes (`MagicTheme` & `MagicSemanticColors`)

`MagicTheme` provides 11 Material 3 themes shared with the other Mono-Magic UI libraries. Each theme owns its color roles, heading and body typefaces, preferred Material Icons style, and base corner radius. Color roles are generated from each theme's seed colors with Material's HCT tonal palettes.

| Theme (`MagicPaletteName`) | ID | Brightness | Display Name | Headings / Body | Icons | Radius |
| --- | --- | --- | --- | --- | --- | --- |
| `MagicPaletteName.azureBlue` | `azure-blue` | Light | Azure (Light) | Roboto / Roboto | filled | 12 |
| `MagicPaletteName.lightTheme` | `light-theme` | Light | Iris (Light) | Plus Jakarta Sans / Plus Jakarta Sans | rounded | 16 |
| `MagicPaletteName.darkTheme` | `dark-theme` | Dark | Terminal (Dark) | Space Grotesk / Inter | sharp | 4 |
| `MagicPaletteName.roseRed` | `rose-red` | Light | Rosewood (Light) | Fraunces / Inter | outlined | 20 |
| `MagicPaletteName.cyanOrange` | `cyan-orange` | Dark | Deep Sea (Dark) | Inter / Inter | outlined | 8 |
| `MagicPaletteName.orangeRed` | `orange-red` | Light | Terracotta (Light) | Fraunces / Plus Jakarta Sans | rounded | 16 |
| `MagicPaletteName.magentaViolet` | `magenta-violet` | Dark | Nebula (Dark) | Space Grotesk / Plus Jakarta Sans | rounded | 20 |
| `MagicPaletteName.emeraldForest` | `emerald-forest` | Light | Emerald Forest (Light) | Fraunces / Inter | outlined | 12 |
| `MagicPaletteName.midnightViolet` | `midnight-violet` | Dark | Midnight Violet (Dark) | Space Grotesk / Space Grotesk | sharp | 2 |
| `MagicPaletteName.nordicSlate` | `nordic-slate` | Light | Nordic Slate (Light) | Inter / Inter | outlined | 6 |
| `MagicPaletteName.amberCopper` | `amber-copper` | Dark | Amber Copper (Dark) | Fraunces / Roboto | filled | 12 |

Typefaces other than the platform default (Inter, Plus Jakarta Sans, Space Grotesk, Fraunces) must be bundled by the host app; Flutter falls back to the platform font when a family is not registered. `iconStyle` is exposed on `MagicPaletteName` for apps to choose `Icons.*_outlined` / `_rounded` / `_sharp` variants; `MagicIcon` name lookups still resolve filled glyphs.

### Applying a Palette

```dart
import 'package:fl_mat/fl_mat.dart';
import 'package:flutter/material.dart';

class App extends StatelessWidget {
  const App({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      theme: MagicTheme.byPalette(MagicPaletteName.azureBlue),
      darkTheme: MagicTheme.byPalette(MagicPaletteName.darkTheme),
      home: const HomeScreen(),
    );
  }
}
```

Use `MagicTheme.resolveIntent(context, ColorIntent.success)` to resolve `(main, onMain, container, onContainer)` for any of the 7 `ColorIntent` values (`primary`, `secondary`, `tertiary`, `success`, `warning`, `error`, `neutral`), and `MagicTheme.metricsFor(AtomicSize.md)` for standardized `xs`–`xl` sizing metrics.

---

## Component Catalog

### Atoms (11)

| Component | Key Features |
| --- | --- |
| `MagicBadge` | Numeric/string pill or dot badge, 8 `BadgePosition` placements, `overlap`, `hidden`/`disabled`, `child`/`icon`/`label` fallback |
| `MagicButton` | 5 `ButtonVariant`s (`filled`, `tonal`, `outlined`, `elevated`, `text`), 5 `ButtonKind`s (`standard`, `icon`, `fab`, `miniFab`, `extendedFab`), 4 `ButtonShape`s, loading spinner, `disabledInteractive` |
| `MagicButtonToggle` | `SegmentedButton`-backed `single`/`multiple` selection, horizontal & vertical (`Axis.vertical`) orientation, `standard`/`legacy` appearance, `hideSelectionIndicator` |
| `MagicCheckBox` | Single tri-state (`checked`/`indeterminate`) checkbox and immutable recursive `CheckBoxTask` subtask trees with automatic parent aggregation |
| `MagicChip` | 4 `ChipVariant`s (`basic`, `selectable`, `input`, `draggable`), horizontal/vertical layout, avatars/icons, inline add/edit/remove, accessible reorder controls |
| `MagicProgressIndicator` | Linear `bar` and circular `spinner` across `determinate`, `indeterminate`, `buffer`, and `query` modes on a `0..100` scale |
| `MagicRadioButton` | `RadioGroup<T>` + `Radio<T>` options, vertical/horizontal layouts, per-option `labelPosition`, `disabledInteractive`, clickable labels |
| `MagicSlideToggle` | Material 3 `Switch` with `activeThumbColor`/`thumbColor`/`trackColor`/`thumbIcon`, `hideIcon`, `before`/`after` label placement |
| `MagicSlider` | Single-thumb `Slider` and dual-thumb `RangeSlider`, `discrete` value indicators (`defaultMagicSliderDisplayWith`), step `showTickMarks` |
| `MagicTextInput` | Bare `TextFormField` implementing `MagicTextInputControlProps`, 7 `TextInputTypeKind`s, `autofillHints`, `MagicFormFieldScope` integration |
| `MagicToolTip` | `Tooltip` with `constraints`, `showDelay`/`hideDelay`, 6 `ToolTipPosition`s, `ToolTipTouchGestures`, and `disabled` suppression |

### Molecules (17)

| Component | Key Features |
| --- | --- |
| `MagicAccordion` | Expandable disclosure panels (`single`/`multiple` expansion, `outlined`/`filled`/`flush` appearances, leading icons, badges, custom content builders) |
| `MagicAlert` | Contextual Material 3 status banner across 7 semantic severities, `tonal`/`filled`/`outlined` appearances, dismiss trigger, and `MagicButton` actions |
| `MagicAvatar` | User/entity avatar with image, initials, or icon fallback, `circle`/`rounded`/`square` shapes, status presence dot, and stacked `MagicAvatarGroup` |
| `MagicBreadcrumbs` | Hierarchical breadcrumb navigation trail with custom separators, item icons, and automatic middle-item collapse (`maxItems`) |
| `MagicCard` | `outlined`/`raised` M3 surface, `basic`/`withActions`/`withChips` variants, `headerSlot`/`mediaSlot`/`footerSlot`, `CardImageSize` presets, `onActionClick`/`onChipSelect` |
| `MagicDatePicker` | Single-date and date-range (`DatePickerMode.range`) calendar picker composing `MagicFormField`, quick presets, and min/max date bounds |
| `MagicDialog` | Inline and modal route (`showMagicDialog`) Material 3 dialog (`sm`, `md`, `lg`, `fullscreen`), close button, scrollable content, and `MagicButton` footer actions |
| `MagicFormField` | `outlined`/`filled` container, `auto`/`always` `floatLabel`, `fixed`/`dynamic` `subscriptSizing`, `hint`/`errorText`, `prefix`/`suffix`, `MagicFormFieldScope` |
| `MagicListItem` | Structured list row composing `MagicAvatar`/icon, title, subtitle, overline, trailing `MagicBadge`/metadata, selection state, and dividers |
| `MagicMenu` | `MenuAnchor` + `MenuItemButton` + recursive `SubmenuButton` cascades, `button`/`icon` trigger, `xPosition`/`yPosition`/`overlapTrigger`/`hasBackdrop` |
| `MagicPagination` | Page navigation bar with first/prev/next/last buttons, ellipsis sibling windowing, page-size dropdown, and total item range summary |
| `MagicRating` | Interactive star/icon rating control supporting full (`1.0`) and half-star (`0.5`) precision, clearable rating, value labels, and read-only mode |
| `MagicSearchBar` | Composes `MagicFormField`, `MagicTextInput` (`search`), and `MagicButton` with controlled/uncontrolled query state and `loading`/`disabled` handling |
| `MagicSelect` | Composes `MagicFormField` and `MenuAnchor` for single-select & multi-select checkboxes, flat `options` & `optionGroups`, and `customTriggerSummary` |
| `MagicStepper` | Horizontal and vertical multi-step workflow wizard with linear/non-linear step navigation, optional/error step indicators, and control buttons |
| `MagicTabs` | Material 3 tabbed navigation & panel switcher (`primary`, `secondary`, `pills` variants, icons, badges, scrollable tabs, closable tabs) |
| `MagicToast` | Transient notification banner supporting 6 screen positions, severity palettes, auto-hide progress indicator, and action button |


### Organisms (6)

| Component | Key Features |
| --- | --- |
| `MagicNavbar` | Material 3 top app bar (`PreferredSizeWidget`) composing brand identity, primary navigation, search and action slots (`MagicNavbarProps`) |
| `MagicDataTable<T>` | Responsive data table with sorting, search, row selection, expandable drill-down rows and pagination (`MagicDataTableProps<T>`) |
| `MagicShowcaseCatalog` | Filterable showcase grid composing `MagicCard`, `MagicChip`, `MagicBadge`, `MagicProgressIndicator` and `MagicSearchBar` (`MagicShowcaseCatalogProps`) |
| `MagicSidebar` | Responsive Material 3 navigation drawer supporting `persistent`, `mini`, and `modal` variants, nested items with cycle/depth guards, collapsible groups, and active highlighting |
| `MagicAuthForm` | Unified Sign-In, Sign-Up, and Forgot Password card composing `MagicTabs`, `MagicFormField`, `MagicTextInput`, `MagicCheckBox`, `MagicAlert`, and OAuth provider actions |
| `MagicNotificationFeed` | Filterable notification & activity stream with `all`/`unread`/`critical` tabs, unread count badges, category chips, inline actions, and read/dismiss controls |

---

## Usage Examples

### Buttons & Badges

```dart
MagicBadge(
  content: 3,
  color: ColorIntent.error,
  position: BadgePosition.aboveAfter,
  child: MagicButton(
    label: 'Notifications',
    variant: ButtonVariant.tonal,
    leadingIconName: 'notifications',
    onPressed: () {},
  ),
)
```

### Strict `MagicFormField` + `MagicTextInput` Composition

```dart
MagicFormField(
  label: 'Work Email',
  hint: 'Used for workspace notifications',
  appearance: FormFieldAppearance.outlined,
  requiredField: true,
  prefix: const Icon(Icons.email_outlined),
  child: MagicTextInput(
    type: TextInputTypeKind.email,
    placeholder: 'ada@lovelace.dev',
    autocomplete: 'email',
    onChanged: (value) {},
  ),
)
```

### Multi-Select with Option Groups (`MagicSelect`)

```dart
MagicSelect<String>(
  label: 'Enabled Palettes',
  multiple: true,
  customTriggerSummary: true,
  values: const ['azure-blue', 'dark-theme'],
  optionGroups: const [
    SelectOptionGroup(
      label: 'Light Palettes',
      options: [
        SelectOption(value: 'azure-blue', label: 'Azure Blue'),
        SelectOption(value: 'rose-red', label: 'Rose Red'),
      ],
    ),
    SelectOptionGroup(
      label: 'Dark Palettes',
      options: [
        SelectOption(value: 'dark-theme', label: 'Green / Orange'),
        SelectOption(value: 'cyan-orange', label: 'Cyan Orange'),
      ],
    ),
  ],
  onMultiChanged: (selected) {},
)
```

---

## Widgetbook 3.25 Catalog

`lib/widgetbook.dart` configures `Widgetbook.material` with:
- **Addons**: `MaterialThemeAddon` (all 11 `MagicPaletteName` themes), `ViewportAddon` (none, iPhone 13, Galaxy S20, MacBook Pro), `TextScaleAddon` (`0.75`–`2.0`), `AlignmentAddon`, and `InspectorAddon`.
- **Categories**:
  - **Atoms** (`lib/widgetbook/atoms/*_use_cases.dart`): Interactive Playground knobs and visual galleries for all 11 atoms.
  - **Molecules** (`lib/widgetbook/molecules/*_use_cases.dart`): Interactive Playgrounds and variant galleries for all 17 molecules.
  - **Organisms** (`lib/widgetbook/organisms/*_use_cases.dart`): Use cases for `MagicNavbar`, `MagicDataTable` and `MagicShowcaseCatalog`.

---

## Nx Workspace Commands

Run all commands from the repository root with Flutter on `PATH`:

```bash
# Static analysis (flutter analyze)
pnpm exec nx run fl-mat:lint

# Run full widget test suite
pnpm exec nx run fl-mat:test

# Launch interactive Widgetbook in Chrome
pnpm exec nx run fl-mat:widgetbook

# Build release Widgetbook web bundle (verifies --tree-shake-icons)
pnpm exec nx run fl-mat:build-widgetbook
```

To verify test line coverage locally:

```bash
(cd libs/ui/fl-mat && flutter test --coverage)
```

---

<!-- COVERAGE_TABLE_START -->
## Test & Coverage Summary

> Auto-synced by `node tools/ci/sync-readmes-and-coverage.mjs`. Updated whenever new functions or unit tests are written.

| Project | Runner | Lines | Statements | Functions | Branches | Threshold | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `fl-mat` | Flutter Test (`flutter test --coverage`) | **92.9%** | **92.9%** | **92.9%** | **92.9%** | `>= 80%` | Passing |
<!-- COVERAGE_TABLE_END -->

## Standalone themed showcase

The showcase is separate from Storybook/Widgetbook and stays out of the public library API.
It contains overview, colors, typography, iconography and a searchable live gallery.
The eleven themes remain selectable throughout.

```bash
pnpm exec nx run fl-mat:showcase
pnpm exec nx run fl-mat:build-showcase
```

Flutter requires the SDK version in `pubspec.yaml`. Typeface families are declared by the theme; host apps must bundle non-default fonts. Icon style is theme metadata; native `IconData` is selected explicitly. The gallery reuses all 233 Widgetbook use cases with initial presets and no Widgetbook runtime. Select a named example to render it at a time.
