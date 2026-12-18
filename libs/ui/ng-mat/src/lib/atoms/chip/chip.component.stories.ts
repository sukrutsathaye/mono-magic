import { argsToTemplate, type Meta, type StoryObj } from '@storybook/angular';
import { expect, fn, within } from 'storybook/test';
import { MagicChipComponent } from './chip.component';

/**
 * `MagicChipComponent` wraps Angular Material chips (`basic`, `selectable`,
 * `input`, `draggable`) with immutable signal updates, accessibility
 * announcements, and single-chip `<ng-content>` projection fallback.
 *
 * - **References**:
 *   - [Angular Material Chip](https://material.angular.dev/components/chips/overview)
 *   - [Material 3 Chips](https://m3.material.io/components/chips/overview)
 */
const meta: Meta<MagicChipComponent> = {
  title: 'Atoms/Chip',
  component: MagicChipComponent,
  args: {
    chips: [
      { id: '1', label: 'Angular', leadingIcon: 'bolt' },
      { id: '2', label: 'Material', removable: true },
      { id: '3', label: 'Signals', disabled: false },
    ],
    variant: 'basic',
    color: 'primary',
    size: 'md',
    disabled: false,
    removable: false,
    editable: false,
    selectable: true,
    multiple: false,
    hideSelectionIndicator: false,
    orientation: 'horizontal',
    disableRipple: false,
    inputPlaceholder: 'Add tag...',
    chipAdded: fn(),
    chipRemoved: fn(),
    chipEdited: fn(),
    chipReordered: fn(),
    selectionChanged: fn(),
  },
  argTypes: {
    variant: {
      control: 'select',
      options: ['basic', 'selectable', 'input', 'draggable'],
      table: { category: 'Variant' },
    },
    orientation: {
      control: 'select',
      options: ['horizontal', 'vertical'],
      table: { category: 'Layout' },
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
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      table: { category: 'Appearance' },
    },
    chips: { control: 'object', table: { category: 'Data' } },
    label: { control: 'text', table: { category: 'Content' } },
    removable: { control: 'boolean', table: { category: 'Behavior' } },
    editable: { control: 'boolean', table: { category: 'Behavior' } },
    selectable: { control: 'boolean', table: { category: 'Behavior' } },
    multiple: { control: 'boolean', table: { category: 'Behavior' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
  },
};

export default meta;
type Story = StoryObj<MagicChipComponent>;

/**
 * Default basic chip set displaying items with a leading icon and per-chip removal.
 *
 * Inputs: `variant="basic"`, `orientation="horizontal"`, `chips` (Angular, Material, Signals).
 */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Angular')).toBeInTheDocument();
    await expect(canvas.getByText('Material')).toBeInTheDocument();
  },
};

/**
 * Multi-selectable filter chip listbox with an initially selected option.
 *
 * Inputs: `variant="selectable"`, `multiple=true`, `chips` (Small, Medium selected, Large).
 */
export const Selectable: Story = {
  args: {
    variant: 'selectable',
    multiple: true,
    chips: [
      { id: '1', label: 'Small', selected: false },
      { id: '2', label: 'Medium', selected: true },
      { id: '3', label: 'Large', selected: false },
    ],
  },
};

/**
 * Vertically stacked selectable chip list.
 *
 * Inputs: `variant="selectable"`, `orientation="vertical"`, `chips` (Primary, Accent, Warn).
 */
export const StackedVertical: Story = {
  args: {
    variant: 'selectable',
    orientation: 'vertical',
    chips: [
      { id: '1', label: 'Primary' },
      { id: '2', label: 'Accent' },
      { id: '3', label: 'Warn' },
    ],
  },
};

/**
 * Editable and removable chip input grid for adding, editing, and deleting tags.
 *
 * Inputs: `variant="input"`, `label="Tags"`, `removable=true`, `editable=true`, `chips` (TypeScript, Nx).
 */
export const InputGrid: Story = {
  args: {
    variant: 'input',
    label: 'Tags',
    removable: true,
    editable: true,
    chips: [
      { id: '1', label: 'TypeScript' },
      { id: '2', label: 'Nx' },
    ],
  },
};

