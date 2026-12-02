<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import type {
  AuthFormOrganismProps,
  MagicAuthFormErrors,
  MagicAuthFormMode,
  MagicAuthFormValues,
  MagicAuthOAuthProvider,
  TabItem,
} from '@mono-magic/atomic-design-interfaces';
import MagicButton from '../../atoms/button/MagicButton.vue';
import MagicCheckBox from '../../atoms/check-box/MagicCheckBox.vue';
import MagicProgressIndicator from '../../atoms/progress-indicator/MagicProgressIndicator.vue';
import MagicTextInput from '../../atoms/text-input/MagicTextInput.vue';
import MagicAlert from '../../molecules/alert/MagicAlert.vue';
import MagicCard from '../../molecules/card/MagicCard.vue';
import MagicFormField from '../../molecules/form-field/MagicFormField.vue';
import MagicTabs from '../../molecules/tabs/MagicTabs.vue';
import { mapColorIntentToVuetify, normalizeMdiIcon } from '../../theme';

export type {
  MagicAuthFormErrors,
  MagicAuthFormMode,
  MagicAuthFormValues,
  MagicAuthOAuthProvider,
};

/**
 * Vue 3 / Vuetify 3 props for {@link MagicAuthForm}, extending {@link AuthFormOrganismProps}.
 */
export type MagicAuthFormProps = AuthFormOrganismProps;

const MODE_LABELS: Record<MagicAuthFormMode, string> = {
  'sign-in': 'Sign In',
  'sign-up': 'Sign Up',
  'forgot-password': 'Reset Password',
};

const DEFAULT_TITLES: Record<MagicAuthFormMode, string> = {
  'sign-in': 'Welcome back',
  'sign-up': 'Create your account',
  'forgot-password': 'Reset your password',
};

const DEFAULT_SUBMIT_LABELS: Record<MagicAuthFormMode, string> = {
  'sign-in': 'Sign In',
  'sign-up': 'Create Account',
  'forgot-password': 'Send Reset Link',
};

const OAUTH_DEFAULT_ICONS: Record<string, string> = {
  google: 'account_circle',
  github: 'code',
  apple: 'phone_iphone',
  microsoft: 'window',
};

function normalizeValues(
  values?: Partial<MagicAuthFormValues>,
): MagicAuthFormValues {
  return {
    email: '',
    ...values,
  };
}

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<MagicAuthFormProps>(), {
  ariaLabel: 'Authentication form',
  mode: undefined,
  defaultMode: 'sign-in',
  availableModes: () => ['sign-in', 'sign-up', 'forgot-password'],
  statusSeverity: 'info',
  oauthProviders: () => [],
  showRememberMe: true,
  showTermsCheckbox: true,
  showPasswordToggle: true,
  termsLabel: 'I agree to the Terms of Service and Privacy Policy',
  elevated: true,
  color: 'primary',
  size: 'md',
  disabled: false,
  loading: false,
  readOnly: false,
});

const emit = defineEmits<{
  /** Emitted when the active authentication mode changes (`v-model:mode`). */
  'update:mode': [mode: MagicAuthFormMode];
  /** Emitted whenever form field values change (`v-model:values`). */
  'update:values': [values: MagicAuthFormValues];
  /** Emitted when the form is submitted with normalized values and active mode. */
  submit: [values: MagicAuthFormValues, mode: MagicAuthFormMode];
  /** Emitted when an enabled OAuth provider button is clicked. */
  oauthClick: [provider: MagicAuthOAuthProvider];
  /** Emitted when the Forgot Password link is clicked. */
  forgotPasswordClick: [];
}>();

const internalMode = ref<MagicAuthFormMode>(props.mode ?? props.defaultMode);
watch(
  () => props.mode,
  (next) => {
    if (next !== undefined) {
      internalMode.value = next;
    }
  },
);

const internalValues = ref<MagicAuthFormValues>(normalizeValues(props.values));
watch(
  () => props.values,
  (next) => {
    if (next !== undefined) {
      internalValues.value = normalizeValues(next);
    }
  },
  { deep: true },
);

const showPassword = ref(false);
const showConfirmPassword = ref(false);

const currentMode = computed<MagicAuthFormMode>(
  () => props.mode ?? internalMode.value,
);
const currentValues = computed<MagicAuthFormValues>(() =>
  props.values !== undefined
    ? normalizeValues(props.values)
    : internalValues.value,
);
const isFormDisabled = computed(() => props.disabled || props.loading);

const modeTabs = computed<TabItem[]>(() =>
  props.availableModes.map((m) => ({
    id: m,
    label: MODE_LABELS[m],
    disabled: isFormDisabled.value,
  })),
);

