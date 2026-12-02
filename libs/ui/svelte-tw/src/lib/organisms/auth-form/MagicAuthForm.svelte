<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';
  import type {
    AuthFormOrganismProps,
    MagicAuthFormErrors,
    MagicAuthFormMode,
    MagicAuthFormValues,
    MagicAuthOAuthProvider,
    TabItem,
  } from '@mono-magic/atomic-design-interfaces';
  import {
    MagicButton,
    MagicCheckBox,
    MagicProgressIndicator,
    MagicTextInput,
  } from '../../atoms';
  import MagicAlert from '../../molecules/alert/MagicAlert.svelte';
  import MagicCard from '../../molecules/card/MagicCard.svelte';
  import MagicFormField from '../../molecules/form-field/MagicFormField.svelte';
  import MagicTabs from '../../molecules/tabs/MagicTabs.svelte';
  import { cn } from '../../theme';

  export type {
    MagicAuthFormErrors,
    MagicAuthFormMode,
    MagicAuthFormValues,
    MagicAuthOAuthProvider,
  };

  /**
   * Props for the `MagicAuthForm` Svelte 5 organism component, extending
   * {@link AuthFormOrganismProps} with Svelte 5 `Snippet` slots (`logoSlot`,
   * `footerSlot`) and native `<div>` attributes.
   */
  export interface MagicAuthFormProps
    extends AuthFormOrganismProps,
      Omit<HTMLAttributes<HTMLDivElement>, 'id' | 'color' | 'title' | 'onsubmit'> {
    /** Optional Svelte 5 `Snippet` overriding `logo`. */
    logoSlot?: Snippet;
    /** Optional Svelte 5 `Snippet` rendered beneath the form. */
    footerSlot?: Snippet;
  }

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

  function normalizeValues(
    values?: Partial<MagicAuthFormValues>,
  ): MagicAuthFormValues {
    return {
      email: '',
      ...values,
    };
  }

  let {
    id,
    testId = 'magic-auth-form',
    ariaLabel = 'Authentication form',
    class: classProp,
    mode = $bindable<MagicAuthFormMode | undefined>(undefined),
    defaultMode = 'sign-in',
    availableModes = ['sign-in', 'sign-up', 'forgot-password'],
    title,
    subtitle,
    logo,
    values,
    errors,
    statusMessage,
    statusSeverity = 'info',
    oauthProviders = [],
    showRememberMe = true,
    showTermsCheckbox = true,
    showPasswordToggle = true,
    submitLabel,
    termsLabel = 'I agree to the Terms of Service and Privacy Policy',
    elevated = true,
    color = 'primary',
    size = 'md',
    disabled = false,
    loading = false,
    readOnly = false,
    onModeChange,
    onValuesChange,
    onSubmit,
    onOAuthClick,
    onForgotPasswordClick,
    logoSlot,
    footerSlot,
    ...restProps
  }: MagicAuthFormProps = $props();

  let internalMode = $state<MagicAuthFormMode>(defaultMode);
  let internalValues = $state<MagicAuthFormValues>(normalizeValues(values));
  let showPassword = $state(false);
  let showConfirmPassword = $state(false);

  const currentMode = $derived<MagicAuthFormMode>(
    mode !== undefined ? mode : internalMode,
  );
  const currentValues = $derived<MagicAuthFormValues>(
    values !== undefined ? normalizeValues(values) : internalValues,
  );
  const isFormDisabled = $derived(disabled || loading);

  const modeTabs = $derived<TabItem[]>(
    availableModes.map((m) => ({
      id: m,
      label: MODE_LABELS[m],
      disabled: isFormDisabled,
    })),
  );

  const resolvedTitle = $derived(title ?? DEFAULT_TITLES[currentMode]);
  const resolvedSubmitLabel = $derived(
    submitLabel ?? DEFAULT_SUBMIT_LABELS[currentMode],
  );

  function setMode(next: MagicAuthFormMode) {
    if (isFormDisabled) return;
    if (mode === undefined) {
      internalMode = next;
    } else {
      mode = next;
    }
    onModeChange?.(next);
  }

  function updateField<K extends keyof MagicAuthFormValues>(
    field: K,
    nextVal: MagicAuthFormValues[K],
  ) {
    if (isFormDisabled || readOnly) return;
    const next = normalizeValues({
      ...currentValues,
      [field]: nextVal,
    });
    if (values === undefined) {
      internalValues = next;
    }
    onValuesChange?.(next);
  }

  function handleFormSubmit(event: SubmitEvent) {
    event.preventDefault();
    if (isFormDisabled || readOnly) return;
    onSubmit?.(normalizeValues(currentValues), currentMode);
  }

  function handleForgotPassword() {
    if (isFormDisabled) return;
    if (onForgotPasswordClick) {
      onForgotPasswordClick();
    } else if (availableModes.includes('forgot-password')) {
      setMode('forgot-password');
    }
  }
