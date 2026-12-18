import {
  ACCORDION_APPEARANCES,
  ASSESSMENT_MODES,
  CURATION_WORKSPACE_TABS,
  type AssessmentTemplateProps,
  type CurationWorkspaceTemplateProps,
  type MagicAssessmentTemplateProps,
  type MagicCurationWorkspaceTemplateProps,
  AUTH_TEMPLATE_ROLES,
  QUIZ_RESULT_FILTERS,
  QUIZ_RESULT_KINDS,
  type AuthTemplateProps,
  type MagicAuthTemplateProps,
  type MagicQuizResultItem,
  type MagicQuizResultSummaryProps,
  type MagicStudyReaderTemplateProps,
  type MagicTopicLibraryTemplateProps,
  type QuizResultSummaryOrganismProps,
  type StudyReaderTemplateProps,
  type TopicLibraryTemplateProps,
  ALERT_SEVERITIES,
  ALERT_VARIANTS,
  ATOMIC_TIERS,
  INGESTION_SOURCES,
  INGESTION_STAGES,
  KEYWORD_DECISIONS,
  AUTH_FORM_MODES,
  AUTH_OAUTH_PROVIDERS,
  AVATAR_GROUP_SPACINGS,
  AVATAR_SHAPES,
  AVATAR_STATUSES,
  DATA_TABLE_COLUMN_ALIGNS,
  DATA_TABLE_SORT_DIRECTIONS,
  DATE_PICKER_MODES,
  DIALOG_SIZES,
  LIST_ITEM_APPEARANCES,
  NAVBAR_THEME_MODES,
  NOTIFICATION_FILTERS,
  NOTIFICATION_SEVERITIES,
  PAGINATION_SHAPES,
  PAGINATION_VARIANTS,
  QUESTION_CURATION_FILTERS,
  RATING_PRECISIONS,
  SHOWCASE_COLUMNS,
  SHOWCASE_STATUSES,
  SIDEBAR_POSITIONS,
  SIDEBAR_VARIANTS,
  STEP_STATUSES,
  SUBJECTIVE_GRADE_BANDS,
  STEPPER_ORIENTATIONS,
  TABS_ORIENTATIONS,
  TABS_VARIANTS,
  TOAST_POSITIONS,
  TOPIC_CARD_STATUSES,
  TOPIC_CATALOG_COLUMNS,
  TOPIC_CATALOG_FILTERS,
  TOPIC_CATALOG_ROLES,
  type AccordionItem,
  type AccordionMoleculeProps,
  type AlertMoleculeProps,
  type AuthFormOrganismProps,
  type ChapterReaderOrganismProps,
  type AvatarGroupItem,
  type AvatarGroupMoleculeProps,
  type AvatarMoleculeProps,
  type BadgeAtomProps,
  type BreadcrumbItem,
  type BreadcrumbsMoleculeProps,
  type ButtonAtomProps,
  type ButtonToggleAtomProps,
  type CardMoleculeProps,
  type CheckBoxAtomProps,
  type ChipAtomProps,
  type DataTableOrganismProps,
  type DatePickerMoleculeProps,
  type DateRangeValue,
  type DialogActionItem,
  type DialogMoleculeProps,
  type FormFieldMoleculeProps,
  type ListItemMoleculeProps,
  type MagicAccordionProps,
  type MagicAlertProps,
  type MagicAuthFormErrors,
  type MagicAuthFormMode,
  type MagicAuthFormProps,
  type MagicChapterReaderProps,
  type KeywordCurationDeckOrganismProps,
  type MagicCurationKeyword,
  type MagicCurationQuestion,
  type MagicIngestionValues,
  type MagicKeywordCurationDeckProps,
  type MagicQuestionCurationPanelProps,
  type MagicTopicIngestionPanelProps,
  type QuestionCurationPanelOrganismProps,
  type TopicIngestionPanelOrganismProps,
  type MagicMcqAnswers,
  type MagicMcqFeedback,
  type MagicMcqQuestion,
  type MagicMcqQuizRunnerProps,
  type MagicSubjectiveGrade,
  type MagicSubjectiveQuizRunnerProps,
  type McqQuizRunnerOrganismProps,
  type SubjectiveQuizRunnerOrganismProps,
  type MagicReaderParagraph,
  type MagicTopicCardAction,
  type MagicTopicCardItem,
  type MagicTopicCatalogFilter,
  type MagicTopicCatalogGridProps,
  type TopicCatalogGridOrganismProps,
  type MagicAuthFormValues,
  type MagicAuthOAuthProvider,
  type MagicAuthOAuthProviderId,
  type MagicAvatarGroupProps,
  type MagicAvatarProps,
  type MagicBreadcrumbItem,
  type MagicBreadcrumbsProps,
  type MagicDataTableAlign,
  type MagicDataTableColumn,
  type MagicDataTableProps,
  type MagicDatePickerProps,
  type MagicDialogProps,
  type MagicListItemProps,
  type MagicNavbarProps,
  type MagicNavItem,
  type MagicNotificationAction,
  type MagicNotificationActionVariant,
  type MagicNotificationFeedProps,
  type MagicNotificationFilter,
  type MagicNotificationItem,
  type MagicNotificationSeverity,
  type MagicPaginationProps,
  type MagicRatingProps,
  type MagicShowcaseCatalogProps,
  type MagicShowcaseColumns,
  type MagicShowcaseItem,
  type MagicShowcaseMetric,
  type MagicShowcaseStatus,
  type MagicSidebarGroup,
  type MagicSidebarItem,
  type MagicSidebarPosition,
  type MagicSidebarProps,
  type MagicSidebarVariant,
  type MagicSortDirection,
  type MagicStepItem,
  type MagicStepperProps,
  type MagicTabsProps,
  type MagicThemeMode,
  type MagicToastProps,
  type MenuMoleculeProps,
  type NavbarOrganismProps,
  type NotificationFeedOrganismProps,
  type PaginationMoleculeProps,
  type ProgressIndicatorAtomProps,
  type RadioButtonAtomProps,
  type RatingMoleculeProps,
  type SearchBarMoleculeProps,
  type SelectMoleculeProps,
  type ShowcaseCatalogOrganismProps,
  type SidebarOrganismProps,
  type SlideToggleAtomProps,
  type SliderAtomProps,
  type StepItem,
  type StepperMoleculeProps,
  type TabItem,
  type TabsMoleculeProps,
  type TextInputAtomProps,
  type TextInputControlProps,
  type ToastMoleculeProps,
  type ToolTipAtomProps,
} from '../index.js';

