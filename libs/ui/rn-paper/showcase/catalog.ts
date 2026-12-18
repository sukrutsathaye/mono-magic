export type Tier = 'Foundation' | 'Atom' | 'Molecule' | 'Organism';
export interface Example { label: string; props: Record<string, unknown>; }
export interface GalleryEntry { name: string; tier: Tier; description: string; examples: Example[]; }

const options = [
  { label: 'Weekly summary', value: 'weekly' },
  { label: 'Monthly report', value: 'monthly' },
  { label: 'Quarterly review', value: 'quarterly' },
];
const panels = [
  { id: 'delivery', title: 'Delivery details', label: 'Delivery', content: 'Standard delivery arrives in three to five business days.' },
  { id: 'returns', title: 'Returns policy', label: 'Returns', content: 'Return unused items within thirty days.' },
];
const steps = [
  { id: 'account', label: 'Account', completed: true },
  { id: 'details', label: 'Workspace details', description: 'Name your team space' },
  { id: 'review', label: 'Review', optional: true },
];
const columns = [
  { id: 'name', header: 'Project', accessorKey: 'name', sortable: true },
  { id: 'owner', header: 'Owner', accessorKey: 'owner', sortable: true },
  { id: 'status', header: 'Status', accessorKey: 'status' },
];
const rows = [
  { id: 'atlas', name: 'Atlas redesign', owner: 'Maya Chen', status: 'In review' },
  { id: 'orbit', name: 'Orbit analytics', owner: 'Liam Patel', status: 'On track' },
  { id: 'bloom', name: 'Bloom mobile', owner: 'Sofia Reyes', status: 'At risk' },
];
const notifications = [
  { id: 'release', title: 'Release 2.4 is ready', message: 'All accessibility checks passed.', timestamp: '8m ago', severity: 'success', read: false, category: 'Release', icon: 'rocket_launch' },
  { id: 'review', title: 'Contrast needs review', message: 'Nordic Slate tertiary text needs attention.', timestamp: '32m ago', severity: 'warning', read: false, critical: true, category: 'Review', icon: 'visibility' },
];
const entry = (name: string, tier: Tier, description: string, ...examples: Example[]): GalleryEntry => ({ name, tier, description, examples });
const ex = (label: string, props: Record<string, unknown> = {}): Example => ({ label, props });

