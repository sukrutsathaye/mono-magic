import {
  argsToTemplate,
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular';
import { expect, userEvent, within } from 'storybook/test';
import { MagicButtonComponent } from '../button/button.component';
import { MagicToolTipComponent } from './tool-tip.component';

/**
 * `MagicToolTipComponent` wraps Material's `matTooltip` around projected
 * trigger content (`<magic-button>`, icons, text) with `label` fallback.
 *
 * - **References**:
 *   - [Angular Material Tooltip](https://material.angular.dev/components/tooltip/overview)
 *   - [Material 3 Tooltips](https://m3.material.io/components/tooltips/overview)
 */
const meta: Meta<MagicToolTipComponent> = {
  title: 'Atoms/ToolTip',
  component: MagicToolTipComponent,
  decorators: [
    moduleMetadata({
      imports: [MagicButtonComponent],
    }),
  ],
  args: {
    message: 'Save changes to workspace',
    label: 'Hover for tooltip',
    position: 'below',
    showDelay: 0,
    hideDelay: 0,
    disabled: false,
    touchGestures: 'auto',
  },
  argTypes: {
    message: { control: 'text', table: { category: 'Content' } },
    label: { control: 'text', table: { category: 'Content' } },
    position: {
      control: 'select',
      options: ['above', 'below', 'left', 'right', 'before', 'after'],
      table: { category: 'Appearance' },
    },
    showDelay: { control: 'number', table: { category: 'Timing' } },
    hideDelay: { control: 'number', table: { category: 'Timing' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    touchGestures: {
      control: 'select',
      options: ['auto', 'on', 'off'],
      table: { category: 'Behavior' },
    },
  },
};

export default meta;
type Story = StoryObj<MagicToolTipComponent>;

/**
 * Default tooltip anchored below a projected `<magic-button>` trigger.
 *
 * Inputs: `message="Save changes to workspace"`, `position="below"`, `showDelay=0`, `hideDelay=0`, projected `<magic-button>`.
 */
export const Default: Story = {
  render: (args) => ({
    props: args,
    template: `
      <div style="padding: 32px; display: flex; justify-content: center;">
        <magic-tool-tip ${argsToTemplate(args)}>
          <magic-button variant="outlined" label="Hover me" />
        </magic-tool-tip>
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const btn = canvas.getByRole('button', { name: 'Hover me' });
    await userEvent.hover(btn);
    await expect(btn).toBeInTheDocument();
  },
};

/**
 * Comparison of directional tooltip placement options around triggers.
 *
 * Inputs: `position="above" | "below" | "left" | "right"`, `message` matching each placement.
 */
export const Positions: Story = {
  render: () => ({
    template: `
      <div style="padding: 48px; display: flex; gap: 16px; justify-content: center; flex-wrap: wrap;">
        <magic-tool-tip position="above" message="Above"><magic-button variant="tonal" label="Above" /></magic-tool-tip>
        <magic-tool-tip position="below" message="Below"><magic-button variant="tonal" label="Below" /></magic-tool-tip>
        <magic-tool-tip position="left" message="Left"><magic-button variant="tonal" label="Left" /></magic-tool-tip>
        <magic-tool-tip position="right" message="Right"><magic-button variant="tonal" label="Right" /></magic-tool-tip>
      </div>
    `,
  }),
};

/**
 * Suppressed tooltip state using `label` fallback content that will not open on hover.
 *
 * Inputs: `disabled=true`, `label="Hover for tooltip"`, `message="Save changes to workspace"`.
 */
export const Disabled: Story = {
  args: { disabled: true },
};

/**
 * Placement variants (`above`, `below`, `left`, `right`) around button triggers.
 */
export const Variants: Story = {
  render: () => ({
    template: `
      <div style="padding: 32px; display: flex; gap: 16px; flex-wrap: wrap;">
        <magic-tool-tip position="above" message="Above tooltip"><magic-button variant="filled" label="Above" /></magic-tool-tip>
        <magic-tool-tip position="below" message="Below tooltip"><magic-button variant="tonal" label="Below" /></magic-tool-tip>
        <magic-tool-tip position="left" message="Left tooltip"><magic-button variant="outlined" label="Left" /></magic-tool-tip>
        <magic-tool-tip position="right" message="Right tooltip"><magic-button variant="elevated" label="Right" /></magic-tool-tip>
      </div>
    `,
  }),
};

/**
 * Tooltips paired with triggers across atomic sizes and semantic color intents.
 */
export const SizesAndColors: Story = {
  render: () => ({
    template: `
      <div style="padding: 24px; display: flex; gap: 16px; flex-wrap: wrap; align-items: center;">
        <magic-tool-tip message="XS Primary"><magic-button size="xs" color="primary" label="XS Primary" /></magic-tool-tip>
        <magic-tool-tip message="SM Secondary"><magic-button size="sm" color="secondary" label="SM Secondary" /></magic-tool-tip>
        <magic-tool-tip message="MD Tertiary"><magic-button size="md" color="tertiary" label="MD Tertiary" /></magic-tool-tip>
        <magic-tool-tip message="LG Success"><magic-button size="lg" color="success" label="LG Success" /></magic-tool-tip>
        <magic-tool-tip message="XL Error"><magic-button size="xl" color="error" label="XL Error" /></magic-tool-tip>
      </div>
    `,
  }),
};

/**
 * Disabled tooltip and delayed show/hide trigger states.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    template: `
      <div style="padding: 24px; display: flex; gap: 16px; align-items: center;">
        <magic-tool-tip [disabled]="true" message="Suppressed" label="Disabled Tooltip" />
        <magic-tool-tip [showDelay]="500" message="Delayed 500ms">
          <magic-button variant="outlined" [loading]="true" loadingLabel="Loading..." label="Loading" />
        </magic-tool-tip>
      </div>
    `,
  }),
};

/**
 * Edge cases: empty tooltip message and long warning tooltip text.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    template: `
      <div style="padding: 24px; display: flex; gap: 16px; align-items: center;">
        <magic-tool-tip message=""><magic-button variant="outlined" label="Empty Message" /></magic-tool-tip>
        <magic-tool-tip message="An extended warning tooltip explaining why this destructive action requires administrator approval.">
          <magic-button variant="filled" color="error" label="Long Warning" />
        </magic-tool-tip>
      </div>
    `,
  }),
};

/**
 * Icon button and composite triggers wrapped inside `<magic-tool-tip>`.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    template: `
      <div style="padding: 24px; display: flex; gap: 16px; align-items: center;">
        <magic-tool-tip message="Keyboard shortcuts (?)" position="right">
          <magic-button kind="icon" variant="tonal" leadingIcon="keyboard" ariaLabel="Shortcuts" />
        </magic-tool-tip>
        <magic-tool-tip message="Sync workspace" position="below">
          <magic-button variant="filled" leadingIcon="sync" label="Sync" />
        </magic-tool-tip>
      </div>
    `,
  }),
};

/**
 * Dark theme contrast verification using `dark-theme` palette.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  parameters: { backgrounds: { default: 'dark' } },
  render: () => ({
    template: `
      <div style="padding: 24px;">
        <magic-tool-tip message="Dark theme tooltip" position="above">
          <magic-button variant="tonal" color="primary" label="Hover in Dark Theme" />
        </magic-tool-tip>
      </div>
    `,
  }),
};

