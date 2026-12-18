import type { Component } from 'vue';
import * as library from '../src';

export interface Example {
  title: string;
  props: Record<string, unknown>;
  text?: string;
}

export interface GalleryEntry {
  name: string;
  group: 'Atoms' | 'Molecules' | 'Organisms';
  description: string;
  component: Component;
  examples: Example[];
}

const choices = [
  { label: 'Weekly', value: 'weekly' },
  { label: 'Monthly', value: 'monthly' },
  { label: 'Enterprise', value: 'enterprise', disabled: true },
];

const panels = [
  {
    id: 'delivery',
    title: 'Delivery details',
    label: 'Delivery',
    content: 'Standard delivery arrives in 3–5 business days.',
  },
  {
    id: 'returns',
    title: 'Returns policy',
    label: 'Returns',
    content: 'Return unused items within 30 days.',
  },
];

const steps = [
  { id: 'account', label: 'Account', completed: true },
  { id: 'details', label: 'Details', description: 'Tell us about your team' },
  { id: 'review', label: 'Review', optional: true },
];

const notifications = [
  {
    id: 'release',
    title: 'Release is ready',
    message: 'Your preview deployment passed all checks.',
    timestamp: '2 minutes ago',
    severity: 'success',
    read: false,
    category: 'Releases',
    icon: 'rocket-launch',
  },
  {
    id: 'invite',
    title: 'New teammate',
    message: 'Avery accepted your workspace invitation.',
    timestamp: '1 hour ago',
    severity: 'info',
    read: true,
    category: 'Team',
    avatarText: 'AV',
  },
];

const columns = [
  { id: 'name', header: 'Project', accessorKey: 'name', sortable: true },
  { id: 'owner', header: 'Owner', accessorKey: 'owner', sortable: true },
  { id: 'status', header: 'Status', accessorKey: 'status', sortable: true },
];

const rows = [
  { id: 'atlas', name: 'Atlas workspace', owner: 'Avery', status: 'Ready' },
  { id: 'orbit', name: 'Orbit analytics', owner: 'Jordan', status: 'In review' },
  { id: 'bloom', name: 'Bloom storefront', owner: 'Sam', status: 'Ready' },
];

function example(
  title: string,
  props: Record<string, unknown>,
  text?: string,
): Example {
  return { title, props, text };
}

function entry(
  name: string,
  group: GalleryEntry['group'],
  description: string,
  examples: Example[],
): GalleryEntry {
  const component = library[name as keyof typeof library] as Component;
  if (!component) throw new Error(`Missing exported component: ${name}`);
  return { name, group, description, component, examples };
}