/**
 * Reorderable chip set supporting drag-and-drop and chip removal.
 *
 * Inputs: `variant="draggable"`, `removable=true`, `chips` (First, Second, Third).
 */
export const Draggable: Story = {
  args: {
    variant: 'draggable',
    removable: true,
    chips: [
      { id: '1', label: 'First' },
      { id: '2', label: 'Second' },
      { id: '3', label: 'Third' },
    ],
  },
};

/**
 * Single chip rendered from `<ng-content>` projection when `chips` is empty.
 *
 * Inputs: `chips=[]`, projected `<magic-chip>` text content.
 */
export const SingleProjectedChip: Story = {
  render: (args) => ({
    props: args,
    template: `<magic-chip ${argsToTemplate(args)}>Projected Chip</magic-chip>`,
  }),
  args: { chips: [] },
};

/**
 * All four chip variants (`basic`, `selectable`, `input`, `draggable`).
 */
export const Variants: Story = {
  render: () => ({
    props: {
      basicChips: [{ id: '1', label: 'Basic Chip' }],
      selectChips: [{ id: '2', label: 'Selected', selected: true }, { id: '3', label: 'Unselected', selected: false }],
      inputChips: [{ id: '4', label: 'Input Tag' }],
    },
    template: `
      <div style="display: flex; flex-direction: column; gap: 16px;">
        <magic-chip variant="basic" [chips]="basicChips" />
        <magic-chip variant="selectable" [chips]="selectChips" />
        <magic-chip variant="input" [removable]="true" [chips]="inputChips" />
      </div>
    `,
  }),
};

/**
 * Combined atomic sizes (`xs`..`xl`) across semantic palette color intents.
 */
export const SizesAndColors: Story = {
  render: () => ({
    template: `
      <div style="display: flex; gap: 12px; flex-wrap: wrap; align-items: center;">
        <magic-chip size="xs" color="primary" variant="selectable" [chips]="[{ id: '1', label: 'XS Primary', selected: true }]" />
        <magic-chip size="sm" color="secondary" variant="selectable" [chips]="[{ id: '2', label: 'SM Secondary', selected: true }]" />
        <magic-chip size="md" color="tertiary" variant="selectable" [chips]="[{ id: '3', label: 'MD Tertiary', selected: true }]" />
        <magic-chip size="lg" color="success" variant="selectable" [chips]="[{ id: '4', label: 'LG Success', selected: true }]" />
        <magic-chip size="xl" color="error" variant="selectable" [chips]="[{ id: '5', label: 'XL Error', selected: true }]" />
      </div>
    `,
  }),
};

/**
 * Disabled chip set preventing removal or selection changes.
 */
export const DisabledAndLoading: Story = {
  args: {
    disabled: true,
    removable: true,
    chips: [
      { id: 'd1', label: 'Locked Tag' },
      { id: 'd2', label: 'Read-only Chip', selected: true },
    ],
  },
};

/**
 * Edge cases: error intent chip, long wrapping chip label, and empty chip list.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 12px; max-width: 320px;">
        <magic-chip color="error" [removable]="true" [chips]="[{ id: 'e1', label: 'Invalid tag format', leadingIcon: 'error' }, { id: 'e2', label: 'Very long chip label verifying wrapping' }]" />
        <magic-chip [chips]="[]" />
      </div>
    `,
  }),
};

/**
 * Chips composed with leading icons and projected content.
 */
export const CustomSlotsAndComposition: Story = {
  args: {
    variant: 'basic',
    removable: true,
    color: 'tertiary',
    chips: [
      { id: 'v', label: 'Verified', leadingIcon: 'verified' },
      { id: 's', label: 'Featured', leadingIcon: 'star' },
    ],
  },
};

/**
 * Dark theme contrast verification using `dark-theme` palette.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  parameters: { backgrounds: { default: 'dark' } },
  args: {
    variant: 'selectable',
    multiple: true,
    chips: [
      { id: 'd1', label: 'Dark Primary', selected: true, leadingIcon: 'palette' },
      { id: 'd2', label: 'Unselected', selected: false },
    ],
  },
};

