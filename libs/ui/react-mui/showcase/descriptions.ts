/** One-line descriptions shown on the component cards and detail pages. */
const DESCRIPTIONS: Readonly<Record<string, string>> = {
  MagicMuiThemeProvider: "Material 3 palette and baseline provider",
  MagicIcon: "Material Icons and custom React glyphs",
  MagicBadge: "Anchored counts and status indicators",
  MagicButton: "Buttons, icon buttons, and floating actions",
  MagicButtonToggle: "Single and multiple segmented selections",
  MagicCheckBox: "Binary, mixed, and hierarchical checks",
  MagicChip: "Assist, filter, input, and draggable chips",
  MagicProgressIndicator: "Linear and circular progress modes",
  MagicRadioButton: "Accessible single-choice radio groups",
  MagicSlideToggle: "Material on/off switches",
  MagicSlider: "Single-value and range sliders",
  MagicTextInput: "Bare native text input control",
  MagicToolTip: "Short hover and keyboard hints",
  MagicAccordion: "Expandable content panels",
  MagicAlert: "Semantic inline feedback",
  MagicAvatar: "Identity, fallback, and presence",
  MagicAvatarGroup: "Overlapping identity collections",
  MagicBreadcrumbs: "Collapsible location trails",
  MagicCard: "Content surfaces with media and actions",
  MagicDatePicker: "Single dates, ranges, and times",
  MagicDialog: "Responsive modal workflows",
  MagicFormField: "Labels, hints, and validation shell",
  MagicListItem: "Structured interactive list rows",
  MagicMenu: "Button-triggered action menus",
  MagicPagination: "Page and page-size navigation",
  MagicRating: "Whole and half-step ratings",
  MagicSearchBar: "Input and submit search pattern",
  MagicSelect: "Single, multiple, and grouped options",
  MagicStepper: "Linear and non-linear workflows",
  MagicTabs: "Horizontal and vertical tab panels",
  MagicToast: "Transient semantic notifications",
  MagicDataTable: "Searchable, sortable, selectable data",
  MagicNavbar: "Product navigation and account actions",
  MagicShowcaseCatalog: "Filterable metric-rich card catalogs",
  MagicSidebar: "Persistent, mini-rail, and modal navigation",
  MagicAuthForm: "Sign-in, registration, and password reset",
  MagicNotificationFeed: "Filterable activity and alert streams",
};

/**
 * Returns the one-line description of a component.
 *
 * @param name - The exported component name.
 * @returns The description, or a generic line for components without one.
 */
export function describeComponent(name: string): string {
  return DESCRIPTIONS[name] ?? "Live examples from the component's Storybook stories.";
}