describe('atomic-design-interfaces', () => {
  it('exposes the four UI library Atomic Design tiers in order', () => {
    expect(ATOMIC_TIERS).toEqual(['atom', 'molecule', 'organism', 'template']);
  });

  it('exposes Wave 2 molecule runtime enum constant arrays in order', () => {
    expect(DIALOG_SIZES).toEqual(['sm', 'md', 'lg', 'fullscreen']);
    expect(ALERT_SEVERITIES).toEqual(['info', 'success', 'warning', 'error']);
    expect(ALERT_VARIANTS).toEqual(['standard', 'filled', 'outlined']);
    expect(TOAST_POSITIONS).toEqual([
      'top-left',
      'top-center',
      'top-right',
      'bottom-left',
      'bottom-center',
      'bottom-right',
    ]);
    expect(TABS_ORIENTATIONS).toEqual(['horizontal', 'vertical']);
    expect(TABS_VARIANTS).toEqual(['primary', 'secondary']);
    expect(ACCORDION_APPEARANCES).toEqual(['outlined', 'raised']);
    expect(AVATAR_STATUSES).toEqual(['online', 'busy', 'offline']);
    expect(AVATAR_SHAPES).toEqual(['circle', 'rounded', 'square']);
    expect(AVATAR_GROUP_SPACINGS).toEqual(['tight', 'normal']);
    expect(LIST_ITEM_APPEARANCES).toEqual(['standard', 'outlined', 'filled']);
    expect(STEPPER_ORIENTATIONS).toEqual(['horizontal', 'vertical']);
    expect(STEP_STATUSES).toEqual(['pending', 'active', 'completed', 'error']);
    expect(PAGINATION_VARIANTS).toEqual(['text', 'outlined', 'filled']);
    expect(PAGINATION_SHAPES).toEqual(['rounded', 'circular']);
    expect(DATE_PICKER_MODES).toEqual(['single', 'range']);
    expect(RATING_PRECISIONS).toEqual([0.5, 1]);
  });

  it('supports compliant atom prop contracts', () => {
    const button: ButtonAtomProps = {
      label: 'Search',
      variant: 'filled',
      color: 'primary',
      size: 'md',
      disabled: false,
      loading: false,
    };
    const input: TextInputAtomProps = {
      label: 'Query',
      placeholder: 'Search items...',
      variant: 'outlined',
      size: 'md',
    };
    const control: TextInputControlProps = {
      type: 'email',
      placeholder: 'name@example.com',
      size: 'md',
    };
    const badge: BadgeAtomProps = { content: 4, color: 'primary', overlap: true };
    const toggle: ButtonToggleAtomProps = {
      options: [{ value: 'a', label: 'A' }],
      selectionMode: 'single',
    };
    const check: CheckBoxAtomProps = { label: 'Accept', checked: false };
    const chip: ChipAtomProps = { chips: [{ label: 'Tag' }], variant: 'basic' };
    const progress: ProgressIndicatorAtomProps = {
      type: 'spinner',
      mode: 'indeterminate',
    };
    const radio: RadioButtonAtomProps = {
      options: [{ value: 'one', label: 'One' }],
      value: 'one',
    };
    const slide: SlideToggleAtomProps = { label: 'Dark mode', checked: true };
    const slider: SliderAtomProps = { min: 0, max: 100, value: 50 };
    const tooltip: ToolTipAtomProps = {
      message: 'More info',
      position: 'below',
    };

    expect(button.label).toBe('Search');
    expect(input.variant).toBe('outlined');
    expect(control.type).toBe('email');
    expect(badge.content).toBe(4);
    expect(toggle.options).toHaveLength(1);
    expect(check.checked).toBe(false);
    expect(chip.chips).toHaveLength(1);
    expect(progress.type).toBe('spinner');
    expect(radio.value).toBe('one');
    expect(slide.checked).toBe(true);
    expect(slider.value).toBe(50);
    expect(tooltip.message).toBe('More info');
  });

  it('supports compliant Wave 1 molecule prop contracts', () => {
    const formField: FormFieldMoleculeProps = {
      label: 'Email',
      appearance: 'outlined',
    };
    const searchBar: SearchBarMoleculeProps = {
      label: 'Search',
      submitLabel: 'Go',
      size: 'md',
    };
    const select: SelectMoleculeProps<number> = {
      label: 'Fruit',
      options: [{ value: 1, label: 'Apple' }],
      multiple: false,
    };
    const menu: MenuMoleculeProps = {
      items: [{ label: 'Settings', icon: 'settings' }],
      triggerLabel: 'Menu',
    };
    const card: CardMoleculeProps = {
      title: 'Summary',
      appearance: 'raised',
      variant: 'with-actions',
      actions: [{ label: 'Open' }],
    };

    expect(formField.appearance).toBe('outlined');
    expect(searchBar.submitLabel).toBe('Go');
    expect(select.options).toHaveLength(1);
    expect(menu.items).toHaveLength(1);
    expect(card.actions).toHaveLength(1);
  });

  it('supports compliant Wave 2 molecule prop contracts, item descriptors, and Magic*Props aliases', () => {
    const dialogAction: DialogActionItem = {
      id: 'confirm',
      label: 'Confirm',
      variant: 'filled',
      color: 'primary',
      icon: 'check_circle',
      disabled: false,
    };
    const dialog: DialogMoleculeProps = {
      id: 'delete-dialog',
      testId: 'delete-dialog',
      ariaLabel: 'Confirm deletion',
      open: true,
      title: 'Delete project',
      subtitle: 'This action cannot be undone.',
      content: 'All associated records will be removed.',
      size: 'md',
      dismissible: true,
      closeOnBackdropClick: true,
      closeOnEscape: true,
      showCloseButton: true,
      scrollable: false,
      actions: [dialogAction],
      alignActions: 'end',
    };
    const magicDialog: MagicDialogProps = dialog;

    const alert: AlertMoleculeProps = {
      id: 'sync-alert',
      severity: 'info',
      variant: 'standard',
      title: 'Heads up',
      message: 'Workspace indexing is in progress.',
      icon: 'info',
      hideIcon: false,
      dismissible: true,
      actionLabel: 'Retry',
      size: 'md',
    };
    const magicAlert: MagicAlertProps = alert;

    const toast: ToastMoleculeProps = {
      id: 'save-toast',
      open: true,
      severity: 'success',
      title: 'Saved',
      message: 'Changes persisted.',
      duration: 4000,
      position: 'bottom-right',
      dismissible: true,
      actionLabel: 'Undo',
    };
    const magicToast: MagicToastProps = toast;

    const tabItem: TabItem = {
      id: 'overview',
      label: 'Overview',
      icon: 'home',
      badgeContent: 3,
      disabled: false,
      content: 'Overview content',
    };
    const tabs: TabsMoleculeProps = {
      items: [tabItem],
      activeTabId: 'overview',
      defaultActiveTabId: 'overview',
      orientation: 'horizontal',
      variant: 'primary',
      scrollable: true,
      lazy: true,
      color: 'primary',
      size: 'md',
    };
    const magicTabs: MagicTabsProps = tabs;

    const accordionItem: AccordionItem = {
      id: 'faq-1',
      title: 'How does Nx caching work?',
      summary: 'Inputs and outputs hashing',
      content: 'Nx hashes inputs and restores cached outputs.',
      icon: 'info',
      disabled: false,
      expanded: true,
    };
    const accordion: AccordionMoleculeProps = {
      items: [accordionItem],
      multiple: true,
      expandedIds: ['faq-1'],
      defaultExpandedIds: ['faq-1'],
      appearance: 'outlined',
      size: 'md',
    };
    const magicAccordion: MagicAccordionProps = accordion;

    const avatar: AvatarMoleculeProps = {
      src: 'https://example.com/avatar.png',
      alt: 'Ada Lovelace',
      name: 'Ada Lovelace',
      initials: 'AL',
      icon: 'person',
      size: 'lg',
      color: 'tertiary',
      shape: 'circle',
      status: 'online',
      statusLabel: 'Online',
    };
    const magicAvatar: MagicAvatarProps = avatar;

    const avatarGroupItem: AvatarGroupItem = {
      id: 'member-1',
      name: 'Grace Hopper',
      initials: 'GH',
      color: 'secondary',
      shape: 'circle',
      status: 'busy',
    };
    const avatarGroup: AvatarGroupMoleculeProps = {
      items: [avatarGroupItem],
      max: 4,
      size: 'md',
      spacing: 'tight',
    };
    const magicAvatarGroup: MagicAvatarGroupProps = avatarGroup;

    expect(magicDialog.actions).toHaveLength(1);
    expect(magicDialog.size).toBe('md');
    expect(magicAlert.severity).toBe('info');
    expect(magicToast.position).toBe('bottom-right');
    expect(magicTabs.items[0]?.badgeContent).toBe(3);
    expect(magicAccordion.items[0]?.expanded).toBe(true);
    expect(magicAvatar.status).toBe('online');
    expect(magicAvatarGroup.spacing).toBe('tight');
  });

  it('supports compliant Wave 2 Batch 2 molecule contracts, aliases, and FormField inheritance', () => {
    const listItem: ListItemMoleculeProps = {
      id: 'item-1',
      testId: 'list-item-1',
      ariaLabel: 'Inbox row',
      primaryText: 'Inbox',
      secondaryText: '12 unread messages',
      overlineText: 'MAILBOX',
      leadingIcon: 'inbox',
      leadingAvatarText: 'IN',
      leadingAvatarSrc: 'https://example.com/inbox.png',
      trailingIcon: 'chevron_right',
      trailingText: '2m ago',
      trailingBadge: 12,
      interactive: true,
      selectable: true,
      selected: false,
      disabled: false,
      divider: true,
      dense: false,
      color: 'primary',
      size: 'md',
      appearance: 'outlined',
    };
    const magicListItem: MagicListItemProps = listItem;

    const stepItem: StepItem = {
      id: 'step-account',
      label: 'Account Details',
      description: 'Enter your workspace credentials',
      optional: false,
      optionalLabel: 'Optional',
      completed: true,
      error: false,
      errorMessage: undefined,
      disabled: false,
      icon: 'person',
      status: 'completed',
    };
    const magicStepItem: MagicStepItem = stepItem;
    const stepper: StepperMoleculeProps = {
      id: 'onboarding-stepper',
      steps: [magicStepItem],
      activeStep: 0,
      defaultActiveStep: 0,
      orientation: 'horizontal',
      linear: true,
      alternativeLabel: false,
      color: 'primary',
      size: 'md',
      disabled: false,
    };
    const magicStepper: MagicStepperProps = stepper;

    const pagination: PaginationMoleculeProps = {
      id: 'results-pagination',
      page: 2,
      defaultPage: 1,
      totalItems: 120,
      pageSize: 10,
      pageSizeOptions: [10, 25, 50],
      siblingCount: 1,
      boundaryCount: 1,
      showFirstLast: true,
      showPageSizeSelector: true,
      showTotalCount: true,
      variant: 'outlined',
      shape: 'rounded',
      color: 'primary',
      size: 'md',
      disabled: false,
    };
    const magicPagination: MagicPaginationProps = pagination;

    const breadcrumbItem: BreadcrumbItem = {
      id: 'crumb-home',
      label: 'Home',
      href: '/',
      icon: 'home',
      disabled: false,
      current: false,
    };
    const magicBreadcrumbItem: MagicBreadcrumbItem = breadcrumbItem;
    const breadcrumbs: BreadcrumbsMoleculeProps = {
      id: 'page-breadcrumbs',
      items: [
        magicBreadcrumbItem,
        { id: 'crumb-settings', label: 'Settings', current: true },
      ],
      separator: '/',
      maxItems: 4,
      itemsBeforeCollapse: 1,
      itemsAfterCollapse: 2,
      color: 'primary',
      size: 'sm',
      disabled: false,
    };
    const magicBreadcrumbs: MagicBreadcrumbsProps = breadcrumbs;

    const rangeValue: DateRangeValue = {
      start: '2026-11-01',
      end: '2026-11-15',
    };
    const datePicker: DatePickerMoleculeProps = {
      id: 'booking-date',
      label: 'Booking dates',
      hint: 'Select check-in and check-out dates',
      errorText: undefined,
      appearance: 'outlined',
      size: 'md',
      floatLabel: 'auto',
      subscriptSizing: 'fixed',
      hideRequiredMarker: false,
      mode: 'range',
      value: '2026-11-01',
      defaultValue: '2026-11-01',
      rangeValue,
      defaultRangeValue: rangeValue,
      minDate: '2026-01-01',
      maxDate: '2026-12-31',
      enableTime: false,
      placeholder: 'YYYY-MM-DD',
      startPlaceholder: 'Start date',
      endPlaceholder: 'End date',
      format: 'YYYY-MM-DD',
      required: true,
      disabled: false,
      readOnly: false,
      clearable: true,
      color: 'primary',
    };
    const magicDatePicker: MagicDatePickerProps = datePicker;
    // Verify DatePickerMoleculeProps is assignable to FormFieldMoleculeProps
    const datePickerAsFormField: FormFieldMoleculeProps = datePicker;

    const rating: RatingMoleculeProps = {
      id: 'product-rating',
      value: 4.5,
      defaultValue: 4,
      max: 5,
      precision: 0.5,
      readOnly: false,
      disabled: false,
      showValue: true,
      reviewCount: 128,
      icon: 'star',
      emptyIcon: 'star_border',
      color: 'warning',
      size: 'md',
      label: 'Overall rating',
    };
    const magicRating: MagicRatingProps = rating;

    expect(magicListItem.appearance).toBe('outlined');
    expect(magicListItem.trailingBadge).toBe(12);
    expect(magicStepper.steps[0]?.status).toBe('completed');
    expect(magicPagination.totalItems).toBe(120);
    expect(magicPagination.pageSizeOptions).toEqual([10, 25, 50]);
    expect(magicBreadcrumbs.items).toHaveLength(2);
    expect(magicBreadcrumbs.items[1]?.current).toBe(true);
    expect(magicDatePicker.rangeValue?.end).toBe('2026-11-15');
    expect(datePickerAsFormField.label).toBe('Booking dates');
    expect(magicRating.precision).toBe(0.5);
    expect(magicRating.reviewCount).toBe(128);
  });

  it('supports compliant MagicNavbar organism contract and theme mode constants', () => {
    expect(NAVBAR_THEME_MODES).toEqual(['light', 'dark', 'system']);

    const navItem: MagicNavItem = {
      id: 'showcases',
      label: 'Showcases',
      href: '#/showcases',
      icon: 'apps',
      badgeCount: 4,
      active: true,
      disabled: false,
    };
    const mode: MagicThemeMode = 'system';
    const navbar: NavbarOrganismProps = {
      id: 'portal-navbar',
      testId: 'portal-navbar',
      ariaLabel: 'Primary navigation',
      brandTitle: 'mono-magic',
      items: [navItem],
      searchable: true,
      searchQuery: 'button',
      searchPlaceholder: 'Search components...',
      themeMode: mode,
      sticky: true,
      elevated: true,
      notificationCount: 3,
      userName: 'Ada Lovelace',
      userAvatarSrc: 'https://example.com/ada.png',
      userMenuItems: [{ id: 'profile', label: 'Profile', icon: 'person' }],
      color: 'primary',
      size: 'md',
      disabled: false,
      loading: false,
    };
    const magicNavbar: MagicNavbarProps = navbar;

    expect(magicNavbar.brandTitle).toBe('mono-magic');
    expect(magicNavbar.items?.[0]?.badgeCount).toBe(4);
    expect(magicNavbar.themeMode).toBe('system');
    expect(magicNavbar.notificationCount).toBe(3);
    expect(magicNavbar.userMenuItems).toHaveLength(1);
  });

  it('supports compliant MagicDataTable organism contract and sort/align constants', () => {
    expect(DATA_TABLE_SORT_DIRECTIONS).toEqual(['asc', 'desc']);
    expect(DATA_TABLE_COLUMN_ALIGNS).toEqual(['left', 'center', 'right']);

    interface CoverageRow {
      id: string;
      project: string;
      lines: number;
    }

    const direction: MagicSortDirection = 'desc';
    const align: MagicDataTableAlign = 'right';
    const columns: readonly MagicDataTableColumn<CoverageRow>[] = [
      { id: 'project', header: 'Project', accessorKey: 'project', sortable: true },
      {
        id: 'lines',
        header: 'Lines %',
        accessorKey: 'lines',
        align,
        sortable: true,
        width: 120,
      },
    ];
    const rows: readonly CoverageRow[] = [
      { id: 'react-mui', project: 'react-mui', lines: 92.4 },
    ];

    const dataTable: DataTableOrganismProps<CoverageRow> = {
      id: 'coverage-table',
      testId: 'coverage-table',
      ariaLabel: 'Coverage metrics table',
      columns,
      rows,
      rowKey: (row) => row.id,
      sortBy: 'lines',
      sortDirection: direction,
      searchable: true,
      searchQuery: 'react',
      searchPlaceholder: 'Filter projects...',
      paginated: true,
      page: 1,
      pageSize: 10,
      totalItems: 1,
      selectable: true,
      selectedRowKeys: ['react-mui'],
      expandable: true,
      expandedRowKeys: ['react-mui'],
      loading: false,
      emptyMessage: 'No projects found',
      dense: true,
      disabled: false,
      color: 'primary',
      size: 'md',
      caption: 'Monorepo Coverage',
    };
    const magicDataTable: MagicDataTableProps<CoverageRow> = dataTable;

    expect(magicDataTable.columns).toHaveLength(2);
    expect(magicDataTable.rows[0]?.project).toBe('react-mui');
    expect(magicDataTable.sortDirection).toBe('desc');
    expect(magicDataTable.expandedRowKeys).toEqual(['react-mui']);
    expect(magicDataTable.selectedRowKeys).toEqual(['react-mui']);
  });

  it('supports compliant MagicShowcaseCatalog organism contract and status/column constants', () => {
    expect(SHOWCASE_STATUSES).toEqual([
      'passing',
      'warning',
      'failing',
      'pending',
    ]);
    expect(SHOWCASE_COLUMNS).toEqual([1, 2, 3, 4]);

    const status: MagicShowcaseStatus = 'passing';
    const columns: MagicShowcaseColumns = 3;
    const metrics: readonly MagicShowcaseMetric[] = [
      { label: 'Lines', value: 92.4, threshold: 80 },
      { label: 'Branches', value: 84.1, threshold: 80 },
    ];
    const items: readonly MagicShowcaseItem[] = [
      {
        id: 'react-mui',
        title: 'React + MUI v9',
        packageName: '@mono-magic/react-mui',
        category: 'storybook',
        framework: 'React 19',
        description: 'Material 3 React component library.',
        tags: ['react', 'mui', 'storybook'],
        primaryHref: './react-mui/',
        primaryLabel: 'Open Storybook',
        secondaryHref: './coverage/react-mui/',
        secondaryLabel: 'Coverage',
        metrics,
        status,
      },
    ];

    const catalog: MagicShowcaseCatalogProps = {
      id: 'showcase-catalog',
      testId: 'showcase-catalog',
      ariaLabel: 'Monorepo showcases',
      title: 'UI Showcases',
      subtitle: 'Interactive component libraries and coverage reports.',
      items,
      categories: ['storybook', 'widgetbook', 'utils'],
      selectedCategory: 'storybook',
      searchable: true,
      searchQuery: 'react',
      searchPlaceholder: 'Search showcases...',
      columns,
      emptyMessage: 'No showcases matched.',
      loading: false,
      disabled: false,
      color: 'primary',
      size: 'md',
    };
    const organismAlias: ShowcaseCatalogOrganismProps = catalog;

    expect(organismAlias.items).toHaveLength(1);
    expect(organismAlias.items[0]?.metrics?.[0]?.value).toBe(92.4);
    expect(organismAlias.items[0]?.status).toBe('passing');
    expect(organismAlias.columns).toBe(3);
  });

  it('supports compliant MagicSidebar organism contract and variant/position constants', () => {
    expect(SIDEBAR_VARIANTS).toEqual(['persistent', 'mini', 'modal']);
    expect(SIDEBAR_POSITIONS).toEqual(['left', 'right']);

    const variant: MagicSidebarVariant = 'mini';
    const position: MagicSidebarPosition = 'left';
    const nestedChild: MagicSidebarItem = {
      id: 'analytics-realtime',
      label: 'Realtime',
      icon: 'bolt',
      href: '#/analytics/realtime',
      badgeCount: 2,
      badgeColor: 'error',
    };
    const items: readonly MagicSidebarItem[] = [
      {
        id: 'dashboard',
        label: 'Dashboard',
        icon: 'dashboard',
        href: '#/dashboard',
        active: true,
        tooltip: 'Dashboard overview',
        children: [nestedChild],
      },
    ];
    const groups: readonly MagicSidebarGroup[] = [
      {
        id: 'workspace',
        title: 'Workspace',
        icon: 'folder',
        collapsible: true,
        defaultExpanded: true,
        items,
      },
    ];

    let selectedId = '';
    const sidebar: SidebarOrganismProps = {
      id: 'app-sidebar',
      testId: 'app-sidebar',
      ariaLabel: 'Primary sidebar navigation',
      variant,
      position,
      open: true,
      collapsed: false,
      defaultCollapsed: false,
      width: 260,
      collapsedWidth: 72,
      headerTitle: 'mono-magic',
      headerSubtitle: 'Phase 2B',
      headerLogo: 'logo-node',
      footerContent: 'v1.0.0',
      items,
      groups,
      activeItemId: 'dashboard',
      expandedGroupIds: ['workspace'],
      showCollapseToggle: true,
      disablePortal: true,
      color: 'primary',
      size: 'md',
      disabled: false,
      loading: false,
      onSelect: (item) => {
        selectedId = item.id;
      },
    };
    const magicSidebar: MagicSidebarProps = sidebar;
    magicSidebar.onSelect?.(nestedChild);

    expect(magicSidebar.variant).toBe('mini');
    expect(magicSidebar.position).toBe('left');
    expect(magicSidebar.groups?.[0]?.items[0]?.children?.[0]?.badgeCount).toBe(
      2
    );
    expect(magicSidebar.disablePortal).toBe(true);
    expect(selectedId).toBe('analytics-realtime');
  });

  it('supports compliant MagicAuthForm organism contract and mode/OAuth constants', () => {
    expect(AUTH_FORM_MODES).toEqual(['sign-in', 'sign-up', 'forgot-password']);
    expect(AUTH_OAUTH_PROVIDERS).toEqual([
      'google',
      'github',
      'apple',
      'microsoft',
    ]);

    const mode: MagicAuthFormMode = 'sign-up';
    const providerId: MagicAuthOAuthProviderId = 'github';
    const providers: readonly MagicAuthOAuthProvider[] = [
      { id: providerId, label: 'Continue with GitHub', icon: 'code' },
      { id: 'okta-sso', label: 'Continue with Okta', disabled: true },
    ];
    const values: MagicAuthFormValues = {
      email: 'ada@example.com',
      password: 'secret-password',
      confirmPassword: 'secret-password',
      fullName: 'Ada Lovelace',
      rememberMe: true,
      acceptTerms: true,
    };
    const errors: MagicAuthFormErrors = {
      form: 'Invalid credentials',
      email: 'Email is required',
    };

    let submittedMode: MagicAuthFormMode | undefined;
    const authForm: AuthFormOrganismProps = {
      id: 'portal-auth-form',
      testId: 'portal-auth-form',
      ariaLabel: 'Account authentication',
      mode,
      defaultMode: 'sign-in',
      availableModes: AUTH_FORM_MODES,
      title: 'Welcome back',
      subtitle: 'Sign in to continue',
      logo: 'brand-mark',
      values,
      errors,
      statusMessage: 'Password reset link sent',
      statusSeverity: 'success',
      oauthProviders: providers,
      showRememberMe: true,
      showTermsCheckbox: true,
      showPasswordToggle: true,
      submitLabel: 'Create account',
      termsLabel: 'I accept the Terms of Service',
      elevated: true,
      color: 'primary',
      size: 'md',
      disabled: false,
      loading: false,
      readOnly: false,
      onSubmit: (_vals, activeMode) => {
        submittedMode = activeMode;
      },
    };
    const magicAuthForm: MagicAuthFormProps = authForm;
    magicAuthForm.onSubmit?.(values, mode);

    expect(magicAuthForm.mode).toBe('sign-up');
    expect(magicAuthForm.oauthProviders).toHaveLength(2);
    expect(magicAuthForm.errors?.form).toBe('Invalid credentials');
    expect(magicAuthForm.statusSeverity).toBe('success');
    expect(submittedMode).toBe('sign-up');
  });

  it('supports compliant MagicNotificationFeed organism contract and filter/severity constants', () => {
    expect(NOTIFICATION_FILTERS).toEqual(['all', 'unread', 'critical']);
    expect(NOTIFICATION_SEVERITIES).toEqual([
      'info',
      'success',
      'warning',
      'error',
    ]);

    const filter: MagicNotificationFilter = 'critical';
    const severity: MagicNotificationSeverity = 'warning';
    const actionVariant: MagicNotificationActionVariant = 'outlined';
    const action: MagicNotificationAction = {
      id: 'review',
      label: 'Review posture',
      color: 'warning',
      variant: actionVariant,
    };
    const items: readonly MagicNotificationItem[] = [
      {
        id: 'notif-1',
        title: 'Posture drift detected',
        message: 'Student shoulder alignment dropped below threshold.',
        timestamp: '2m ago',
        severity,
        read: false,
        critical: true,
        category: 'Coaching',
        avatarText: 'AL',
        icon: 'warning',
        actions: [action],
        disabled: false,
      },
    ];

    let clickedActionId = '';
    const feed: NotificationFeedOrganismProps = {
      id: 'coaching-notifications',
      testId: 'coaching-notifications',
      ariaLabel: 'Real-time alert panel',
      title: 'Live Alerts',
      items,
      activeFilter: filter,
      defaultFilter: 'all',
      showFilters: true,
      showMarkAllRead: true,
      showClearAll: true,
      showCategoryChips: true,
      maxHeight: 420,
      emptyMessage: 'All caught up!',
      emptyFilterMessage: 'No critical alerts.',
      elevated: true,
      dense: false,
      color: 'primary',
      size: 'md',
      disabled: false,
      loading: false,
      onActionClick: (_item, act) => {
        clickedActionId = act.id;
      },
    };
    const magicFeed: MagicNotificationFeedProps = feed;
    magicFeed.onActionClick?.(items[0], action);

    expect(magicFeed.activeFilter).toBe('critical');
    expect(magicFeed.items).toHaveLength(1);
    expect(magicFeed.items[0]?.critical).toBe(true);
    expect(magicFeed.items[0]?.actions?.[0]?.variant).toBe('outlined');
    expect(clickedActionId).toBe('review');
  });

  it('supports compliant MagicTopicCatalogGrid organism contract and status/role constants', () => {
    expect(TOPIC_CARD_STATUSES).toEqual([
      'ready',
      'ingesting',
      'needs-review',
      'failed',
    ]);
    expect(TOPIC_CATALOG_FILTERS).toEqual(['all', ...TOPIC_CARD_STATUSES]);
    expect(TOPIC_CATALOG_ROLES).toEqual(['student', 'teacher', 'admin']);
    expect(TOPIC_CATALOG_COLUMNS).toEqual([1, 2, 3, 4]);

    const topic: MagicTopicCardItem = {
      id: 'black-hole',
      title: 'Black Hole',
      summary: 'Regions of spacetime where gravity prevents escape.',
      sourceLabel: 'Wikipedia',
      paragraphCount: 128,
      chapterCount: 13,
      keywordCount: 85,
      approvedKeywordCount: 85,
      status: 'ready',
      progressPercent: 40,
      tags: ['physics'],
      updatedLabel: '2 days ago',
      disabled: false,
    };
    const curate: MagicTopicCardAction = {
      id: 'curate',
      label: 'Curate',
      icon: 'rule',
      roles: ['teacher', 'admin'],
      enabledStatuses: ['ready', 'needs-review'],
      variant: 'outlined',
      color: 'secondary',
    };
    const filter: MagicTopicCatalogFilter = 'needs-review';

    let activated = '';
    const catalog: TopicCatalogGridOrganismProps = {
      id: 'topics',
      testId: 'topics',
      ariaLabel: 'Topic library',
      title: 'Topics',
      subtitle: 'Pick a topic to study',
      topics: [topic],
      role: 'teacher',
      actions: [curate],
      searchable: true,
      searchQuery: 'hole',
      searchPlaceholder: 'Search topics',
      showStatusFilter: true,
      statusFilter: filter,
      defaultStatusFilter: 'all',
      columns: 3,
      emptyMessage: 'No topics yet.',
      emptyFilterMessage: 'No topics match.',
      elevated: true,
      color: 'primary',
      size: 'md',
      disabled: false,
      loading: false,
      onActionClick: (item, action) => {
        activated = `${action.id}:${item.id}`;
      },
    };
    const magicCatalog: MagicTopicCatalogGridProps = catalog;
    magicCatalog.onActionClick?.(topic, curate);

    expect(magicCatalog.topics[0]?.status).toBe('ready');
    expect(magicCatalog.statusFilter).toBe('needs-review');
    expect(activated).toBe('curate:black-hole');
  });

  it('supports compliant MagicChapterReader organism contract', () => {
    const paragraphs: readonly MagicReaderParagraph[] = [
      { index: 10, heading: 'Formation', text: 'Stellar black holes form…' },
      { index: 11, text: 'An event horizon marks the boundary…' },
    ];
    const requested: number[] = [];
    const reader: ChapterReaderOrganismProps = {
      id: 'reader',
      testId: 'reader',
      ariaLabel: 'Chapter reader',
      topicTitle: 'Black Hole',
      chapterTitle: 'Formation',
      chapterIndex: 1,
      totalChapters: 13,
      paragraphs,
      chaptersReadCount: 1,
      highlightTerms: ['event horizon'],
      showParagraphNumbers: true,
      focusParagraphIndex: 11,
      showProgress: true,
      showQuizAction: true,
      quizActionLabel: 'Quiz me',
      previousLabel: 'Back',
      nextLabel: 'Continue',
      canGoPrevious: true,
      canGoNext: true,
      errorMessage: undefined,
      emptyMessage: 'Nothing to read.',
      elevated: false,
      color: 'tertiary',
      size: 'lg',
      disabled: false,
      loading: false,
      onChapterChange: (index) => requested.push(index),
      onQuizClick: (index) => requested.push(-index),
      onRetry: () => requested.push(99),
    };
    const magicReader: MagicChapterReaderProps = reader;
    magicReader.onChapterChange?.(2);
    magicReader.onQuizClick?.(1);
    magicReader.onRetry?.();

    expect(magicReader.paragraphs).toHaveLength(2);
    expect(magicReader.paragraphs[0]?.heading).toBe('Formation');
    expect(requested).toEqual([2, -1, 99]);
  });

  it('supports compliant MagicMcqQuizRunner organism contract', () => {
    const question: MagicMcqQuestion = {
      id: 'q1',
      prompt: 'The boundary of a black hole is the ____.',
      options: [
        { id: 'a', label: 'event horizon' },
        { id: 'b', label: 'photon sphere' },
      ],
      contextLabel: 'From paragraph 12',
    };
    const feedback: MagicMcqFeedback = {
      questionId: 'q1',
      correctOptionId: 'a',
      isCorrect: false,
      explanation: 'Nothing escapes past the event horizon.',
    };
    const calls: string[] = [];
    const runner: McqQuizRunnerOrganismProps = {
      id: 'quiz',
      testId: 'quiz',
      ariaLabel: 'Chapter quiz',
      title: 'Black Hole · Chapter 2',
      questions: [question],
      questionIndex: 0,
      defaultQuestionIndex: 0,
      answers: { q1: 'b' },
      feedback: [feedback],
      allowPartialSubmit: false,
      showProgress: true,
      submitLabel: 'Submit',
      finishLabel: 'Done',
      previousLabel: 'Back',
      nextLabel: 'Next',
      errorMessage: undefined,
      emptyMessage: 'No questions.',
      elevated: true,
      color: 'primary',
      size: 'md',
      disabled: false,
      loading: false,
      onAnswerChange: (questionId, optionId) => calls.push(`${questionId}=${optionId}`),
      onQuestionChange: (index) => calls.push(`go:${index}`),
      onSubmit: (answers: MagicMcqAnswers) => calls.push(`submit:${Object.keys(answers).length}`),
      onFinish: () => calls.push('finish'),
    };
    const magicRunner: MagicMcqQuizRunnerProps = runner;
    magicRunner.onAnswerChange?.('q1', 'a');
    magicRunner.onQuestionChange?.(0);
    magicRunner.onSubmit?.({ q1: 'a' });
    magicRunner.onFinish?.();

    expect(magicRunner.questions[0]?.options).toHaveLength(2);
    expect(magicRunner.feedback?.[0]?.isCorrect).toBe(false);
    expect(calls).toEqual(['q1=a', 'go:0', 'submit:1', 'finish']);
  });

  it('supports compliant MagicSubjectiveQuizRunner organism contract and grade bands', () => {
    expect(SUBJECTIVE_GRADE_BANDS).toEqual([
      'correct',
      'likely-ok',
      'likely-wrong',
      'wrong',
    ]);
    const grade: MagicSubjectiveGrade = {
      similarityScore: 0.82,
      band: 'likely-ok',
      referenceAnswer: 'The boundary beyond which nothing can escape.',
      feedback: 'Mention that light cannot escape either.',
    };
    const calls: string[] = [];
    const runner: SubjectiveQuizRunnerOrganismProps = {
      id: 'written',
      testId: 'written',
      ariaLabel: 'Written answer',
      title: 'Black Hole',
      questionNumber: 1,
      totalQuestions: 5,
      prompt: 'What is an event horizon?',
      keyword: 'event horizon',
      answer: 'Where nothing escapes',
      answerLabel: 'Your answer',
      answerPlaceholder: 'Explain in your own words',
      minAnswerLength: 10,
      maxAnswerLength: 1000,
      grade,
      submitLabel: 'Check answer',
      nextLabel: 'Next question',
      retryLabel: 'Try again',
      allowRetry: true,
      errorMessage: undefined,
      elevated: false,
      color: 'secondary',
      size: 'lg',
      disabled: false,
      loading: false,
      onAnswerChange: (answer) => calls.push(`change:${answer}`),
      onSubmit: (answer) => calls.push(`submit:${answer}`),
      onNext: () => calls.push('next'),
      onRetry: () => calls.push('retry'),
    };
    const magicRunner: MagicSubjectiveQuizRunnerProps = runner;
    magicRunner.onAnswerChange?.('x');
    magicRunner.onSubmit?.('x');
    magicRunner.onNext?.();
    magicRunner.onRetry?.();

    expect(magicRunner.grade?.band).toBe('likely-ok');
    expect(calls).toEqual(['change:x', 'submit:x', 'next', 'retry']);
  });

  it('supports compliant MagicKeywordCurationDeck organism contract', () => {
    expect(KEYWORD_DECISIONS).toEqual(['approved', 'rejected']);
    const keyword: MagicCurationKeyword = {
      id: 'k1',
      term: 'event horizon',
      contextSnippet: 'The event horizon is the boundary.',
      frequency: 7,
      tags: ['NN NN'],
      decision: undefined,
    };
    const calls: string[] = [];
    const deck: KeywordCurationDeckOrganismProps = {
      id: 'deck',
      testId: 'deck',
      ariaLabel: 'Keyword review',
      topicTitle: 'Black Hole',
      keywords: [keyword, { id: 'k2', term: 'quasar', decision: 'rejected' }],
      currentIndex: 0,
      defaultIndex: 0,
      autoAdvance: true,
      showContext: true,
      highlightInContext: true,
      approveLabel: 'Keep',
      rejectLabel: 'Drop',
      completeMessage: 'All reviewed',
      emptyMessage: 'No keywords',
      elevated: true,
      color: 'primary',
      size: 'md',
      disabled: false,
      loading: false,
      onDecision: (id, decision) => calls.push(`${id}:${decision}`),
      onIndexChange: (index) => calls.push(`go:${index}`),
      onFinish: () => calls.push('finish'),
    };
    const magicDeck: MagicKeywordCurationDeckProps = deck;
    magicDeck.onDecision?.('k1', 'approved');
    magicDeck.onIndexChange?.(1);
    magicDeck.onFinish?.();
    expect(magicDeck.keywords[1]?.decision).toBe('rejected');
    expect(calls).toEqual(['k1:approved', 'go:1', 'finish']);
  });

  it('supports compliant MagicQuestionCurationPanel organism contract and filters', () => {
    expect(QUESTION_CURATION_FILTERS).toEqual(['all', 'pending', 'approved']);
    const question: MagicCurationQuestion = {
      id: 'q1',
      keyword: 'event horizon',
      prompt: 'What is an event horizon?',
      referenceAnswer: 'The boundary beyond which nothing escapes.',
      approved: false,
    };
    const calls: string[] = [];
    const panel: QuestionCurationPanelOrganismProps = {
      id: 'questions',
      testId: 'questions',
      ariaLabel: 'Question curation',
      title: 'Written questions',
      questions: [question],
      filter: 'pending',
      defaultFilter: 'all',
      searchable: true,
      searchQuery: 'horizon',
      savingIds: ['q1'],
      maxPromptLength: 1000,
      emptyMessage: 'None yet',
      emptyFilterMessage: 'No match',
      elevated: false,
      color: 'secondary',
      size: 'sm',
      disabled: false,
      loading: false,
      onApprovalChange: (id, approved) => calls.push(`${id}:${approved}`),
      onPromptSave: (id, prompt) => calls.push(`${id}=${prompt}`),
      onFilterChange: (filter) => calls.push(filter),
      onSearchChange: (query) => calls.push(`?${query}`),
    };
    const magicPanel: MagicQuestionCurationPanelProps = panel;
    magicPanel.onApprovalChange?.('q1', true);
    magicPanel.onPromptSave?.('q1', 'Define it');
    magicPanel.onFilterChange?.('approved');
    magicPanel.onSearchChange?.('x');
    expect(magicPanel.questions[0]?.approved).toBe(false);
    expect(calls).toEqual(['q1:true', 'q1=Define it', 'approved', '?x']);
  });

  it('supports compliant MagicTopicIngestionPanel organism contract and source/stage constants', () => {
    expect(INGESTION_SOURCES).toEqual(['wikipedia', 'raw-text', 'markdown', 'pdf', 'epub']);
    expect(INGESTION_STAGES).toEqual([
      'pending',
      'scraping',
      'extracting',
      'generating',
      'ready',
      'failed',
    ]);
    const values: MagicIngestionValues = {
      title: 'Black Hole',
      source: 'wikipedia',
      query: 'Black hole',
      content: undefined,
      useLlm: false,
    };
    const calls: string[] = [];
    const panel: TopicIngestionPanelOrganismProps = {
      id: 'ingest',
      testId: 'ingest',
      ariaLabel: 'Add a topic',
      title: 'Add a topic',
      values,
      defaultValues: { source: 'markdown' },
      availableSources: ['wikipedia', 'markdown'],
      showLlmToggle: true,
      llmAvailable: false,
      progress: { stage: 'extracting', percent: 40, message: 'Extracting keywords' },
      errors: { title: 'Required' },
      submitLabel: 'Start',
      resetLabel: 'Add another',
      elevated: true,
      color: 'primary',
      size: 'md',
      disabled: false,
      loading: false,
      onValuesChange: (v) => calls.push(`change:${v.title}`),
      onSubmit: (v) => calls.push(`submit:${v.source}`),
      onReset: () => calls.push('reset'),
    };
    const magicPanel: MagicTopicIngestionPanelProps = panel;
    magicPanel.onValuesChange?.(values);
    magicPanel.onSubmit?.(values);
    magicPanel.onReset?.();
    expect(magicPanel.progress?.stage).toBe('extracting');
    expect(calls).toEqual(['change:Black Hole', 'submit:wikipedia', 'reset']);
  });

  it('defines the QuizResultSummary organism contract', () => {
    expect(QUIZ_RESULT_KINDS).toEqual(['mcq', 'subjective']);
    expect(QUIZ_RESULT_FILTERS).toEqual(['all', 'missed', 'correct']);
    const items: MagicQuizResultItem[] = [
      { id: 'q1', prompt: 'What is an event horizon?', isCorrect: true, userAnswer: 'A boundary', expectedAnswer: 'A boundary' },
      { id: 'q2', prompt: 'Define accretion.', isCorrect: false, similarity: 0.42, band: 'likely-wrong', explanation: 'Mention infall.', sourceParagraphIndex: 12 },
    ];
    const calls: string[] = [];
    const summary: QuizResultSummaryOrganismProps = {
      id: 'result',
      title: 'Chapter 1 results',
      kind: 'subjective',
      correctCount: 1,
      totalCount: 2,
      passPercent: 50,
      items,
      filter: 'missed',
      defaultFilter: 'all',
      showRetry: true,
      showContinue: true,
      retryLabel: 'Retry',
      continueLabel: 'Continue',
      reviewSourceLabel: 'Reread',
      elevated: true,
      color: 'primary',
      size: 'md',
      disabled: false,
      loading: false,
      onFilterChange: (f) => calls.push(`filter:${f}`),
      onReviewSource: (item) => calls.push(`source:${item.sourceParagraphIndex}`),
      onRetry: () => calls.push('retry'),
      onContinue: () => calls.push('continue'),
    };
    const magic: MagicQuizResultSummaryProps = summary;
    magic.onFilterChange?.('correct');
    magic.onReviewSource?.(items[1]);
    magic.onRetry?.();
    magic.onContinue?.();
    expect(magic.items?.[1].band).toBe('likely-wrong');
    expect(calls).toEqual(['filter:correct', 'source:12', 'retry', 'continue']);
  });

  it('defines the Auth template contract', () => {
    expect(AUTH_TEMPLATE_ROLES).toEqual(['student', 'teacher']);
    const calls: string[] = [];
    const auth: AuthTemplateProps = {
      testId: 'auth',
      brandTitle: 'Reflective Learning',
      tagline: 'Read, then reflect.',
      highlights: ['Chapter quizzes'],
      mode: 'sign-up',
      defaultMode: 'sign-in',
      form: { availableModes: ['sign-in', 'sign-up'], showTermsCheckbox: false, loading: false },
      roles: [{ value: 'teacher', label: 'Teacher', description: 'Curate topics' }],
      role: 'teacher',
      defaultRole: 'student',
      showRolePicker: true,
      onModeChange: (m) => calls.push(`mode:${m}`),
      onRoleChange: (r) => calls.push(`role:${r}`),
      onSubmit: (v, m, r) => calls.push(`submit:${v.email}:${m}:${r}`),
      onOAuthClick: (p) => calls.push(`oauth:${p.id}`),
      onForgotPasswordClick: () => calls.push('forgot'),
    };
    const magic: MagicAuthTemplateProps = auth;
    magic.onModeChange?.('sign-in');
    magic.onRoleChange?.('student');
    magic.onSubmit?.({ email: 'a@b.c' }, 'sign-up', 'teacher');
    magic.onOAuthClick?.({ id: 'google', label: 'Google' });
    magic.onForgotPasswordClick?.();
    expect(calls).toEqual(['mode:sign-in', 'role:student', 'submit:a@b.c:sign-up:teacher', 'oauth:google', 'forgot']);
  });

  it('defines the TopicLibrary template contract', () => {
    const calls: string[] = [];
    const topic = { id: 't1', title: 'Black Hole', paragraphCount: 40 };
    const action = { id: 'read', label: 'Read' };
    const library: TopicLibraryTemplateProps = {
      brandTitle: 'Reflective Learning',
      navItems: [{ id: 'library', label: 'Library', active: true }],
      userName: 'Ada',
      userMenuItems: [{ id: 'sign-out', label: 'Sign out' }],
      role: 'teacher',
      heading: 'Your topics',
      subheading: 'Pick a topic to study.',
      stats: [{ id: 'ready', label: 'Ready', value: 3 }],
      primaryActionLabel: 'Add topic',
      catalog: { topics: [topic], searchable: true, columns: 3 },
      onNavigate: (i) => calls.push(`nav:${i.id}`),
      onUserMenuSelect: (i) => calls.push(`menu:${i.label}`),
      onPrimaryAction: () => calls.push('primary'),
      onSearchChange: (q) => calls.push(`search:${q}`),
      onStatusFilterChange: (f) => calls.push(`filter:${f}`),
      onActionClick: (t, a) => calls.push(`action:${t.id}:${a.id}`),
    };
    const magic: MagicTopicLibraryTemplateProps = library;
    magic.onNavigate?.({ id: 'library', label: 'Library' });
    magic.onUserMenuSelect?.({ label: 'Sign out' });
    magic.onPrimaryAction?.();
    magic.onSearchChange?.('hole');
    magic.onStatusFilterChange?.('ready');
    magic.onActionClick?.(topic, action);
    expect(calls).toEqual(['nav:library', 'menu:Sign out', 'primary', 'search:hole', 'filter:ready', 'action:t1:read']);
  });

  it('defines the StudyReader template contract', () => {
    const calls: string[] = [];
    const study: StudyReaderTemplateProps = {
      reader: {
        topicTitle: 'Black Hole',
        chapterIndex: 0,
        totalChapters: 2,
        paragraphs: [{ index: 0, text: 'A black hole is a region of spacetime.' }],
      },
      chapters: [{ index: 0, title: 'Overview', read: true }],
      backLabel: 'Back',
      availableMcqCount: 8,
      availableSubjectiveCount: 3,
      mcqCount: 5,
      defaultMcqCount: 4,
      progress: { chaptersCompleted: 1, totalChapters: 2, scorePercent: 75, quizzesTaken: 2 },
      outlineCollapsed: false,
      defaultOutlineCollapsed: true,
      launcherOpen: true,
      defaultLauncherOpen: false,
      quizPromptOpen: true,
      quizPromptDismissLabel: 'Later',
      onBack: () => calls.push('back'),
      onChapterChange: (i) => calls.push(`chapter:${i}`),
      onMcqCountChange: (n) => calls.push(`count:${n}`),
      onStartQuiz: (r) => calls.push(`quiz:${r.kind}:${r.chapterIndex}:${r.questionCount}`),
      onOutlineCollapsedChange: (c) => calls.push(`outline:${c}`),
      onLauncherOpenChange: (o) => calls.push(`launcher:${o}`),
      onQuizPromptDismiss: () => calls.push('dismiss'),
      onRetry: () => calls.push('retry'),
    };
    const magic: MagicStudyReaderTemplateProps = study;
    magic.onBack?.();
    magic.onChapterChange?.(1);
    magic.onMcqCountChange?.(6);
    magic.onStartQuiz?.({ kind: 'mcq', chapterIndex: 1, questionCount: 6 });
    magic.onOutlineCollapsedChange?.(true);
    magic.onLauncherOpenChange?.(false);
    magic.onQuizPromptDismiss?.();
    magic.onRetry?.();
    expect(magic.progress?.scorePercent).toBe(75);
    expect(calls).toEqual([
      'back',
      'chapter:1',
      'count:6',
      'quiz:mcq:1:6',
      'outline:true',
      'launcher:false',
      'dismiss',
      'retry',
    ]);
  });

  it('defines the Assessment template contract', () => {
    expect(ASSESSMENT_MODES).toEqual(['mcq', 'subjective', 'result']);
    const calls: string[] = [];
    const assessment: AssessmentTemplateProps = {
      testId: 'assessment',
      topicTitle: 'Black Hole',
      chapterLabel: 'Chapter 2',
      backLabel: 'Back',
      mode: 'mcq',
      mcq: { questions: [{ id: 'q1', prompt: 'What?', options: [{ id: 'a', label: 'A' }] }] },
      subjective: { prompt: 'Define an event horizon.' },
      result: { correctCount: 1, totalCount: 2 },
      onBack: () => calls.push('back'),
      onMcqAnswerChange: (q, o) => calls.push(`answer:${q}:${o}`),
      onMcqQuestionChange: (i) => calls.push(`question:${i}`),
      onMcqSubmit: (a) => calls.push(`submit:${Object.keys(a).length}`),
      onMcqFinish: () => calls.push('finish'),
      onSubjectiveAnswerChange: (a) => calls.push(`text:${a}`),
      onSubjectiveSubmit: (a) => calls.push(`check:${a}`),
      onSubjectiveNext: () => calls.push('next'),
      onSubjectiveRetry: () => calls.push('retry'),
      onResultFilterChange: (f) => calls.push(`filter:${f}`),
      onResultRetry: () => calls.push('again'),
      onResultContinue: () => calls.push('continue'),
    };
    const magic: MagicAssessmentTemplateProps = assessment;
    magic.onBack?.();
    magic.onMcqAnswerChange?.('q1', 'a');
    magic.onMcqQuestionChange?.(1);
    magic.onMcqSubmit?.({ q1: 'a' });
    magic.onMcqFinish?.();
    magic.onSubjectiveAnswerChange?.('x');
    magic.onSubjectiveSubmit?.('x');
    magic.onSubjectiveNext?.();
    magic.onSubjectiveRetry?.();
    magic.onResultFilterChange?.('missed');
    magic.onResultRetry?.();
    magic.onResultContinue?.();
    expect(calls).toEqual([
      'back', 'answer:q1:a', 'question:1', 'submit:1', 'finish', 'text:x', 'check:x', 'next', 'retry',
      'filter:missed', 'again', 'continue',
    ]);
  });

  it('defines the CurationWorkspace template contract', () => {
    expect(CURATION_WORKSPACE_TABS).toEqual(['keywords', 'questions', 'ingestion']);
    const calls: string[] = [];
    const values = { title: 'Black Hole', source: 'wikipedia' as const, query: 'Black hole' };
    const workspace: CurationWorkspaceTemplateProps = {
      topicTitle: 'Black Hole',
      subtitle: 'Wikipedia · needs review',
      backLabel: 'Back',
      availableTabs: ['keywords', 'questions'],
      activeTab: 'questions',
      defaultTab: 'keywords',
      keywords: { keywords: [{ id: 'k1', term: 'event horizon' }] },
      questions: { questions: [{ id: 'q1', keyword: 'event horizon', prompt: 'What?', approved: false }] },
      ingestion: { llmAvailable: false },
      onBack: () => calls.push('back'),
      onTabChange: (t) => calls.push(`tab:${t}`),
      onKeywordDecision: (k, d) => calls.push(`decide:${k}:${d}`),
      onKeywordIndexChange: (i) => calls.push(`index:${i}`),
      onKeywordFinish: () => calls.push('finish'),
      onQuestionApprovalChange: (q, a) => calls.push(`approve:${q}:${a}`),
      onQuestionPromptSave: (q, p) => calls.push(`save:${q}:${p}`),
      onQuestionFilterChange: (f) => calls.push(`filter:${f}`),
      onQuestionSearchChange: (q) => calls.push(`search:${q}`),
      onIngestionValuesChange: (v) => calls.push(`values:${v.title}`),
      onIngestionSubmit: (v) => calls.push(`ingest:${v.source}`),
      onIngestionReset: () => calls.push('reset'),
    };
    const magic: MagicCurationWorkspaceTemplateProps = workspace;
    magic.onBack?.();
    magic.onTabChange?.('ingestion');
    magic.onKeywordDecision?.('k1', 'approved');
    magic.onKeywordIndexChange?.(1);
    magic.onKeywordFinish?.();
    magic.onQuestionApprovalChange?.('q1', true);
    magic.onQuestionPromptSave?.('q1', 'Why?');
    magic.onQuestionFilterChange?.('pending');
    magic.onQuestionSearchChange?.('horizon');
    magic.onIngestionValuesChange?.(values);
    magic.onIngestionSubmit?.(values);
    magic.onIngestionReset?.();
    expect(calls).toEqual([
      'back', 'tab:ingestion', 'decide:k1:approved', 'index:1', 'finish', 'approve:q1:true', 'save:q1:Why?',
      'filter:pending', 'search:horizon', 'values:Black Hole', 'ingest:wikipedia', 'reset',
    ]);
  });
});
