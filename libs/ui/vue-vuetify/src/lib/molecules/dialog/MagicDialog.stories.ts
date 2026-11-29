import { ref } from 'vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import type { DialogActionItem } from '@mono-magic/atomic-design-interfaces';
import MagicButton from '../../atoms/button/MagicButton.vue';
import MagicTextInput from '../../atoms/text-input/MagicTextInput.vue';
import MagicFormField from '../form-field/MagicFormField.vue';
import MagicDialog from './MagicDialog.vue';

/**
 * `MagicDialog` composes Vuetify 3's `v-dialog`, `v-card`, `v-card-title`, `v-card-text`,
 * and `v-card-actions` with `MagicButton` close and footer controls to present accessible
 * modal confirmations, forms, and scrollable disclosures.
 *
 * - **Sizes**: `sm` (`400px`), `md` (`560px`), `lg` (`800px`), and `fullscreen`.
 * - **Dismissal Rules**: Granular `dismissible`, `closeOnBackdropClick`, `closeOnEscape`, and `showCloseButton` flags.
 * - **Slots**: Default body `<slot>` and `#footer` action bar override.
 * - **References**:
 *   - [Material 3 Dialogs](https://m3.material.io/components/dialogs/overview)
 *   - [Vuetify 3 Dialogs (`v-dialog`)](https://vuetifyjs.com/en/components/dialogs/)
 */
const meta: Meta<typeof MagicDialog> = {
  title: 'Molecules/Dialog',
  component: MagicDialog,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicDialog` wraps Vuetify 3 `v-dialog` and `v-card` with `MagicButton` header/footer actions, supporting four responsive modal widths, Escape/backdrop dismissal guards, scrollable body regions, and two-way `v-model` / `v-model:open` state.',
      },
    },
  },
  argTypes: {
    title: {
      control: 'text',
      description: 'Primary modal heading rendered in the dialog header (also fallback `aria-label`).',
      table: { category: 'Content' },
    },
    subtitle: {
      control: 'text',
      description: 'Optional secondary caption rendered beneath `title`.',
      table: { category: 'Content' },
    },
    content: {
      control: 'text',
      description: 'Body copy rendered inside `v-card-text` above any projected default slot.',
      table: { category: 'Content' },
    },
    actions: {
      control: 'object',
      description: 'Ordered array of `DialogActionItem` buttons rendered in the dialog footer.',
      table: { category: 'Content' },
    },
    showCloseButton: {
      control: 'boolean',
      description: 'Displays the top-right close icon button when `dismissible` is `true`.',
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg', 'fullscreen'],
      description: 'Modal width preset (`sm`=400px, `md`=560px, `lg`=800px, or `fullscreen`).',
      table: { category: 'Layout' },
    },
    scrollable: {
      control: 'boolean',
      description: 'Fixes header/footer while making `v-card-text` independently scrollable.',
      table: { category: 'Layout' },
    },
    alignActions: {
      control: 'select',
      options: ['start', 'end'],
      description: 'Horizontal alignment of footer action buttons.',
      table: { category: 'Layout' },
    },
    open: {
      control: 'boolean',
      description: 'Controlled visibility flag (`v-model:open`).',
      table: { category: 'State' },
    },
    modelValue: {
      control: 'boolean',
      description: 'Two-way `v-model` alias for `open`.',
      table: { category: 'State' },
    },
    dismissible: {
      control: 'boolean',
      description: 'Master toggle allowing the user to dismiss the modal via close button, Escape, or backdrop.',
      table: { category: 'Behavior' },
    },
    closeOnBackdropClick: {
      control: 'boolean',
      description: 'Closes the modal when clicking the scrim outside the dialog card.',
      table: { category: 'Behavior' },
    },
    closeOnEscape: {
      control: 'boolean',
      description: 'Closes the modal when pressing the `Escape` key.',
      table: { category: 'Behavior' },
    },
    id: {
      control: 'text',
      description: 'Optional DOM element `id`.',
      table: { category: 'Accessibility' },
    },
    testId: {
      control: 'text',
      description: 'Deterministic `data-testid` selector.',
      table: { category: 'Accessibility' },
    },
    ariaLabel: {
      control: 'text',
      description: 'Explicit `aria-label` override for the dialog role.',
      table: { category: 'Accessibility' },
    },
    onClose: {
      action: 'close',
      description: 'Emitted when the dialog closes.',
      table: { category: 'Events' },
    },
    onActionClick: {
      action: 'actionClick',
      description: 'Emitted with the clicked `DialogActionItem` when a footer button is activated.',
      table: { category: 'Events' },
    },
    'onUpdate:open': {
      action: 'update:open',
      description: 'Emitted to synchronize `v-model:open`.',
      table: { category: 'Events' },
    },
    'onUpdate:modelValue': {
      action: 'update:modelValue',
      description: 'Emitted to synchronize standard `v-model`.',
      table: { category: 'Events' },
    },
    default: {
      control: false,
      description: 'Custom body content projected inside `v-card-text`.',
      table: { category: 'Slots' },
    },
    footer: {
      control: false,
      description: 'Custom footer action bar replacing the default `actions` button list.',
      table: { category: 'Slots' },
    },
  },
  args: {
    title: 'Confirm Action',
    subtitle: 'Review details before proceeding',
    content: 'This dialog composes VDialog and MagicButton.',
    size: 'md',
    open: false,
    dismissible: true,
    closeOnBackdropClick: true,
    closeOnEscape: true,
    showCloseButton: true,
    scrollable: false,
    alignActions: 'end',
    actions: [
      { id: 'cancel', label: 'Cancel', variant: 'text', color: 'neutral' },
      { id: 'confirm', label: 'Confirm', variant: 'filled', color: 'primary' },
    ],
    onClose: fn(),
    onActionClick: fn(),
    'onUpdate:open': fn(),
    'onUpdate:modelValue': fn(),
  },
  render: (args) => ({
    components: { MagicDialog, MagicButton },
    setup: () => {
      const open = ref(Boolean(args.open));
      return { args, open };
    },
    template: `
      <div>
        <MagicButton label="Open Dialog" @click="open = true" />
        <MagicDialog v-bind="args" v-model:open="open" />
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Interactive playground opening the teleported `v-dialog` via trigger button and asserting body content.
 */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Open Dialog' }));
    const body = within(document.body);
    await expect(await body.findByText('Confirm Action')).toBeInTheDocument();
  },
};

