import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import StoryMatrix from '../../../../.storybook/StoryMatrix.svelte';
import ChipStoryDemo from './ChipStoryDemo.svelte';
import MagicChip from './MagicChip.svelte';

const AVATAR_DATA_URI =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"><rect width="24" height="24" rx="12" fill="%234f46e5"/><text x="12" y="16" font-size="11" text-anchor="middle" fill="white" font-family="sans-serif">SV</text></svg>';

/**
 * `MagicChip` implements Material 3 Assist, Filter (`selectable`), Input (`input`), and
 * reorderable (`draggable`) chip collections using Svelte 5 runes and Tailwind CSS v4 tokens.
 *
 * - **Variants**: `basic`, `selectable` (single or `multiple`), `input` (Enter/comma tag creation), and `draggable` reorderable lists.
 * - **Rich Capabilities**: Leading icons, circular avatars, inline double-click editing (`editable`), dismissible `×` buttons (`removable`), and `horizontal` / `vertical` orientation.
 * - **Sizes & Intents**: `xs`..`xl` across all 7 semantic `ColorIntent` palettes.
 * - **References**:
 *   - [Material 3 Chips](https://m3.material.io/components/chips/overview)
 *   - [Svelte 5 Runes (`$state`, `$derived`)](https://svelte.dev/docs/svelte/what-are-runes)
 */