export const SHOWCASE_CATALOG: GalleryEntry[] = [
  entry('MagicIcon', 'Foundation', 'Material Icons with theme-controlled family and accessible labels.', ex('Semantic glyph', { icon: 'check_circle', size: 32, accessibilityLabel: 'Completed' })),
  entry('MagicBadge', 'Atom', 'Counts, status dots, and anchored presence.', ex('Unread count', { content: 8, label: 'Inbox', color: 'error' }), ex('Hidden empty count', { content: 0, label: 'Archive', hidden: true })),
  entry('MagicButton', 'Atom', 'Filled, tonal, outlined, elevated, text, icon, and floating actions.', ...['filled', 'tonal', 'outlined', 'elevated', 'text'].map((variant) => ex(variant, { label: 'Create project', variant, leadingIcon: 'add' })), ex('Loading', { label: 'Publishing', loading: true }), ex('Disabled', { label: 'Publish', disabled: true })),
  entry('MagicButtonToggle', 'Atom', 'Single and multiple segmented selections.', ex('Report schedule', { options, ariaLabel: 'Report schedule' }), ex('Multiple schedules', { options, selectionMode: 'multiple', ariaLabel: 'Enabled schedules' })),
  entry('MagicCheckBox', 'Atom', 'Binary, mixed, and disabled checkbox states.', ex('Product updates', { label: 'Send me product updates' }), ex('Mixed selection', { label: 'Select all projects', indeterminate: true }), ex('Disabled', { label: 'Required security alerts', checked: true, disabled: true })),
  entry('MagicChip', 'Atom', 'Assist, filter, input, and selectable chips.', ex('Status', { label: 'Ready for review', color: 'success' }), ex('Filters', { variant: 'selectable', multiple: true, chips: [{ id: 'design', label: 'Design' }, { id: 'engineering', label: 'Engineering' }] })),
  entry('MagicProgressIndicator', 'Atom', 'Linear, circular, determinate, and indeterminate progress.', ex('Upload progress', { value: 64, ariaLabel: 'Upload progress' }), ex('Loading', { type: 'spinner', mode: 'indeterminate' })),
  entry('MagicRadioButton', 'Atom', 'Accessible single-choice groups.', ex('Report frequency', { options, ariaLabel: 'Report frequency' })),
  entry('MagicSlideToggle', 'Atom', 'Immediate on and off preferences.', ex('Notifications', { label: 'Enable desktop notifications' }), ex('Managed preference', { label: 'Managed by your organization', disabled: true })),
  entry('MagicSlider', 'Atom', 'Single-value and range selection.', ex('Volume', { ariaLabel: 'Volume', discrete: true }), ex('Price range', { ariaLabel: 'Price range', range: true, min: 0, max: 500, discrete: true })),
  entry('MagicTextInput', 'Atom', 'Native text entry with clear, password, and disabled states.', ex('Project name', { placeholder: 'Atlas workspace', clearable: true }), ex('Work email', { type: 'email', placeholder: 'maya@example.com' }), ex('Disabled', { placeholder: 'Organization ID', disabled: true })),
  entry('MagicToolTip', 'Atom', 'Short hover, focus, and touch guidance.', ex('Storage policy', { message: 'Files are retained for thirty days.', label: 'Storage policy' })),
  entry('MagicAccordion', 'Molecule', 'Single and multiple expandable panels.', ex('Product information', { items: panels }), ex('Multiple open', { items: panels, multiple: true, appearance: 'raised' })),
  entry('MagicAlert', 'Molecule', 'Inline success, warning, error, and information feedback.', ex('Saved', { severity: 'success', message: 'Your changes are saved.' }), ex('Trial ending', { severity: 'warning', variant: 'outlined', message: 'Your trial ends in three days.', dismissible: true }), ex('Connection error', { severity: 'error', message: 'Unable to connect. Try again.' })),
  entry('MagicAvatar', 'Molecule', 'Identity, fallback, and presence indicators.', ex('Online teammate', { name: 'Maya Chen', status: 'online', size: 'lg' }), ex('Busy teammate', { name: 'Liam Patel', status: 'busy', shape: 'rounded' })),
  entry('MagicAvatarGroup', 'Molecule', 'Overlapping collections with overflow counts.', ex('Project team', { items: [{ id: 'maya', name: 'Maya Chen' }, { id: 'liam', name: 'Liam Patel' }, { id: 'sofia', name: 'Sofia Reyes' }], max: 2 })),
  entry('MagicBreadcrumbs', 'Molecule', 'Collapsible location trails.', ex('Project path', { items: [{ id: 'workspace', label: 'Workspace' }, { id: 'projects', label: 'Projects' }, { id: 'atlas', label: 'Atlas', current: true }] })),
  entry('MagicCard', 'Molecule', 'Content surfaces with media, chips, and actions.', ex('Outlined project', { title: 'Atlas workspace', subtitle: 'Product design', content: 'A shared home for research, decisions, and delivery.', actions: [{ id: 'open', label: 'Open workspace' }] }), ex('Raised plan', { title: 'Team plan', appearance: 'raised', content: 'Bring everyone together with shared projects.', chips: [{ id: 'recommended', label: 'Recommended' }] })),
  entry('MagicDatePicker', 'Molecule', 'Single dates, ranges, and read-only values.', ex('Due date', { label: 'Due date', clearable: true }), ex('Travel dates', { mode: 'range', ariaLabel: 'Travel dates' })),
  entry('MagicDialog', 'Molecule', 'Responsive modal confirmation with keyboard dismissal.', ex('Archive confirmation', { open: true, inline: true, title: 'Archive project?', content: 'The project remains available in your archive.', actions: [{ id: 'archive', label: 'Archive' }] })),
  entry('MagicFormField', 'Molecule', 'Labels, hints, and validation around a control.', ex('Workspace slug', { label: 'Workspace slug', hint: 'Use lowercase letters and hyphens.' }), ex('Unavailable slug', { label: 'Workspace slug', required: true, errorText: 'This slug is already taken.' })),
  entry('MagicListItem', 'Molecule', 'Structured interactive rows with icons and badges.', ex('Inbox', { primaryText: 'Project updates', secondaryText: 'Three new messages', leadingIcon: 'inbox', trailingBadge: 3, interactive: true }), ex('Disabled row', { primaryText: 'Archived workspace', disabled: true })),
  entry('MagicMenu', 'Molecule', 'Button-triggered action menus.', ex('Project actions', { triggerLabel: 'Project actions', items: [{ id: 'rename', label: 'Rename', icon: 'edit' }, { id: 'duplicate', label: 'Duplicate', icon: 'content_copy' }, { id: 'delete', label: 'Delete', disabled: true }] })),
  entry('MagicPagination', 'Molecule', 'Page navigation and record counts.', ex('Project pages', { totalItems: 85, showFirstLast: true, showTotalCount: true }), ex('Outlined', { totalItems: 35, variant: 'outlined', shape: 'circular' })),
  entry('MagicRating', 'Molecule', 'Editable and read-only review scores.', ex('Leave a rating', { label: 'Your rating', showValue: true }), ex('Review summary', { defaultValue: 4.5, precision: 0.5, readOnly: true, showValue: true, reviewCount: 128 })),
  entry('MagicSearchBar', 'Molecule', 'Search entry with explicit submission and loading.', ex('Project search', { label: 'Find projects', placeholder: 'Search by name or owner' }), ex('Searching', { label: 'Searching projects', loading: true })),
  entry('MagicSelect', 'Molecule', 'Single, multiple, grouped, and invalid selections.', ex('Billing cycle', { label: 'Billing cycle', options }), ex('Subscriptions', { label: 'Report schedules', options, multiple: true }), ex('Required choice', { label: 'Billing cycle', options, errorText: 'Choose a billing cycle.' })),
  entry('MagicStepper', 'Molecule', 'Linear and non-linear multi-step workflows.', ex('Horizontal', { steps }), ex('Vertical', { steps, orientation: 'vertical' })),
  entry('MagicTabs', 'Molecule', 'Horizontal and vertical tab panels.', ex('Project information', { items: panels }), ex('Vertical', { items: panels, orientation: 'vertical' })),
  entry('MagicToast', 'Molecule', 'Transient semantic notifications with actions.', ex('Success', { open: true, inline: true, message: 'Project saved successfully.', severity: 'success', duration: null }), ex('Offline warning', { open: true, inline: true, message: 'You are offline. Changes will sync later.', severity: 'warning', duration: null })),
  entry('MagicAuthForm', 'Organism', 'Sign-in, registration, recovery, validation, and OAuth.', ex('Interactive sign-in', { title: 'Welcome to Atlas', subtitle: 'Demo only; no credentials are sent.', logo: 'auto_awesome' }), ex('Loading', { title: 'Signing in', loading: true, availableModes: ['sign-in'] })),
  entry('MagicDataTable', 'Organism', 'Searchable, sortable, selectable, paginated project data.', ex('Project directory', { columns, rows, searchable: true, selectable: true, paginated: true, pageSize: 2 }), ex('Empty state', { columns, rows: [], emptyMessage: 'No projects match this filter.' })),
  entry('MagicNavbar', 'Organism', 'Brand, navigation, search, notifications, and account actions.', ex('Workspace navigation', { brandTitle: 'Atlas', brandLogo: 'auto_awesome', items: [{ id: 'projects', label: 'Projects', active: true }, { id: 'team', label: 'Team' }], searchable: true, notificationCount: 3, userName: 'Maya Chen' })),
  entry('MagicNotificationFeed', 'Organism', 'Filterable activity with read, critical, and dismissal controls.', ex('Workspace activity', { title: 'Workspace activity', items: notifications, showClearAll: true }), ex('Empty', { title: 'Archived activity', items: [], emptyMessage: 'You are all caught up.' })),
  entry('MagicShowcaseCatalog', 'Organism', 'Searchable metric-rich component and project catalogs.', ex('Library health', { title: 'Library health', searchable: true, columns: 1, items: [{ id: 'react', title: 'React Native Paper', category: 'Components', description: 'Thirty-six live, themed visual components.', tags: ['Material 3', 'React Native'], status: 'passing', metrics: [{ label: 'Keyboard coverage', value: 96, threshold: 90 }] }] })),
  entry('MagicSidebar', 'Organism', 'Persistent, mini-rail, and modal workspace navigation.', ex('Workspace navigation', { headerTitle: 'Atlas', headerSubtitle: 'Design workspace', showCollapseToggle: true, items: [{ id: 'overview', label: 'Overview', icon: 'dashboard', active: true }, { id: 'projects', label: 'Projects', icon: 'folder', badgeCount: 4 }, { id: 'settings', label: 'Settings', icon: 'settings', disabled: true }] })),
];
