import type { Meta, StoryObj } from '@storybook/angular';
import { expect, fn, userEvent, within } from 'storybook/test';
import { MagicMenuComponent } from './menu.component';

/**
 * `MagicMenuComponent` wraps `mat-menu` with `magic-button` (button or icon
 * trigger), custom `[magicMenuTrigger]` slot support, link items, ARIA menu
 * roles, and arbitrary-depth nested submenus.
 *
 * - **References**:
 *   - [Angular Material Menu](https://material.angular.dev/components/menu/overview)
 *   - [Material 3 Menus](https://m3.material.io/components/menus/overview)
 */
const meta: Meta<MagicMenuComponent> = {
  title: 'Molecules/Menu',
  component: MagicMenuComponent,
  args: {
    triggerLabel: 'Actions',
    triggerType: 'button',
    triggerVariant: 'tonal',
    xPosition: 'after',
    yPosition: 'below',
    overlapTrigger: false,
    hasBackdrop: true,
    restoreFocus: true,
    disabled: false,
    size: 'md',
    color: 'primary',
    items: [
      { id: 'edit', label: 'Edit item', icon: 'edit' },
      { id: 'duplicate', label: 'Duplicate', icon: 'content_copy' },
      { id: 'archive', label: 'Archive', icon: 'archive', disabled: true },
    ],
    itemSelected: fn(),
    closed: fn(),
    opened: fn(),
  },
  argTypes: {
    items: { control: 'object', table: { category: 'Data' } },
    triggerLabel: { control: 'text', table: { category: 'Trigger' } },
    triggerIcon: { control: 'text', table: { category: 'Trigger' } },
    triggerType: {
      control: 'select',
      options: ['button', 'icon'],
      table: { category: 'Trigger' },
    },
    triggerVariant: {
      control: 'select',
      options: ['filled', 'tonal', 'outlined', 'elevated', 'text'],
      table: { category: 'Trigger' },
    },
    xPosition: {
      control: 'select',
      options: ['before', 'after'],
      table: { category: 'Positioning' },
    },
    yPosition: {
      control: 'select',
      options: ['above', 'below'],
      table: { category: 'Positioning' },
    },
    overlapTrigger: { control: 'boolean', table: { category: 'Positioning' } },
    hasBackdrop: { control: 'boolean', table: { category: 'Positioning' } },
    backdropClass: { control: 'text', table: { category: 'Appearance' } },
    panelClass: { control: 'text', table: { category: 'Appearance' } },
    restoreFocus: { control: 'boolean', table: { category: 'Accessibility' } },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      table: { category: 'Appearance' },
    },
    color: {
      control: 'select',
      options: [
        'primary',
        'secondary',
        'tertiary',
        'success',
        'warning',
        'error',
        'neutral',
      ],
      table: { category: 'Appearance' },
    },
    disabled: { control: 'boolean', table: { category: 'State' } },
    id: { control: 'text', table: { category: 'Accessibility' } },
    testId: { control: 'text', table: { category: 'Accessibility' } },
    ariaLabel: { control: 'text', table: { category: 'Accessibility' } },
    itemSelected: { action: 'itemSelected', table: { category: 'Events' } },
    closed: { action: 'closed', table: { category: 'Events' } },
    opened: { action: 'opened', table: { category: 'Events' } },
  },
};

export default meta;
type Story = StoryObj<MagicMenuComponent>;

/**
 * Default tonal button menu with icons, a disabled option, and selection interaction test.
 *
 * Inputs: `triggerLabel="Actions"`, `triggerType="button"`, `triggerVariant="tonal"`, `items` (Edit item, Duplicate, Archive disabled).
 */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Actions' }));
    const doc = within(document.body);
    await userEvent.click(doc.getByRole('menuitem', { name: /Edit item/i }));
    await expect(args.itemSelected).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'edit' }),
    );
  },
};

/**
 * Compact icon-button menu trigger using an accessible label.
 *
 * Inputs: `triggerType="icon"`, `triggerIcon="more_vert"`, `triggerLabel="More options"`.
 */
export const IconTrigger: Story = {
  args: {
    triggerType: 'icon',
    triggerIcon: 'more_vert',
    triggerLabel: 'More options',
  },
};

/**
 * Multi-level cascading submenu tree demonstrating arbitrary-depth nested `children`.
 *
 * Inputs: `triggerLabel="Share & Export"`, `triggerIcon="ios_share"`, nested `items` tree (3 levels).
 */
export const NestedSubmenu: Story = {
  args: {
    triggerLabel: 'Share & Export',
    triggerIcon: 'ios_share',
    items: [
      { id: 'download', label: 'Download PDF', icon: 'download' },
      {
        id: 'share',
        label: 'Share with',
        icon: 'group',
        children: [
          { id: 'email', label: 'Send via Email', icon: 'mail' },
          {
            id: 'workspace',
            label: 'Workspace',
            icon: 'workspaces',
            children: [
              { id: 'engineering', label: 'Engineering' },
              { id: 'design', label: 'Design Systems' },
            ],
          },
        ],
      },
    ],
  },
};