/**
 * Side-by-side trigger buttons for standard confirmation, destructive warning, and start-aligned dialogs
 * (kept `open: false` initially so modal backdrops never collide).
 */
export const Variants: Story = {
  render: () => ({
    components: { MagicDialog, MagicButton },
    setup() {
      const confirmOpen = ref(false);
      const destructiveOpen = ref(false);
      const startAlignedOpen = ref(false);
      return { confirmOpen, destructiveOpen, startAlignedOpen };
    },
    template: `
      <div class="d-flex flex-wrap ga-3 align-center">
        <MagicButton label="Standard Confirmation" variant="filled" @click="confirmOpen = true" />
        <MagicButton label="Destructive Dialog" variant="tonal" color="error" leading-icon="delete-outline" @click="destructiveOpen = true" />
        <MagicButton label="Start-Aligned Actions" variant="outlined" color="secondary" @click="startAlignedOpen = true" />

        <MagicDialog
          v-model:open="confirmOpen"
          title="Publish Release v2.4"
          subtitle="Standard end-aligned confirmation"
          content="All unit and visual regression checks have passed."
          :actions="[
            { id: 'cancel', label: 'Cancel', variant: 'text', color: 'neutral' },
            { id: 'publish', label: 'Publish', variant: 'filled', color: 'primary' },
          ]"
          @action-click="confirmOpen = false"
        />
        <MagicDialog
          v-model:open="destructiveOpen"
          title="Delete Environment?"
          subtitle="Irreversible operation"
          content="Deleting staging-eu-west will terminate all ephemeral preview containers."
          :actions="[
            { id: 'keep', label: 'Keep Environment', variant: 'outlined', color: 'neutral' },
            { id: 'delete', label: 'Delete Permanently', variant: 'filled', color: 'error', icon: 'alert-outline' },
          ]"
          @action-click="destructiveOpen = false"
        />
        <MagicDialog
          v-model:open="startAlignedOpen"
          title="Start-Aligned Footer"
          content="Footer actions align to the leading edge when alignActions is 'start'."
          align-actions="start"
          :actions="[
            { id: 'apply', label: 'Apply Policy', variant: 'tonal', color: 'secondary' },
            { id: 'dismiss', label: 'Dismiss', variant: 'text', color: 'neutral' },
          ]"
          @action-click="startAlignedOpen = false"
        />
      </div>
    `,
  }),
};