const resolvedTitle = computed(
  () => props.title ?? DEFAULT_TITLES[currentMode.value],
);
const resolvedSubmitLabel = computed(
  () => props.submitLabel ?? DEFAULT_SUBMIT_LABELS[currentMode.value],
);

function setMode(next: MagicAuthFormMode) {
  if (isFormDisabled.value) {
    return;
  }
  if (props.mode === undefined) {
    internalMode.value = next;
  }
  props.onModeChange?.(next);
  emit('update:mode', next);
}

function updateField<K extends keyof MagicAuthFormValues>(
  field: K,
  value: MagicAuthFormValues[K],
) {
  if (isFormDisabled.value || props.readOnly) {
    return;
  }
  const next = normalizeValues({
    ...currentValues.value,
    [field]: value,
  });
  if (props.values === undefined) {
    internalValues.value = next;
  }
  props.onValuesChange?.(next);
  emit('update:values', next);
}

function handleFormSubmit() {
  if (isFormDisabled.value || props.readOnly) {
    return;
  }
  const normalized = normalizeValues(currentValues.value);
  props.onSubmit?.(normalized, currentMode.value);
  emit('submit', normalized, currentMode.value);
}

function handleForgotPassword() {
  if (isFormDisabled.value) {
    return;
  }
  props.onForgotPasswordClick?.();
  emit('forgotPasswordClick');
  if (!props.onForgotPasswordClick && props.availableModes.includes('forgot-password')) {
    setMode('forgot-password');
  }
}

function handleOAuth(provider: MagicAuthOAuthProvider) {
  if (isFormDisabled.value || provider.disabled) {
    return;
  }
  props.onOAuthClick?.(provider);
  emit('oauthClick', provider);
}
</script>

