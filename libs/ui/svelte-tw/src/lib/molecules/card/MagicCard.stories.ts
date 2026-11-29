import { createRawSnippet } from 'svelte';
import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import StoryMatrix from '../../../../.storybook/StoryMatrix.svelte';
import MagicCard from './MagicCard.svelte';

const CARD_BANNER_INDIGO = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 220"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#4f46e5"/><stop offset="100%" stop-color="#0ea5e9"/></linearGradient></defs><rect width="480" height="220" fill="url(#g)"/><circle cx="390" cy="60" r="46" fill="#ffffff" fill-opacity="0.16"/><rect x="36" y="136" width="210" height="16" rx="8" fill="#ffffff" fill-opacity="0.85"/><rect x="36" y="164" width="140" height="10" rx="5" fill="#ffffff" fill-opacity="0.55"/></svg>',
)}`;

const CARD_BANNER_EMERALD = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 220"><defs><linearGradient id="e" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#059669"/><stop offset="100%" stop-color="#14b8a6"/></linearGradient></defs><rect width="480" height="220" fill="url(#e)"/><circle cx="96" cy="92" r="40" fill="#ffffff" fill-opacity="0.2"/><rect x="160" y="76" width="240" height="16" rx="8" fill="#ffffff" fill-opacity="0.85"/><rect x="160" y="104" width="170" height="10" rx="5" fill="#ffffff" fill-opacity="0.55"/></svg>',
)}`;

/**
 * `MagicCard` groups related media, headings, body copy, metadata chips (`MagicChip`),
 * and action controls (`MagicButton`) inside a Material 3 surface container with five
 * composable Svelte 5 `Snippet` regions (`mediaSlot`, `headerSlot`, `children`, `actionsSlot`, `footerSlot`).
 *
 * - **Appearances**: `raised` (elevated shadow) and `outlined` (flat Hairline border).
 * - **Variants**: `basic`, `with-actions`, `with-chips`.
 * - **Image Sizes**: `small`, `medium`, `large`, `extra-large`, `full`.
 * - **References**:
 *   - [Material 3 Cards](https://m3.material.io/components/cards/overview)
 *   - [Svelte 5 Snippets (`{@render}`)](https://svelte.dev/docs/svelte/snippet)
 */
