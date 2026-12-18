export type ComponentTier = "Foundation" | "Atom" | "Molecule" | "Organism";

export interface ComponentRegistryEntry {
  name: string;
  tier: ComponentTier;
  description: string;
}

export const COMPONENT_REGISTRY: readonly ComponentRegistryEntry[] = [
  { name: "MagicMuiThemeProvider", tier: "Foundation", description: "Material 3 palette and baseline provider" },
  { name: "MagicIcon", tier: "Foundation", description: "Material Icons and custom React glyphs" },
  { name: "MagicBadge", tier: "Atom", description: "Anchored counts and status indicators" },
  { name: "MagicButton", tier: "Atom", description: "Buttons, icon buttons, and floating actions" },
  { name: "MagicButtonToggle", tier: "Atom", description: "Single and multiple segmented selections" },
  { name: "MagicCheckBox", tier: "Atom", description: "Binary, mixed, and hierarchical checks" },
  { name: "MagicChip", tier: "Atom", description: "Assist, filter, input, and draggable chips" },
  { name: "MagicProgressIndicator", tier: "Atom", description: "Linear and circular progress modes" },
  { name: "MagicRadioButton", tier: "Atom", description: "Accessible single-choice radio groups" },
  { name: "MagicSlideToggle", tier: "Atom", description: "Material on/off switches" },
  { name: "MagicSlider", tier: "Atom", description: "Single-value and range sliders" },
  { name: "MagicTextInput", tier: "Atom", description: "Bare native text input control" },
  { name: "MagicToolTip", tier: "Atom", description: "Short hover and keyboard hints" },
  { name: "MagicAccordion", tier: "Molecule", description: "Expandable content panels" },
  { name: "MagicAlert", tier: "Molecule", description: "Semantic inline feedback" },
  { name: "MagicAvatar", tier: "Molecule", description: "Identity, fallback, and presence" },
  { name: "MagicAvatarGroup", tier: "Molecule", description: "Overlapping identity collections" },
  { name: "MagicBreadcrumbs", tier: "Molecule", description: "Collapsible location trails" },
  { name: "MagicCard", tier: "Molecule", description: "Content surfaces with media and actions" },
  { name: "MagicDatePicker", tier: "Molecule", description: "Single dates, ranges, and times" },
  { name: "MagicDialog", tier: "Molecule", description: "Responsive modal workflows" },
  { name: "MagicFormField", tier: "Molecule", description: "Labels, hints, and validation shell" },
  { name: "MagicListItem", tier: "Molecule", description: "Structured interactive list rows" },
  { name: "MagicMenu", tier: "Molecule", description: "Button-triggered action menus" },
  { name: "MagicPagination", tier: "Molecule", description: "Page and page-size navigation" },
  { name: "MagicRating", tier: "Molecule", description: "Whole and half-step ratings" },
  { name: "MagicSearchBar", tier: "Molecule", description: "Input and submit search pattern" },
  { name: "MagicSelect", tier: "Molecule", description: "Single, multiple, and grouped options" },
  { name: "MagicStepper", tier: "Molecule", description: "Linear and non-linear workflows" },
  { name: "MagicTabs", tier: "Molecule", description: "Horizontal and vertical tab panels" },
  { name: "MagicToast", tier: "Molecule", description: "Transient semantic notifications" },
  { name: "MagicDataTable", tier: "Organism", description: "Searchable, sortable, selectable data" },
  { name: "MagicNavbar", tier: "Organism", description: "Product navigation and account actions" },
  { name: "MagicShowcaseCatalog", tier: "Organism", description: "Filterable metric-rich card catalogs" },
  { name: "MagicSidebar", tier: "Organism", description: "Persistent, mini-rail, and modal navigation" },
  { name: "MagicAuthForm", tier: "Organism", description: "Sign-in, registration, and password reset" },
  { name: "MagicNotificationFeed", tier: "Organism", description: "Filterable activity and alert streams" },
] as const;

export function componentId(name: string) {
  return `component-${name.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase()}`;
}

export function matchesComponent(name: string, query: string) {
  const normalized = query.trim().toLowerCase().replace(/^magic/, "");
  return !normalized || name.toLowerCase().replace(/^magic/, "").includes(normalized);
}