export const catalog: GalleryEntry[] = [
  entry('MagicBadge', 'Atoms', 'Counters and presence indicators.', [
    example('Unread messages', { content: 8, label: 'Inbox', color: 'error' }),
    example('Status dot', { label: 'Available', color: 'success' }),
    example('Hidden counter', { content: 0, label: 'Archive', hidden: true }),
  ]),
  entry('MagicButton', 'Atoms', 'Actions with semantic hierarchy.', [
    ...['filled', 'tonal', 'outlined', 'elevated', 'text'].map((variant) =>
      example(variant, { label: 'Create project', variant, leadingIcon: 'plus' }),
    ),
    example('Loading', { label: 'Saving', loading: true }),
    example('Disabled', { label: 'Publish', disabled: true }),
    example('Icon action', {
      label: 'Add project', kind: 'icon', leadingIcon: 'plus',
    }),
  ]),
  entry('MagicButtonToggle', 'Atoms', 'Single and multiple segmented choices.', [
    example('Billing cycle', { options: choices, ariaLabel: 'Billing cycle' }),
    example('Multiple selection', {
      options: choices, selectionMode: 'multiple', ariaLabel: 'Report schedules',
    }),
  ]),
  entry('MagicCheckBox', 'Atoms', 'Independent and mixed-state selections.', [
    example('Email updates', { label: 'Send me product updates' }),
    example('Mixed selection', { label: 'Select all projects', indeterminate: true }),
    example('Disabled', { label: 'Required security alerts', checked: true, disabled: true }),
  ]),
  entry('MagicChip', 'Atoms', 'Labels, removable tags, and selectable filters.', [
    example('Status', { label: 'Ready for review', color: 'success' }),
    example('Filters', {
      variant: 'selectable', multiple: true,
      chips: [{ label: 'Design' }, { label: 'Engineering' }, { label: 'Research' }],
    }),
    example('Tag input', {
      variant: 'input', chips: [{ label: 'Vue', removable: true }],
    }),
  ]),
  entry('MagicProgressIndicator', 'Atoms', 'Determinate and unknown progress.', [
    example('Upload progress', { value: 64, ariaLabel: 'Upload progress' }),
    example('Buffered video', { value: 35, bufferValue: 72, mode: 'buffer' }),
    example('Loading', { type: 'spinner', mode: 'indeterminate' }),
  ]),
  entry('MagicRadioButton', 'Atoms', 'Mutually exclusive options.', [
    example('Delivery schedule', { options: choices, ariaLabel: 'Delivery schedule' }),
    example('Horizontal', {
      options: choices, vertical: false, ariaLabel: 'Report frequency',
    }),
  ]),
  entry('MagicSlideToggle', 'Atoms', 'Immediate preference changes.', [
    example('Preference', { label: 'Enable desktop notifications' }),
    example('Unavailable', { label: 'Managed by your organization', disabled: true }),
  ]),
  entry('MagicSlider', 'Atoms', 'Single values and bounded ranges.', [
    example('Volume', { ariaLabel: 'Volume', discrete: true }),
    example('Price range', {
      ariaLabel: 'Price range', range: true, min: 0, max: 500, discrete: true,
    }),
    example('Disabled', { ariaLabel: 'Locked limit', disabled: true }),
  ]),
  entry('MagicTextInput', 'Atoms', 'Text entry and validation feedback.', [
    example('Outlined', {
      label: 'Project name', placeholder: 'Atlas workspace', clearable: true,
    }),
    example('Filled', {
      label: 'Team name', variant: 'filled', helperText: 'Visible to your teammates',
    }),
    example('Error', { label: 'Email', type: 'email', errorText: 'Enter a work email address.' }),
    example('Disabled', { label: 'Organization ID', disabled: true }),
  ]),
  entry('MagicToolTip', 'Atoms', 'Context on hover, focus, or touch.', [
    example('Above', { label: 'Storage policy', message: 'Files are retained for 30 days.' }),
    example('Below', {
      label: 'Click for help', message: 'Contact your workspace administrator.',
      position: 'below', touchGestures: 'on',
    }),
  ]),
  entry('MagicAccordion', 'Molecules', 'Progressively disclosed content.', [
    example('Single expansion', { items: panels }),
    example('Multiple expansion', { items: panels, multiple: true, appearance: 'raised' }),
  ]),
  entry('MagicAlert', 'Molecules', 'Inline feedback and recovery guidance.', [
    example('Success', { severity: 'success', message: 'Your changes are saved.' }),
    example('Warning', {
      severity: 'warning', variant: 'outlined',
      message: 'Your trial ends in three days.', dismissible: true,
    }),
    example('Error', {
      severity: 'error', variant: 'filled', message: 'Unable to connect. Try again.',
    }),
  ]),
  entry('MagicAvatar', 'Molecules', 'Identity with initials, icons, and presence.', [
    example('Online teammate', { name: 'Avery Morgan', status: 'online', size: 'lg' }),
    example('Team', { icon: 'account-group', shape: 'rounded', color: 'tertiary' }),
    example('Busy', { name: 'Jordan Lee', status: 'busy', shape: 'square' }),
  ]),
  entry('MagicBreadcrumbs', 'Molecules', 'Location within a hierarchy.', [
    example('Project path', {
      items: [
        { label: 'Workspace' }, { label: 'Projects' },
        { label: 'Atlas', current: true },
      ],
    }),
    example('Collapsed path', {
      maxItems: 3,
      items: [
        { label: 'Workspace' }, { label: 'Teams' }, { label: 'Design' },
        { label: 'Projects' }, { label: 'Atlas', current: true },
      ],
    }),
  ]),
  entry('MagicCard', 'Molecules', 'Grouped product content and actions.', [
    example('Outlined', {
      title: 'Atlas workspace', subtitle: 'Product design',
      content: 'A shared home for research, decisions, and delivery.',
      actions: [{ label: 'Open workspace' }],
    }),
    example('Raised', {
      title: 'Team plan', appearance: 'raised',
      content: 'Bring everyone together with shared projects.',
      chips: [{ label: 'Recommended' }],
    }),
  ]),
  entry('MagicDatePicker', 'Molecules', 'Native date and range entry.', [
    example('Due date', { label: 'Due date', clearable: true }),
    example('Travel dates', { mode: 'range', ariaLabel: 'Travel dates' }),
    example('Read-only', {
      label: 'Created on', defaultValue: '2026-01-15', readOnly: true,
    }),
  ]),
  entry('MagicDialog', 'Molecules', 'Focused confirmation with keyboard dismissal.', [
    example('Confirmation', {
      title: 'Archive project?',
      content: 'The project will remain available in your archive.',
      actions: [{ label: 'Archive', id: 'archive' }],
    }),
    example('Scrollable', {
      title: 'Workspace policy', scrollable: true, size: 'sm',
      content: 'Only invited teammates can access this workspace.',
    }),
  ]),
  entry('MagicFormField', 'Molecules', 'Labels, hints, and validation composition.', [
    example('Hint', { label: 'Workspace slug', hint: 'Use lowercase letters and hyphens.' }),
    example('Error', { label: 'Workspace slug', required: true, errorText: 'This slug is taken.' }),
  ]),
  entry('MagicListItem', 'Molecules', 'Dense, selected, and disabled list rows.', [
    example('Inbox', {
      primaryText: 'Project updates', secondaryText: '3 new messages',
      leadingIcon: 'inbox', trailingBadge: 3, interactive: true,
    }),
    example('Selected', {
      primaryText: 'Design team', leadingAvatarText: 'DT', selected: true,
    }),
    example('Disabled', { primaryText: 'Archived workspace', disabled: true }),
  ]),
  entry('MagicMenu', 'Molecules', 'Contextual action menus.', [
    example('Project actions', {
      triggerLabel: 'Project actions',
      items: [
        { id: 'edit', label: 'Rename', icon: 'pencil' },
        { id: 'duplicate', label: 'Duplicate', icon: 'content-copy' },
        { id: 'delete', label: 'Delete', disabled: true },
      ],
    }),
    example('Disabled trigger', {
      triggerLabel: 'Restricted actions', items: [], disabled: true,
    }),
  ]),
  entry('MagicPagination', 'Molecules', 'Page navigation and record counts.', [
    example('Project pages', { totalItems: 85, showFirstLast: true, showTotalCount: true }),
    example('Outlined', { totalItems: 35, variant: 'outlined', shape: 'circular' }),
  ]),
  entry('MagicRating', 'Molecules', 'Editable and read-only review scores.', [
    example('Leave a rating', { label: 'Your rating', showValue: true, emptyIcon: 'star-outline' }),
    example('Review summary', {
      defaultValue: 4.5, precision: 0.5, readOnly: true,
      showValue: true, reviewCount: 128, emptyIcon: 'star-outline',
    }),
  ]),
  entry('MagicSearchBar', 'Molecules', 'Search entry with explicit submission.', [
    example('Project search', { label: 'Find projects', placeholder: 'Search by name or owner' }),
    example('Loading', { label: 'Searching projects', loading: true }),
  ]),
  entry('MagicSelect', 'Molecules', 'Single and multiple option selection.', [
    example('Billing', { label: 'Billing cycle', options: choices }),
    example('Subscriptions', {
      label: 'Report schedules', options: choices,
      multiple: true, customTriggerSummary: true,
    }),
    example('Invalid', {
      label: 'Billing cycle', options: choices, errorText: 'Choose a billing cycle.',
    }),
  ]),
  entry('MagicStepper', 'Molecules', 'Multi-step workflow progress.', [
    example('Horizontal', { steps }),
    example('Vertical', { steps, orientation: 'vertical' }),
  ]),
  entry('MagicTabs', 'Molecules', 'Related views with live content switching.', [
    example('Project information', { items: panels }),
    example('Vertical', { items: panels, orientation: 'vertical' }),
  ]),
  entry('MagicToast', 'Molecules', 'Transient feedback with explicit triggers.', [
    example('Success', { message: 'Project saved successfully.', severity: 'success' }),
    example('Persistent warning', {
      message: 'You are offline. Changes will sync later.',
      severity: 'warning', duration: 0, position: 'bottom-center',
    }),
  ]),
  entry('MagicAuthForm', 'Organisms', 'Local sign-in, registration, and recovery demos.', [
    example('Interactive form', {
      title: 'Welcome to Atlas', subtitle: 'Demo only. No credentials are sent.',
      logo: 'layers-outline',
    }),
    example('Loading', {
      title: 'Signing in', loading: true, disabled: true,
      availableModes: ['sign-in'],
    }),
  ]),
  entry('MagicDataTable', 'Organisms', 'Searchable, sortable project records.', [
    example('Project directory', {
      columns, rows, searchable: true, selectable: true, paginated: true, pageSize: 2,
    }),
    example('Empty state', { columns, rows: [], emptyMessage: 'No projects yet.' }),
    example('Loading', { columns, rows: [], loading: true }),
  ]),
  entry('MagicNavbar', 'Organisms', 'Brand and top-level navigation.', [
    example('Workspace navigation', {
      brandTitle: 'Atlas',
      items: [
        { id: 'projects', label: 'Projects', active: true },
        { id: 'team', label: 'Team' },
      ],
    }),
    example('Minimal', { brandTitle: 'Atlas', elevated: false }),
  ]),
  entry('MagicNotificationFeed', 'Organisms', 'Read states, filters, and notification actions.', [
    example('Activity feed', { items: notifications, showClearAll: true }),
    example('Empty', { items: [], emptyMessage: 'You are all caught up.' }),
    example('Loading', { items: [], loading: true }),
  ]),
  entry('MagicShowcaseCatalog', 'Organisms', 'Searchable collections of project cards.', [
    example('Project collection', {
      searchable: true, columns: 1,
      items: [
        {
          id: 'atlas', title: 'Atlas workspace', category: 'Product',
          description: 'Research and delivery, connected.', tags: ['Vue', 'Material 3'],
        },
        {
          id: 'orbit', title: 'Orbit analytics', category: 'Analytics',
          description: 'A clearer view of product performance.', tags: ['Dashboard'],
        },
      ],
    }),
    example('Empty collection', { items: [] }),
  ]),
  entry('MagicSidebar', 'Organisms', 'Collapsible workspace navigation.', [
    example('Workspace', {
      headerTitle: 'Atlas', headerSubtitle: 'Design workspace',
      showCollapseToggle: true,
      items: [
        { id: 'overview', label: 'Overview', icon: 'view-dashboard' },
        { id: 'projects', label: 'Projects', icon: 'folder-outline' },
        { id: 'settings', label: 'Settings', icon: 'cog-outline', disabled: true },
      ],
    }),
    example('Compact', {
      headerTitle: 'Atlas', defaultCollapsed: true, showCollapseToggle: true,
      items: [{ id: 'home', label: 'Home', icon: 'home-outline' }],
    }),
  ]),
];

export function snippet(name: string, sample: Example): string {
  const attributes = Object.entries(sample.props).map(([key, value]) => {
    const attribute = key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
    if (value === true) return `  ${attribute}`;
    if (typeof value === 'string') {
      return `  ${attribute}=${JSON.stringify(value)}`;
    }
    const expression = JSON.stringify(value).replace(/'/g, '&#39;');
    return `  :${attribute}='${expression}'`;
  });

  if (name === 'MagicDialog' || name === 'MagicToast') {
    attributes.unshift('  v-model="open"');
  }
  if (name === 'MagicFormField') {
    return `<${name}\n${attributes.join('\n')}\n>\n  <MagicTextInput label="Workspace slug" aria-label="Workspace slug" />\n</${name}>`;
  }
  return `<${name}\n${attributes.join('\n')}\n/>`;
}
