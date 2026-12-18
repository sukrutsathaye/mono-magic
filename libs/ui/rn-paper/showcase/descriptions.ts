/** One-line descriptions shown on the component cards and detail pages. */
const DESCRIPTIONS: Readonly<Record<string, string>> = {
  MagicIcon: "Material Icons with theme-controlled family and accessible labels.",
  MagicBadge: "Counts, status dots, and anchored presence.",
  MagicButton: "Filled, tonal, outlined, elevated, text, icon, and floating actions.",
  MagicButtonToggle: "Single and multiple segmented selections.",
  MagicCheckBox: "Binary, mixed, and disabled checkbox states.",
  MagicChip: "Assist, filter, input, and selectable chips.",
  MagicProgressIndicator: "Linear, circular, determinate, and indeterminate progress.",
  MagicRadioButton: "Accessible single-choice groups.",
  MagicSlideToggle: "Immediate on and off preferences.",
  MagicSlider: "Single-value and range selection.",
  MagicTextInput: "Native text entry with clear, password, and disabled states.",
  MagicToolTip: "Short hover, focus, and touch guidance.",
  MagicAccordion: "Single and multiple expandable panels.",
  MagicAlert: "Inline success, warning, error, and information feedback.",
  MagicAvatar: "Identity, fallback, and presence indicators.",
  MagicAvatarGroup: "Overlapping collections with overflow counts.",
  MagicBreadcrumbs: "Collapsible location trails.",
  MagicCard: "Content surfaces with media, chips, and actions.",
  MagicDatePicker: "Single dates, ranges, and read-only values.",
  MagicDialog: "Responsive modal confirmation with keyboard dismissal.",
  MagicFormField: "Labels, hints, and validation around a control.",
  MagicListItem: "Structured interactive rows with icons and badges.",
  MagicMenu: "Button-triggered action menus.",
  MagicPagination: "Page navigation and record counts.",
  MagicRating: "Editable and read-only review scores.",
  MagicSearchBar: "Search entry with explicit submission and loading.",
  MagicSelect: "Single, multiple, grouped, and invalid selections.",
  MagicStepper: "Linear and non-linear multi-step workflows.",
  MagicTabs: "Horizontal and vertical tab panels.",
  MagicToast: "Transient semantic notifications with actions.",
  MagicAuthForm: "Sign-in, registration, recovery, validation, and OAuth.",
  MagicDataTable: "Searchable, sortable, selectable, paginated project data.",
  MagicNavbar: "Brand, navigation, search, notifications, and account actions.",
  MagicNotificationFeed: "Filterable activity with read, critical, and dismissal controls.",
  MagicShowcaseCatalog: "Searchable metric-rich component and project catalogs.",
  MagicSidebar: "Persistent, mini-rail, and modal workspace navigation.",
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