</script>

<MagicCard
  {id}
  {testId}
  {ariaLabel}
  appearance={elevated ? 'raised' : 'outlined'}
  class={cn('magic-auth-form w-full max-w-md', classProp)}
  {...restProps}
>
  <div class="flex flex-col gap-4" aria-busy={loading || undefined}>
    {#if loading}
      <MagicProgressIndicator
        type="bar"
        mode="indeterminate"
        {color}
        size="xs"
      />
    {/if}

    <div class="flex flex-col items-center gap-1 text-center">
      {#if logoSlot}
        {@render logoSlot()}
      {:else if typeof logo === 'string'}
        <span class="text-2xl" aria-hidden="true">{logo}</span>
      {/if}
      <h2 class="text-xl font-bold text-slate-900 dark:text-slate-100">
        {resolvedTitle}
      </h2>
      {#if subtitle}
        <p class="m-0 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
      {/if}
    </div>

    {#if availableModes.length > 1}
      <MagicTabs
        items={modeTabs}
        activeTabId={currentMode}
        {color}
        {size}
        variant="primary"
        ontabchange={(tabId) => setMode(tabId as MagicAuthFormMode)}
      />
    {/if}

    {#if errors?.form}
      <MagicAlert
        severity="error"
        message={errors.form}
        testId={`${testId}-form-error`}
      />
    {/if}

    {#if statusMessage}
      <MagicAlert
        severity={statusSeverity}
        message={statusMessage}
        testId={`${testId}-status-alert`}
      />
    {/if}

    <form
      novalidate
      aria-label={ariaLabel}
      class="flex flex-col gap-3"
      onsubmit={handleFormSubmit}
    >
      {#if currentMode === 'sign-up'}
        <MagicFormField
          label="Full Name"
          required
          disabled={isFormDisabled}
          errorText={errors?.fullName}
        >
          <MagicTextInput
            label=""
            type="text"
            placeholder="Ada Lovelace"
            value={currentValues.fullName ?? ''}
            {readOnly}
            disabled={isFormDisabled}
            {size}
            testId={`${testId}-full-name`}
            oninput={(val) => updateField('fullName', val)}
          />
        </MagicFormField>
      {/if}

      <MagicFormField
        label="Email"
        required
        disabled={isFormDisabled}
        errorText={errors?.email}
      >
        <MagicTextInput
          label=""
          type="email"
          placeholder="you@example.com"
          value={currentValues.email}
          {readOnly}
          disabled={isFormDisabled}
          {size}
          testId={`${testId}-email`}
          oninput={(val) => updateField('email', val)}
        />
      </MagicFormField>

      {#if currentMode !== 'forgot-password'}
        <MagicFormField
          label="Password"
          required
          disabled={isFormDisabled}
          errorText={errors?.password}
        >
          <div class="flex items-center gap-1">
            <div class="flex-1">
              <MagicTextInput
                label=""
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter password"
                value={currentValues.password ?? ''}
                {readOnly}
                disabled={isFormDisabled}
                {size}
                testId={`${testId}-password`}
                oninput={(val) => updateField('password', val)}
              />
            </div>
            {#if showPasswordToggle}
              <MagicButton
                kind="icon"
                variant="text"
                color="neutral"
                size="xs"
                label={showPassword ? 'Hide password' : 'Show password'}
                leadingIcon={showPassword ? '🙈' : '👁'}
                ariaLabel={showPassword ? 'Hide password' : 'Show password'}
                disabled={isFormDisabled}
                testId={`${testId}-password-toggle`}
                onclick={() => (showPassword = !showPassword)}
              />
            {/if}
          </div>
        </MagicFormField>
      {/if}

      {#if currentMode === 'sign-up'}
        <MagicFormField
          label="Confirm Password"
          required
          disabled={isFormDisabled}
          errorText={errors?.confirmPassword}
        >
          <div class="flex items-center gap-1">
            <div class="flex-1">
              <MagicTextInput
                label=""
                type={showConfirmPassword ? 'text' : 'password'}
                placeholder="Confirm password"
                value={currentValues.confirmPassword ?? ''}
                {readOnly}
                disabled={isFormDisabled}
                {size}
                testId={`${testId}-confirm-password`}
                oninput={(val) => updateField('confirmPassword', val)}
              />
            </div>
            {#if showPasswordToggle}
              <MagicButton
                kind="icon"
                variant="text"
                color="neutral"
                size="xs"
                label={showConfirmPassword
                  ? 'Hide confirm password'
                  : 'Show confirm password'}
                leadingIcon={showConfirmPassword ? '🙈' : '👁'}
                ariaLabel={showConfirmPassword
                  ? 'Hide confirm password'
                  : 'Show confirm password'}
                disabled={isFormDisabled}
                onclick={() => (showConfirmPassword = !showConfirmPassword)}
              />
            {/if}
          </div>
        </MagicFormField>
      {/if}

      {#if currentMode === 'sign-in'}
        <div class="flex flex-wrap items-center justify-between gap-2">
          {#if showRememberMe}
            <MagicCheckBox
              label="Remember me"
              checked={Boolean(currentValues.rememberMe)}
              disabled={isFormDisabled || readOnly}
              {color}
              {size}
              onchange={(checked) => updateField('rememberMe', checked)}
            />
          {/if}
          <MagicButton
            variant="text"
            {color}
            size="sm"
            label="Forgot password?"
            disabled={isFormDisabled}
            testId={`${testId}-forgot-link`}
            onclick={handleForgotPassword}
          />
        </div>
      {/if}

      {#if currentMode === 'sign-up' && showTermsCheckbox}
        <div>
          <MagicCheckBox
            label={termsLabel}
            checked={Boolean(currentValues.acceptTerms)}
            disabled={isFormDisabled || readOnly}
            {color}
            {size}
            onchange={(checked) => updateField('acceptTerms', checked)}
          />
          {#if errors?.acceptTerms}
            <div role="alert" class="mt-1 text-xs text-red-600 dark:text-red-400">
              {errors.acceptTerms}
            </div>
          {/if}
        </div>
      {/if}

      <MagicButton
        type="submit"
        variant="filled"
        {color}
        {size}
        fullWidth
        label={resolvedSubmitLabel}
        disabled={isFormDisabled || readOnly}
        {loading}
        testId={`${testId}-submit`}
      />
    </form>

    {#if oauthProviders.length > 0 && currentMode !== 'forgot-password'}
      <div class="flex flex-col gap-2">
        <div class="flex items-center gap-2">
          <div class="h-px flex-1 bg-slate-200 dark:bg-slate-700"></div>
          <span class="text-xs text-slate-500 dark:text-slate-400">
            Or continue with
          </span>
          <div class="h-px flex-1 bg-slate-200 dark:bg-slate-700"></div>
        </div>
        {#each oauthProviders as provider (provider.id)}
          <MagicButton
            variant="outlined"
            color="neutral"
            {size}
            fullWidth
            label={provider.label}
            leadingIcon={provider.icon}
            disabled={isFormDisabled || Boolean(provider.disabled)}
            testId={`${testId}-oauth-${provider.id}`}
            onclick={() => {
              if (!isFormDisabled && !provider.disabled) {
                onOAuthClick?.(provider);
              }
            }}
          />
        {/each}
      </div>
    {/if}

    {#if footerSlot}
      <div>{@render footerSlot()}</div>
    {/if}
  </div>
</MagicCard>