/**
 * Menu combining anchor link items with `menuitemradio` and `menuitemcheckbox` ARIA roles.
 *
 * Inputs: `triggerLabel="Resources"`, `triggerIcon="menu_book"`, `items` with `link` and `role` overrides.
 */
export const WithLinksAndIcons: Story = {
  args: {
    triggerLabel: 'Resources',
    triggerIcon: 'menu_book',
    items: [
      {
        id: 'material',
        label: 'Angular Material',
        icon: 'open_in_new',
        link: '#material',
      },
      {
        id: 'radio-a',
        label: 'Density: Comfortable',
        icon: 'view_agenda',
        role: 'menuitemradio',
      },
      {
        id: 'check-a',
        label: 'Show grid lines',
        icon: 'grid_on',
        role: 'menuitemcheckbox',
      },
    ],
  },
};

/**
 * Custom overlay alignment opening above and before the trigger without a backdrop.
 *
 * Inputs: `triggerLabel="Positioned Menu"`, `xPosition="before"`, `yPosition="above"`, `overlapTrigger=true`, `hasBackdrop=false`.
 */
export const Positions: Story = {
  args: {
    triggerLabel: 'Positioned Menu',
    xPosition: 'before',
    yPosition: 'above',
    overlapTrigger: true,
    hasBackdrop: false,
  },
};

/**
 * Disabled menu trigger preventing the menu overlay from opening.
 *
 * Inputs: `disabled=true`.
 */
export const Disabled: Story = {
  args: {
    disabled: true,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('button')).toBeDisabled();
  },
};

/**
 * Button trigger emphasis variants (`filled`, `tonal`, `outlined`, `text`) and icon trigger.
 */
export const Variants: Story = {
  render: (args) => ({
    props: args,
    template: `
      <div style="display: flex; gap: 12px; flex-wrap: wrap; align-items: center;">
        <magic-menu triggerVariant="filled" triggerLabel="Filled" [items]="items" />
        <magic-menu triggerVariant="tonal" triggerLabel="Tonal" [items]="items" />
        <magic-menu triggerVariant="outlined" triggerLabel="Outlined" [items]="items" />
        <magic-menu triggerVariant="text" triggerLabel="Text" [items]="items" />
        <magic-menu triggerType="icon" triggerIcon="more_vert" triggerLabel="Icon menu" [items]="items" />
      </div>
    `,
  }),
};

/**
 * Combined atomic sizes (`xs`..`xl`) across semantic palette color intents.
 */
export const SizesAndColors: Story = {
  render: (args) => ({
    props: args,
    template: `
      <div style="display: flex; gap: 12px; flex-wrap: wrap; align-items: center;">
        <magic-menu size="xs" color="primary" triggerLabel="XS Primary" [items]="items" />
        <magic-menu size="sm" color="secondary" triggerLabel="SM Secondary" [items]="items" />
        <magic-menu size="md" color="tertiary" triggerLabel="MD Tertiary" [items]="items" />
        <magic-menu size="lg" color="success" triggerLabel="LG Success" [items]="items" />
        <magic-menu size="xl" color="error" triggerLabel="XL Error" [items]="items" />
      </div>
    `,
  }),
};

/**
 * Disabled menu trigger preventing overlay activation.
 */
export const DisabledAndLoading: Story = {
  args: {
    disabled: true,
    triggerLabel: 'Unavailable Menu',
  },
};

/**
 * Edge cases: empty menu items array and error-colored destructive action trigger.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    template: `
      <div style="display: flex; gap: 12px; align-items: center;">
        <magic-menu triggerLabel="Empty Menu" [items]="[]" />
        <magic-menu color="error" triggerVariant="filled" triggerLabel="Danger Actions" [items]="[{ id: 'del', label: 'Delete Permanently', icon: 'delete' }]" />
      </div>
    `,
  }),
};

/**
 * Nested recursive submenu composition with leading icons.
 */
export const CustomSlotsAndComposition: Story = {
  args: {
    triggerLabel: 'Workspace Menu',
    triggerIcon: 'tune',
    triggerVariant: 'outlined',
    color: 'tertiary',
    items: [
      { id: 'new', label: 'New Item', icon: 'add' },
      {
        id: 'export',
        label: 'Export',
        icon: 'download',
        children: [
          { id: 'json', label: 'JSON', icon: 'code' },
          { id: 'csv', label: 'CSV', icon: 'table_chart' },
        ],
      },
    ],
  },
};

/**
 * Dark theme contrast verification using `dark-theme` palette.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  parameters: { backgrounds: { default: 'dark' } },
};