/**
 * Showcases trigger launchers for all 4 `DialogSize` presets (`sm`, `md`, `lg`, `fullscreen`) and semantic action colors.
 */
export const SizesAndColors: Story = {
  render: () => ({
    components: { MagicDialog, MagicButton },
    setup() {
      const smOpen = ref(false);
      const mdOpen = ref(false);
      const lgOpen = ref(false);
      const fullOpen = ref(false);
      return { smOpen, mdOpen, lgOpen, fullOpen };
    },
    template: `
      <div class="d-flex flex-wrap ga-3 align-center">
        <MagicButton label="Small (400px)" size="sm" color="primary" variant="tonal" @click="smOpen = true" />
        <MagicButton label="Medium (560px)" size="sm" color="secondary" variant="tonal" @click="mdOpen = true" />
        <MagicButton label="Large (800px)" size="sm" color="tertiary" variant="tonal" @click="lgOpen = true" />
        <MagicButton label="Fullscreen" size="sm" color="warning" variant="outlined" @click="fullOpen = true" />

        <MagicDialog v-model:open="smOpen" size="sm" title="Small Dialog (400px)" content="Compact prompt for quick binary decisions." :actions="[{ id: 'ok', label: 'Got It', variant: 'filled', color: 'primary' }]" @action-click="smOpen = false" />
        <MagicDialog v-model:open="mdOpen" size="md" title="Medium Dialog (560px)" content="Balanced width for standard workflows." :actions="[{ id: 'ok', label: 'Continue', variant: 'filled', color: 'secondary' }]" @action-click="mdOpen = false" />
        <MagicDialog v-model:open="lgOpen" size="lg" title="Large Dialog (800px)" content="Wide modal container suited for multi-column summaries." :actions="[{ id: 'ok', label: 'Done', variant: 'filled', color: 'tertiary' }]" @action-click="lgOpen = false" />
        <MagicDialog v-model:open="fullOpen" size="fullscreen" title="Fullscreen Dialog" subtitle="Edge-to-edge immersive modal" content="Ideal for mobile viewports or complex configuration wizards." :actions="[{ id: 'close', label: 'Exit Fullscreen', variant: 'filled', color: 'warning' }]" @action-click="fullOpen = false" />
      </div>
    `,
  }),
};

/**
 * Stateful approval workflow tracking open/close lifecycle and recording the user's selected footer action.
 */
export const InteractiveStates: Story = {
  render: () => ({
    components: { MagicDialog, MagicButton },
    setup() {
      const open = ref(false);
      const decision = ref('Pending review');
      const onAction = (action: DialogActionItem) => {
        decision.value = action.id === 'approve' ? 'Approved' : 'Rejected';
        open.value = false;
      };
      return { open, decision, onAction };
    },
    template: `
      <div class="d-flex flex-wrap ga-3 align-center">
        <MagicButton label="Review Change Request" leading-icon="clipboard-check-outline" @click="open = true" />
        <span class="text-caption text-medium-emphasis">Outcome: {{ decision }}</span>
        <MagicDialog
          v-model:open="open"
          title="Approve Production Rollout?"
          subtitle="Canary metrics healthy for 30 minutes"
          content="Select Approve to promote traffic to 100%, or Reject to roll back."
          :actions="[
            { id: 'reject', label: 'Reject', variant: 'outlined', color: 'error' },
            { id: 'approve', label: 'Approve', variant: 'filled', color: 'success', icon: 'check' },
          ]"
          @action-click="onAction"
        />
      </div>
    `,
  }),
};