<template>
  <MagicCard
    v-bind="$attrs"
    :id="id"
    :test-id="testId"
    :aria-label="ariaLabel"
    :appearance="elevated ? 'raised' : 'outlined'"
    class="magic-auth-form"
  >
    <div class="d-flex flex-column ga-4 pa-2" :aria-busy="loading || undefined">
      <MagicProgressIndicator
        v-if="loading"
        type="bar"
        mode="indeterminate"
        :color="color"
        size="xs"
      />

      <div class="d-flex flex-column align-center text-center ga-1">
        <slot name="logo">
          <v-icon
            v-if="typeof logo === 'string'"
            :icon="normalizeMdiIcon(logo)"
            :color="mapColorIntentToVuetify(color)"
            size="28"
          />
        </slot>
        <h2 class="text-h5 font-weight-bold">{{ resolvedTitle }}</h2>
        <p v-if="subtitle" class="text-body-2 text-medium-emphasis ma-0">
          {{ subtitle }}
        </p>
      </div>

      <MagicTabs
        v-if="availableModes.length > 1"
        :items="modeTabs"
        :active-tab-id="currentMode"
        :color="color"
        :size="size"
        variant="primary"
        @change="(tabId) => setMode(tabId as MagicAuthFormMode)"
      />

      <MagicAlert
        v-if="errors?.form"
        severity="error"
        :message="errors.form"
        :test-id="testId ? `${testId}-form-error` : undefined"
      />

      <MagicAlert
        v-if="statusMessage"
        :severity="statusSeverity"
        :message="statusMessage"
        :test-id="testId ? `${testId}-status-alert` : undefined"
      />

      <form
        novalidate
        :aria-label="ariaLabel"
        class="d-flex flex-column ga-3"
        @submit.prevent="handleFormSubmit"
      >
        <MagicFormField
          v-if="currentMode === 'sign-up'"
          label="Full Name"
          required
          :error-text="errors?.fullName"
        >
          <MagicTextInput
            label=""
            type="text"
            placeholder="Ada Lovelace"
            :value="currentValues.fullName ?? ''"
            :read-only="readOnly"
            :disabled="isFormDisabled"
            :size="size"
            :test-id="testId ? `${testId}-full-name` : undefined"
            @update:model-value="(val) => updateField('fullName', String(val ?? ''))"
          />
        </MagicFormField>

        <MagicFormField
          label="Email"
          required
          :error-text="errors?.email"
        >
          <MagicTextInput
            label=""
            type="email"
            placeholder="you@example.com"
            :value="currentValues.email"
            :read-only="readOnly"
            :disabled="isFormDisabled"
            :size="size"
            :test-id="testId ? `${testId}-email` : undefined"
            @update:model-value="(val) => updateField('email', String(val ?? ''))"
          />
        </MagicFormField>

        <MagicFormField
          v-if="currentMode !== 'forgot-password'"
          label="Password"
          required
          :error-text="errors?.password"
        >
          <div class="d-flex align-center ga-1">
            <div class="flex-grow-1">
              <MagicTextInput
                label=""
                :type="showPassword ? 'text' : 'password'"
                placeholder="Enter password"
                :value="currentValues.password ?? ''"
                :read-only="readOnly"
                :disabled="isFormDisabled"
                :size="size"
                :test-id="testId ? `${testId}-password` : undefined"
                @update:model-value="(val) => updateField('password', String(val ?? ''))"
              />
            </div>
            <MagicButton
              v-if="showPasswordToggle"
              kind="icon"
              variant="text"
              color="neutral"
              size="xs"
              :label="showPassword ? 'Hide password' : 'Show password'"
              :leading-icon="showPassword ? 'visibility_off' : 'visibility'"
              :aria-label="showPassword ? 'Hide password' : 'Show password'"
              :disabled="isFormDisabled"
              :test-id="testId ? `${testId}-password-toggle` : undefined"
              @click="showPassword = !showPassword"
            />
          </div>
        </MagicFormField>

        <MagicFormField
          v-if="currentMode === 'sign-up'"
          label="Confirm Password"
          required
          :error-text="errors?.confirmPassword"
        >
          <div class="d-flex align-center ga-1">
            <div class="flex-grow-1">
              <MagicTextInput
                label=""
                :type="showConfirmPassword ? 'text' : 'password'"
                placeholder="Confirm password"
                :value="currentValues.confirmPassword ?? ''"
                :read-only="readOnly"
                :disabled="isFormDisabled"
                :size="size"
                :test-id="testId ? `${testId}-confirm-password` : undefined"
                @update:model-value="
                  (val) => updateField('confirmPassword', String(val ?? ''))
                "
              />
            </div>
            <MagicButton
              v-if="showPasswordToggle"
              kind="icon"
              variant="text"
              color="neutral"
              size="xs"
              :label="showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'"
              :leading-icon="showConfirmPassword ? 'visibility_off' : 'visibility'"
              :aria-label="showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'"
              :disabled="isFormDisabled"
              @click="showConfirmPassword = !showConfirmPassword"
            />
          </div>
        </MagicFormField>

        <div
          v-if="currentMode === 'sign-in'"
          class="d-flex align-center justify-space-between flex-wrap ga-2"
        >
          <MagicCheckBox
            v-if="showRememberMe"
            label="Remember me"
            :checked="Boolean(currentValues.rememberMe)"
            :disabled="isFormDisabled || readOnly"
            :color="color"
            :size="size"
            @update:checked="(checked: boolean) => updateField('rememberMe', checked)"
          />
          <MagicButton
            variant="text"
            :color="color"
            size="sm"
            label="Forgot password?"
            :disabled="isFormDisabled"
            :test-id="testId ? `${testId}-forgot-link` : undefined"
            @click="handleForgotPassword"
          />
        </div>

        <div v-if="currentMode === 'sign-up' && showTermsCheckbox">
          <MagicCheckBox
            :label="termsLabel"
            :checked="Boolean(currentValues.acceptTerms)"
            :disabled="isFormDisabled || readOnly"
            :color="color"
            :size="size"
            @update:checked="(checked: boolean) => updateField('acceptTerms', checked)"
          />
          <div v-if="errors?.acceptTerms" role="alert" class="text-caption text-error mt-1">
            {{ errors.acceptTerms }}
          </div>
        </div>

        <MagicButton
          type="submit"
          variant="filled"
          :color="color"
          :size="size"
          full-width
          :label="resolvedSubmitLabel"
          :disabled="isFormDisabled || readOnly"
          :loading="loading"
          :test-id="testId ? `${testId}-submit` : undefined"
        />
      </form>

      <div
        v-if="oauthProviders.length > 0 && currentMode !== 'forgot-password'"
        class="d-flex flex-column ga-2"
      >
        <div class="d-flex align-center ga-2">
          <v-divider />
          <span class="text-caption text-medium-emphasis text-no-wrap">
            Or continue with
          </span>
          <v-divider />
        </div>
        <MagicButton
          v-for="provider in oauthProviders"
          :key="provider.id"
          variant="outlined"
          color="neutral"
          :size="size"
          full-width
          :label="provider.label"
          :leading-icon="provider.icon ?? OAUTH_DEFAULT_ICONS[provider.id] ?? 'login'"
          :disabled="isFormDisabled || Boolean(provider.disabled)"
          :test-id="testId ? `${testId}-oauth-${provider.id}` : undefined"
          @click="handleOAuth(provider)"
        />
      </div>

      <slot name="footer" />
    </div>
  </MagicCard>
</template>

<style scoped>
.magic-auth-form {
  width: 100%;
  max-width: 440px;
}
</style>