const meta: Meta<typeof MagicChip> = {
  title: 'Atoms/Chip',
  component: MagicChip,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicChip` renders single chips or multi-chip `list`/`listbox` groups supporting filter selection, tag entry, inline editing, dismiss actions, and native HTML5 drag-and-drop reordering.',
      },
    },
  },
  argTypes: {
    label: {
      control: 'text',
      description: 'Shorthand label when rendering a single standalone chip (`chips` omitted).',
      table: { category: 'Content' },
    },
    chips: {
      control: 'object',
      description: 'Array of `ChipItem` descriptors (`id`, `label`, `selected`, `removable`, `editable`, `leadingIcon`, `avatarSrc`).',
      table: { category: 'Content' },
    },
    inputPlaceholder: {
      control: 'text',
      description: 'Placeholder text for the trailing entry input in `variant="input"` mode.',
      table: { category: 'Content' },
    },
    variant: {
      control: 'select',
      options: ['basic', 'selectable', 'input', 'draggable'],
      description: 'Polymorphic chip collection archetype.',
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
      description: 'Semantic Material 3 color intent (soft tonal when unselected, solid when selected).',
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Standardized atomic size preset.',
      table: { category: 'Appearance' },
    },
    hideSelectionIndicator: {
      control: 'boolean',
      description: 'Hides the leading `✓` indicator on selected chips.',
      table: { category: 'Appearance' },
    },
    orientation: {
      control: 'select',
      options: ['horizontal', 'vertical'],
      description: 'Arranges chips in a wrapping horizontal row or vertical stack.',
      table: { category: 'Layout' },
    },
    selectable: {
      control: 'boolean',
      description: 'Enables click/keyboard selection (`role="listbox"` / `role="option"`).',
      table: { category: 'Behavior' },
    },
    multiple: {
      control: 'boolean',
      description: 'Allows selecting multiple chips simultaneously (`aria-multiselectable="true"`).',
      table: { category: 'Behavior' },
    },
    removable: {
      control: 'boolean',
      description: 'Renders a trailing `×` remove button on each enabled chip.',
      table: { category: 'Behavior' },
    },
    editable: {
      control: 'boolean',
      description: 'Allows double-click or keyboard `Enter` inline label editing.',
      table: { category: 'Behavior' },
    },
    disableRipple: {
      control: 'boolean',
      description: 'Suppresses ripple/press feedback metadata (`data-disable-ripple`).',
      table: { category: 'Behavior' },
    },
    disabled: {
      control: 'boolean',
      description: 'Disables all chip interactions and trailing tag input.',
      table: { category: 'State' },
    },
    id: {
      control: 'text',
      description: 'Optional DOM `id` on the chip list container.',
      table: { category: 'Accessibility' },
    },
    testId: {
      control: 'text',
      description: 'Deterministic `data-testid` prefix (`magic-chip` by default).',
      table: { category: 'Accessibility' },
    },
    ariaLabel: {
      control: 'text',
      description: 'Accessible label on the `list` or `listbox` container.',
      table: { category: 'Accessibility' },
    },
    onselect: {
      action: 'onselect',
      description: 'Invoked with currently selected `ChipItem[]` when selection toggles.',
      table: { category: 'Events' },
    },
    onadd: {
      action: 'onadd',
      description: 'Invoked with the newly created `ChipItem` in `input` mode.',
      table: { category: 'Events' },
    },
    onremove: {
      action: 'onremove',
      description: 'Invoked with `(chip, index)` when a chip dismiss button is clicked.',
      table: { category: 'Events' },
    },
    onedit: {
      action: 'onedit',
      description: 'Invoked with `(chip, index)` when an inline label edit is committed.',
      table: { category: 'Events' },
    },
    onreorder: {
      action: 'onreorder',
      description: 'Invoked with the reordered `ChipItem[]` after drag-and-drop.',
      table: { category: 'Events' },
    },
    onchange: {
      action: 'onchange',
      description: 'Invoked with the updated `ChipItem[]` collection after any mutation.',
      table: { category: 'Events' },
    },
  },
  args: {
    label: 'Svelte 5',
    variant: 'selectable',
    selectable: true,
    color: 'primary',
    size: 'md',
    orientation: 'horizontal',
    removable: false,
    editable: false,
    multiple: false,
    hideSelectionIndicator: false,
    disableRipple: false,
    disabled: false,
    onselect: fn(),
    onadd: fn(),
    onremove: fn(),
    onedit: fn(),
    onreorder: fn(),
    onchange: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Interactive playground wired to Storybook Controls with automated option selection spy verification.
 */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const chip = canvas.getByRole('option', { name: 'Svelte 5' });
    await userEvent.click(chip);
    await expect(chip).toHaveAttribute('aria-selected', 'true');
    await expect(args.onselect).toHaveBeenCalledTimes(1);
    await expect(args.onchange).toHaveBeenCalledTimes(1);
  },
};

/**
 * Side-by-side comparison of `basic`, `selectable` (single & multi), `input`, `draggable`, and `vertical` orientations.
 */
export const Variants: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicChip,
      layout: 'column',
      items: [
        {
          label: 'Basic Assist Chips',
          props: {
            testId: 'chip-var-basic',
            variant: 'basic',
            chips: [
              { id: '1', label: 'Documentation', leadingIcon: '📖' },
              { id: '2', label: 'Changelog', leadingIcon: '✨' },
            ],
          },
        },
        {
          label: 'Selectable Filter Chips (Multi-Select)',
          props: {
            testId: 'chip-var-select',
            variant: 'selectable',
            multiple: true,
            color: 'secondary',
            chips: [
              { id: 'sv', label: 'Svelte 5', selected: true },
              { id: 'tw', label: 'Tailwind v4', selected: true },
              { id: 'bits', label: 'Bits UI' },
            ],
          },
        },
        {
          label: 'Input Tag Composer',
          props: {
            testId: 'chip-var-input',
            variant: 'input',
            color: 'tertiary',
            inputPlaceholder: 'Add skill...',
            chips: [{ id: 'nx', label: 'Nx Monorepo', removable: true }],
          },
        },
        {
          label: 'Draggable & Vertical Stack',
          props: {
            testId: 'chip-var-vertical',
            variant: 'draggable',
            orientation: 'vertical',
            chips: [
              { id: 'a', label: '1. Atoms' },
              { id: 'b', label: '2. Molecules' },
            ],
          },
        },
      ],
    },
  }),
};

/**
 * Exercises all 5 `AtomicSize` presets (`xs`..`xl`) alongside all 7 semantic `ColorIntent` palettes.
 */
export const SizesAndColors: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicChip,
      layout: 'row',
      items: [
        { props: { testId: 'chip-xs', label: 'XS', size: 'xs' } },
        { props: { testId: 'chip-sm', label: 'SM', size: 'sm' } },
        { props: { testId: 'chip-md', label: 'MD', size: 'md' } },
        { props: { testId: 'chip-lg', label: 'LG', size: 'lg' } },
        { props: { testId: 'chip-xl', label: 'XL', size: 'xl' } },
        { props: { testId: 'chip-primary', label: 'Primary', color: 'primary' } },
        { props: { testId: 'chip-secondary', label: 'Secondary', color: 'secondary' } },
        { props: { testId: 'chip-tertiary', label: 'Tertiary', color: 'tertiary' } },
        { props: { testId: 'chip-success', label: 'Success', color: 'success' } },
        { props: { testId: 'chip-warning', label: 'Warning', color: 'warning' } },
        { props: { testId: 'chip-error', label: 'Error', color: 'error' } },
        { props: { testId: 'chip-neutral', label: 'Neutral', color: 'neutral' } },
      ],
    },
  }),
};

/**
 * Stateful Svelte 5 filter, tag-entry, and drag-reorder showcase with automated Playwright assertions.
 */
export const InteractiveStates: Story = {
  render: () => ({
    Component: ChipStoryDemo,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByTestId('filter-chips-item-1'));
    await expect(canvas.getByTestId('chip-select-status')).toHaveTextContent(
      'Selected: Svelte 5, TypeScript',
    );
    const input = canvas.getByTestId('input-chips-input');
    await userEvent.type(input, 'Playwright{Enter}');
    await expect(canvas.getByTestId('chip-input-status')).toHaveTextContent(
      'Tags (3): Atomic Design, Tailwind v4, Playwright',
    );
  },
};

/**
 * Showcases whole-collection `disabled`, disabled `input` entry, and mixed per-chip disabled items.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicChip,
      layout: 'column',
      items: [
        {
          label: 'Entire Chip Group Disabled',
          props: {
            testId: 'chip-dis-group',
            disabled: true,
            removable: true,
            chips: [
              { id: '1', label: 'Locked Tag' },
              { id: '2', label: 'Read-only' },
            ],
          },
        },
        {
          label: 'Per-Item Disabled & Disabled Input Composer',
          props: {
            testId: 'chip-dis-mixed',
            variant: 'selectable',
            chips: [
              { id: 'active', label: 'Selectable', selected: true },
              { id: 'locked', label: 'Archived Filter', disabled: true },
            ],
          },
        },
      ],
    },
  }),
};

/**
 * Exercises invalid/destructive error chips, empty `input` chip sets, `hideSelectionIndicator`, and long label overflow.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicChip,
      layout: 'column',
      items: [
        {
          label: 'Invalid Email Recipient Chips',
          props: {
            testId: 'chip-edge-error',
            color: 'error',
            removable: true,
            chips: [
              { id: 'bad1', label: 'invalid-domain@', leadingIcon: '⚠' },
              { id: 'bad2', label: 'bounced@example.invalid', leadingIcon: '✕' },
            ],
          },
        },
        {
          label: 'Empty Input Collection & Long Chip Label',
          props: {
            testId: 'chip-edge-empty',
            variant: 'input',
            hideSelectionIndicator: true,
            inputPlaceholder: 'Enter first tag...',
            chips: [
              {
                id: 'long',
                label: 'Cross-Platform Design System Governance Tag',
                removable: true,
              },
            ],
          },
        },
      ],
    },
  }),
};

/**
 * Exercises circular `avatarSrc` images, `leadingIcon` glyphs, dismissible tags, and selected solid badges.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicChip,
      layout: 'column',
      items: [
        {
          label: 'Avatar Contact & Reviewer Chips',
          props: {
            testId: 'chip-comp-avatars',
            removable: true,
            color: 'primary',
            chips: [
              { id: 'u1', label: 'Ada Lovelace', avatarSrc: AVATAR_DATA_URI, avatarAlt: 'Ada' },
              { id: 'u2', label: 'Security Team', leadingIcon: '🛡' },
              { id: 'u3', label: 'Approved', leadingIcon: '✓', selected: true },
            ],
          },
        },
        {
          label: 'Editable & Removable Tag Strip',
          props: {
            testId: 'chip-comp-editable',
            variant: 'input',
            editable: true,
            color: 'secondary',
            chips: [
              { id: 'e1', label: 'v2.4.0', leadingIcon: '🏷' },
              { id: 'e2', label: 'release-candidate' },
            ],
          },
        },
      ],
    },
  }),
};

/**
 * Verifies tonal unselected and solid selected chip contrast across semantic palettes under `dark-theme`.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicChip,
      layout: 'row',
      items: [
        {
          props: {
            testId: 'dark-chip-set',
            variant: 'selectable',
            multiple: true,
            color: 'primary',
            chips: [
              { id: '1', label: 'Selected Primary', selected: true },
              { id: '2', label: 'Tonal Primary' },
            ],
          },
        },
        { props: { testId: 'dark-chip-success', label: 'Passing', color: 'success', removable: true } },
        { props: { testId: 'dark-chip-error', label: 'Failing', color: 'error', removable: true } },
      ],
    },
  }),
};