/**
 * Showcases a persistent (`dismissible: false`) modal state with disabled in-flight actions.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    components: { MagicDialog, MagicButton },
    setup() {
      const open = ref(false);
      return { open };
    },
    template: `
      <div class="d-flex flex-wrap ga-3 align-center">
        <MagicButton label="Preview Persistent Saving Modal" variant="outlined" leading-icon="lock-outline" @click="open = true" />
        <MagicDialog
          v-model:open="open"
          title="Applying Schema Migration"
          subtitle="Do not close this window"
          content="Backdrop clicks and Escape are blocked while dismissible is false."
          :dismissible="false"
          :close-on-backdrop-click="false"
          :close-on-escape="false"
          :actions="[
            { id: 'wait', label: 'Saving...', variant: 'filled', disabled: true },
            { id: 'force-close', label: 'Cancel Preview', variant: 'text', color: 'neutral' },
          ]"
          @action-click="open = false"
        />
      </div>
    `,
  }),
};

/**
 * Exercises `scrollable` long legal copy and minimal header-only dialog configurations.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    components: { MagicDialog, MagicButton },
    setup() {
      const termsOpen = ref(false);
      const minimalOpen = ref(false);
      const longCopy = Array.from(
        { length: 6 },
        (_, i) =>
          `Section ${i + 1}: All workspace packages adhere to strict 4-domain boundary linting and deterministic visual baseline verification.`,
      ).join(' ');
      return { termsOpen, minimalOpen, longCopy };
    },
    template: `
      <div class="d-flex flex-wrap ga-3 align-center">
        <MagicButton label="Open Scrollable Terms" variant="tonal" @click="termsOpen = true" />
        <MagicButton label="Open Minimal Dialog" variant="outlined" @click="minimalOpen = true" />
        <MagicDialog
          v-model:open="termsOpen"
          size="sm"
          scrollable
          title="Scrollable Service Terms"
          subtitle="Fixed header & footer with scrollable body"
          :content="longCopy"
          :actions="[{ id: 'accept', label: 'Accept Terms', variant: 'filled', color: 'primary' }]"
          @action-click="termsOpen = false"
        />
        <MagicDialog
          v-model:open="minimalOpen"
          size="sm"
          title="Minimal Header-Only Dialog"
        />
      </div>
    `,
  }),
};

/**
 * Demonstrates projecting rich form controls via `#default` and a custom footer bar via `#footer`.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    components: { MagicDialog, MagicButton, MagicFormField, MagicTextInput },
    setup() {
      const open = ref(false);
      const email = ref('teammate@example.com');
      return { open, email };
    },
    template: `
      <div>
        <MagicButton label="Invite Collaborator" leading-icon="account-plus-outline" variant="tonal" @click="open = true" />
        <MagicDialog v-model:open="open" title="Invite Collaborator" subtitle="Custom default & #footer slots">
          <MagicFormField label="Work Email" hint="Receives an instant workspace invite" required>
            <MagicTextInput v-model="email" placeholder="name@company.com" />
          </MagicFormField>
          <template #footer>
            <div class="d-flex align-center justify-space-between w-100 px-2">
              <span class="text-caption text-medium-emphasis">Role: Maintainer</span>
              <div class="d-flex ga-2">
                <MagicButton label="Cancel" size="sm" variant="text" color="neutral" @click="open = false" />
                <MagicButton label="Send Invite" size="sm" variant="filled" leading-icon="send" @click="open = false" />
              </div>
            </div>
          </template>
        </MagicDialog>
      </div>
    `,
  }),
};

/**
 * Verifies dark-mode trigger buttons and dark surface dialog configuration with `open: false` by default.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    components: { MagicDialog, MagicButton },
    setup() {
      const primaryOpen = ref(false);
      const errorOpen = ref(false);
      return { primaryOpen, errorOpen };
    },
    template: `
      <div class="d-flex flex-wrap ga-3 align-center">
        <MagicButton label="Open Dark Dialog" color="primary" @click="primaryOpen = true" />
        <MagicButton label="Open Dark Destructive" color="error" variant="tonal" @click="errorOpen = true" />
        <MagicDialog
          v-model:open="primaryOpen"
          title="Dark Theme Confirmation"
          subtitle="Elevated dark surface"
          content="Verifies Material 3 dark surface elevation and typography contrast."
          :actions="[
            { id: 'cancel', label: 'Cancel', variant: 'text', color: 'neutral' },
            { id: 'ok', label: 'Confirm', variant: 'filled', color: 'primary' },
          ]"
          @action-click="primaryOpen = false"
        />
        <MagicDialog
          v-model:open="errorOpen"
          title="Revoke API Token"
          content="Connected CI runners using this token will lose access immediately."
          :actions="[
            { id: 'cancel', label: 'Keep', variant: 'outlined', color: 'neutral' },
            { id: 'revoke', label: 'Revoke', variant: 'filled', color: 'error' },
          ]"
          @action-click="errorOpen = false"
        />
      </div>
    `,
  }),
};