const meta: Meta<typeof MagicCard> = {
  title: 'Molecules/Card',
  component: MagicCard,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicCard` composes `MagicButton` and `MagicChip` atoms inside `raised` or `outlined` Material 3 containers with deterministic offline media sizing and 5 named Svelte 5 `Snippet` regions.',
      },
    },
  },
  argTypes: {
    title: {
      control: 'text',
      description: 'Primary card heading rendered in the header region.',
      table: { category: 'Content' },
    },
    subtitle: {
      control: 'text',
      description: 'Secondary supporting line displayed beneath `title`.',
      table: { category: 'Content' },
    },
    content: {
      control: 'text',
      description: 'Default body paragraph rendered when no `children` snippet is passed.',
      table: { category: 'Content' },
    },
    imageSrc: {
      control: 'text',
      description: 'Optional top media image URL or inline `data:image/svg+xml` URI.',
      table: { category: 'Content' },
    },
    chips: {
      control: 'object',
      description: 'Array of metadata chip descriptors rendered via `MagicChip`.',
      table: { category: 'Content' },
    },
    actions: {
      control: 'object',
      description: 'Array of `CardActionItem` descriptors rendered via `MagicButton`.',
      table: { category: 'Content' },
    },
    appearance: {
      control: 'select',
      options: ['raised', 'outlined'],
      description: 'Card surface elevation style (`raised` shadow vs `outlined` border).',
      table: { category: 'Appearance' },
    },
    variant: {
      control: 'select',
      options: ['basic', 'with-actions', 'with-chips'],
      description: 'Structural card preset controlling chip and action row visibility.',
      table: { category: 'Appearance' },
    },
    imageSize: {
      control: 'select',
      options: ['small', 'medium', 'large', 'extra-large', 'full'],
      description: 'Height preset applied to the top `imageSrc` banner.',
      table: { category: 'Appearance' },
    },
    width: {
      control: 'text',
      description: 'Optional explicit CSS width (e.g. `"360px"` or `"100%"`).',
      table: { category: 'Layout' },
    },
    alignActions: {
      control: 'select',
      options: ['start', 'end'],
      description: 'Horizontal alignment of the action button bar.',
      table: { category: 'Layout' },
    },
    imageAlt: {
      control: 'text',
      description: 'Accessible `alt` description for the top `imageSrc` element.',
      table: { category: 'Accessibility' },
    },
    id: {
      control: 'text',
      description: 'Optional root DOM element `id`.',
      table: { category: 'Accessibility' },
    },
    testId: {
      control: 'text',
      description: 'Deterministic `data-testid` prefix for card regions, chips, and actions.',
      table: { category: 'Accessibility' },
    },
    ariaLabel: {
      control: 'text',
      description: 'Explicit `aria-label` override on the card container.',
      table: { category: 'Accessibility' },
    },
    onactionclick: {
      action: 'onactionclick',
      description: 'Invoked with `(action, index)` when a card action button is clicked.',
      table: { category: 'Events' },
    },
    onchipclick: {
      action: 'onchipclick',
      description: 'Invoked with `(label, index)` when a metadata chip is clicked.',
      table: { category: 'Events' },
    },
    headerSlot: {
      control: false,
      description: 'Optional Svelte 5 `Snippet` replacing the `title` / `subtitle` header.',
      table: { category: 'Slots' },
    },
    mediaSlot: {
      control: false,
      description: 'Optional Svelte 5 `Snippet` replacing the top `imageSrc` banner.',
      table: { category: 'Slots' },
    },
    children: {
      control: false,
      description: 'Optional Svelte 5 `Snippet` replacing the `content` paragraph.',
      table: { category: 'Slots' },
    },
    actionsSlot: {
      control: false,
      description: 'Optional Svelte 5 `Snippet` replacing the `actions` button row.',
      table: { category: 'Slots' },
    },
    footerSlot: {
      control: false,
      description: 'Optional Svelte 5 `Snippet` rendered inside a bordered card footer.',
      table: { category: 'Slots' },
    },
  },
  args: {
    title: 'Mono-Magic UI Card',
    subtitle: 'Svelte 5 + Tailwind v4',
    content: 'Contract-first Material 3 card supporting actions, chips, and media.',
    imageSrc: CARD_BANNER_INDIGO,
    imageAlt: 'Indigo geometric cover banner',
    imageSize: 'small',
    appearance: 'raised',
    variant: 'with-actions',
    width: '360px',
    alignActions: 'end',
    actions: [
      { label: 'Cancel', variant: 'text', color: 'neutral' },
      { label: 'Explore', variant: 'filled', color: 'primary' },
    ],
    chips: [
      { label: 'Svelte 5', selected: true },
      { label: 'Tailwind v4' },
    ],
    onactionclick: fn(),
    onchipclick: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Default raised media card verifying primary action button click activation via `play`.
 */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByTestId('magic-card-action-1'));
    await expect(args.onactionclick).toHaveBeenCalledTimes(1);
  },
};

/**
 * Side-by-side comparison of `basic`, `with-chips`, and `with-actions` across `raised` and `outlined` surfaces.
 */
export const Variants: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicCard,
      layout: 'grid',
      items: [
        {
          label: 'Raised + With Media & Actions',
          props: {
            testId: 'card-raised-media',
            appearance: 'raised',
            variant: 'with-actions',
            imageSrc: CARD_BANNER_INDIGO,
            imageAlt: 'Release cover',
            imageSize: 'small',
            title: 'Design Token Sync',
            subtitle: 'Material 3 Palette',
            content: 'Synchronizes CSS custom properties across web and mobile targets.',
            actions: [
              { label: 'Preview', variant: 'outlined', color: 'primary' },
              { label: 'Deploy', variant: 'filled', color: 'primary' },
            ],
          },
        },
        {
          label: 'Outlined + With Chips',
          props: {
            testId: 'card-outlined-chips',
            appearance: 'outlined',
            variant: 'with-chips',
            imageSrc: CARD_BANNER_EMERALD,
            imageAlt: 'Coverage report cover',
            imageSize: 'small',
            title: 'Visual Regression Suite',
            subtitle: 'Playwright Chromium',
            content: 'Deterministic snapshot baselines with zero external network calls.',
            chips: [
              { id: 'c1', label: 'Storybook 10' },
              { id: 'c2', label: 'Vitest' },
              { id: 'c3', label: '100% Offline' },
            ],
          },
        },
        {
          label: 'Basic Outlined Summary',
          props: {
            testId: 'card-basic-outlined',
            appearance: 'outlined',
            variant: 'basic',
            title: 'Architecture Decision Record',
            subtitle: 'ADR-014',
            content: 'Root Framework Superset + Smart Polymorphic Props across 6 UI libraries.',
          },
        },
      ],
    },
  }),
};

/**
 * Exercises `small`, `medium`, and `large` media heights, `start`/`end` action alignment, and semantic button colors.
 */
export const SizesAndColors: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicCard,
      layout: 'grid',
      items: [
        {
          label: 'Small Banner + Start-Aligned Actions',
          props: {
            testId: 'card-size-small',
            imageSrc: CARD_BANNER_INDIGO,
            imageSize: 'small',
            alignActions: 'start',
            title: 'Compact Media Card',
            content: 'Uses 112px (`h-28`) banner height and start-aligned action controls.',
            actions: [
              { label: 'Approve', variant: 'filled', color: 'success' },
              { label: 'Flag', variant: 'tonal', color: 'warning' },
            ],
          },
        },
        {
          label: 'Medium Banner + End-Aligned Actions',
          props: {
            testId: 'card-size-medium',
            imageSrc: CARD_BANNER_EMERALD,
            imageSize: 'medium',
            appearance: 'outlined',
            alignActions: 'end',
            title: 'Standard Media Card',
            content: 'Uses 176px (`h-44`) banner height and semantic tertiary/error actions.',
            actions: [
              { label: 'Archive', variant: 'outlined', color: 'error' },
              { label: 'Inspect', variant: 'filled', color: 'tertiary' },
            ],
          },
        },
      ],
    },
  }),
};

/**
 * Interactive card verifying both metadata chip clicks (`onchipclick`) and action clicks (`onactionclick`).
 */
export const InteractiveStates: Story = {
  args: {
    testId: 'card-interactive',
    appearance: 'outlined',
    variant: 'with-actions',
    imageSrc: undefined,
    title: 'Interactive Package Card',
    subtitle: '@mono-magic/svelte-tw',
    content: 'Click a tag chip to filter or activate Publish to trigger release workflow.',
    chips: [
      { id: 'svelte', label: 'Svelte 5' },
      { id: 'a11y', label: 'WCAG AA' },
    ],
    actions: [
      { id: 'draft', label: 'Save Draft', variant: 'tonal', color: 'secondary' },
      { id: 'publish', label: 'Publish', variant: 'filled', color: 'primary' },
    ],
    onchipclick: fn(),
    onactionclick: fn(),
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByTestId('card-interactive-chip-0'));
    await expect(args.onchipclick).toHaveBeenCalledWith('Svelte 5', 0);
    await userEvent.click(canvas.getByTestId('card-interactive-action-1'));
    await expect(args.onactionclick).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'publish', label: 'Publish' }),
      1,
    );
  },
};

/**
 * Showcases locked action buttons and disabled metadata chips on read-only governance cards.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicCard,
      layout: 'grid',
      items: [
        {
          label: 'Locked Actions & Chips',
          props: {
            testId: 'card-locked',
            appearance: 'outlined',
            variant: 'with-actions',
            title: 'Production Freeze Active',
            subtitle: 'Release lock enabled',
            content: 'Deployments and tag mutations are disabled until QA sign-off completes.',
            chips: [
              { id: 'frozen', label: 'Frozen', disabled: true },
              { id: 'prod', label: 'us-east-1', disabled: true },
            ],
            actions: [
              { label: 'Rollback', variant: 'outlined', color: 'neutral', disabled: true },
              { label: 'Deploy Now', variant: 'filled', color: 'primary', disabled: true },
            ],
          },
        },
        {
          label: 'Partially Disabled Secondary Action',
          props: {
            testId: 'card-partial-locked',
            appearance: 'raised',
            variant: 'with-actions',
            title: 'Canary Verification',
            subtitle: '3 of 4 checks green',
            content: 'View live telemetry while awaiting final benchmark completion.',
            actions: [
              { label: 'View Metrics', variant: 'tonal', color: 'primary' },
              { label: 'Promote Canary', variant: 'filled', color: 'success', disabled: true },
            ],
          },
        },
      ],
    },
  }),
};

/**
 * Exercises minimal header-only/body-only cards and long localized titles with wrapping chip sets.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicCard,
      layout: 'grid',
      items: [
        {
          label: 'Minimal Card (No Media, Chips, or Actions)',
          props: {
            testId: 'card-minimal',
            appearance: 'outlined',
            title: 'Minimal Notice',
            content: 'Clean container when optional media, subtitle, chips, and actions are omitted.',
            actions: [],
            chips: [],
          },
        },
        {
          label: 'Long Copy & Multi-Row Chip Overflow',
          props: {
            testId: 'card-overflow',
            appearance: 'raised',
            title: 'Comprehensive Cross-Platform Visual Regression Baseline Audit Summary',
            subtitle: 'Automated CI verification across React, Angular, Vue, Svelte, RN, and Flutter',
            content:
              'Long body paragraphs and dense metadata tags wrap gracefully within constrained card widths without horizontal scrollbars.',
            chips: [
              { id: 't1', label: 'react-mui' },
              { id: 't2', label: 'ng-mat' },
              { id: 't3', label: 'vue-vuetify' },
              { id: 't4', label: 'svelte-tw' },
              { id: 't5', label: 'rn-paper' },
              { id: 't6', label: 'fl-mat' },
            ],
            actions: [{ label: 'Delete Snapshot Cache', variant: 'filled', color: 'error' }],
          },
        },
      ],
    },
  }),
};

/**
 * Demonstrates all 5 Svelte 5 `Snippet` slots (`mediaSlot`, `headerSlot`, `children`, `actionsSlot`, `footerSlot`).
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicCard,
      layout: 'grid',
      items: [
        {
          label: 'Full 5-Slot Custom Composition',
          props: {
            testId: 'card-custom-slots',
            appearance: 'outlined',
            mediaSlot: createRawSnippet(() => ({
              render: () =>
                '<div class="flex h-24 items-center justify-between bg-gradient-to-r from-indigo-600 to-violet-600 px-5 text-white"><span class="text-sm font-semibold">✨ Custom Media Slot</span><span class="rounded-full bg-white/20 px-2.5 py-0.5 text-xs">v5.0</span></div>',
            })),
            headerSlot: createRawSnippet(() => ({
              render: () =>
                '<div class="flex items-center justify-between"><h3 class="text-base font-bold">Custom Header Snippet</h3><span class="text-xs text-emerald-600 dark:text-emerald-400">● Healthy</span></div>',
            })),
            children: createRawSnippet(() => ({
              render: () =>
                '<div class="rounded-lg bg-slate-50 p-3 text-xs dark:bg-slate-800/70">Custom body content rendered through the default <code>children</code> snippet.</div>',
            })),
            actionsSlot: createRawSnippet(() => ({
              render: () =>
                '<div class="flex w-full items-center justify-between text-xs"><span class="text-slate-500">Updated 2m ago</span><span class="font-semibold text-indigo-600 dark:text-indigo-400">Open Workspace →</span></div>',
            })),
            footerSlot: createRawSnippet(() => ({
              render: () =>
                '<div class="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400"><span>Region: eu-central-1</span><span>SLA: 99.99%</span></div>',
            })),
          },
        },
      ],
    },
  }),
};

/**
 * Verifies dark-mode surface elevation, border contrast, and chip/action legibility.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicCard,
      layout: 'grid',
      items: [
        {
          label: 'Dark Raised Card',
          props: {
            testId: 'card-dark-raised',
            appearance: 'raised',
            variant: 'with-actions',
            imageSrc: CARD_BANNER_INDIGO,
            imageSize: 'small',
            title: 'Nightly Telemetry Digest',
            subtitle: 'Zero regressions detected',
            content: 'Surface elevation and slate-900 contrast verified under dark-theme.',
            chips: [{ id: 'd1', label: 'Nightly' }, { id: 'd2', label: 'Green' }],
            actions: [
              { label: 'Dismiss', variant: 'text', color: 'neutral' },
              { label: 'Inspect', variant: 'filled', color: 'primary' },
            ],
          },
        },
        {
          label: 'Dark Outlined Card',
          props: {
            testId: 'card-dark-outlined',
            appearance: 'outlined',
            variant: 'with-actions',
            title: 'Destructive Action Guard',
            subtitle: 'Requires confirmation',
            content: 'High-contrast error emphasis button paired with outlined dark border.',
            actions: [{ label: 'Revoke Token', variant: 'filled', color: 'error' }],
          },
        },
      ],
    },
  }),
};
