<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';
  import type {
    AtomicSize,
    FormFieldAppearance,
    FormFieldMoleculeProps,
  } from '@mono-magic/atomic-design-interfaces';
  import { cn } from '../../theme';

  /**
   * Props for the `MagicFormField` Svelte 5 molecule component.
   *
   * Extends `FormFieldMoleculeProps` with native `HTMLDivElement` attributes, control state
   * flags (`required`, `disabled`, `controlId`), and Svelte 5 `Snippet` slots (`prefixSlot`,
   * `suffixSlot`, `children`).
   */
  export interface MagicFormFieldProps
    extends FormFieldMoleculeProps,
      Omit<HTMLAttributes<HTMLDivElement>, 'id'> {
    /** Appends a visual `*` required indicator to `label` unless `hideRequiredMarker` is set. */
    required?: boolean;
    /** Dims the field container (`opacity-60`) when the wrapped control is disabled. */
    disabled?: boolean;
    /** Explicit `id` bound to `<label for={controlId}>` and subscript description IDs. */
    controlId?: string;
    /** Optional Svelte 5 `Snippet` rendered before the input control inside the field shell. */
    prefixSlot?: Snippet;
    /** Optional Svelte 5 `Snippet` rendered after the input control inside the field shell. */
    suffixSlot?: Snippet;
    /** Primary Svelte 5 `Snippet` rendering the interactive form control (`<input>`, `<select>`, etc.). */
    children?: Snippet;
  }

  let {
    id,
    testId = 'magic-form-field',
    ariaLabel,
    class: classProp,
    label,
    hint,
    errorText,
    appearance = 'outlined',
    size = 'md',
    floatLabel = 'auto',
    subscriptSizing = 'fixed',
    hideRequiredMarker = false,
    required = false,
    disabled = false,
    controlId,
    prefixSlot,
    suffixSlot,
    children,
    ...restProps
  }: MagicFormFieldProps = $props();

  const resolvedControlId = $derived(controlId ?? `${testId}-control`);
  const descriptionId = $derived(`${resolvedControlId}-description`);
  const hasError = $derived(Boolean(errorText && errorText.length > 0));

  const SIZE_CLASSES: Readonly<Record<AtomicSize, string>> = {
    xs: 'px-2.5 py-1 text-xs',
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-3.5 py-2 text-sm',
    lg: 'px-4 py-2.5 text-base',
    xl: 'px-5 py-3 text-lg',
  };

  const APPEARANCE_CLASSES: Readonly<Record<FormFieldAppearance, string>> = {
    outlined: 'rounded-lg border bg-white dark:bg-slate-900',
    filled: 'rounded-t-lg border-b-2 bg-slate-100 dark:bg-slate-800/80',
  };
</script>

<div
  {id}
  data-testid={testId}
  data-appearance={appearance}
  data-size={size}
  data-float-label={floatLabel}
  data-subscript-sizing={subscriptSizing}
  data-invalid={hasError ? 'true' : 'false'}
  aria-label={ariaLabel}
  class={cn('magic-form-field flex w-full flex-col gap-1.5', disabled && 'opacity-60', classProp as string | undefined)}
  {...restProps}
>
  {#if label}
    <label
      for={resolvedControlId}
      data-testid={`${testId}-label`}
      class={cn(
        'text-sm font-medium',
        hasError ? 'text-magic-error' : 'text-slate-700 dark:text-slate-200',
      )}
    >
      {label}
      {#if required && !hideRequiredMarker}
        <span class="ml-0.5 text-magic-error" aria-hidden="true">*</span>
      {/if}
    </label>
  {/if}

  <div
    class={cn(
      'flex items-center gap-2 transition-colors focus-within:ring-2',
      APPEARANCE_CLASSES[appearance as FormFieldAppearance],
      SIZE_CLASSES[size as AtomicSize],
      hasError
        ? 'border-magic-error focus-within:ring-magic-error/30'
        : 'border-slate-300 dark:border-slate-700 focus-within:border-magic-primary focus-within:ring-magic-primary/30',
    )}
    data-testid={`${testId}-shell`}
  >
    {#if prefixSlot}
      <span class="shrink-0 text-slate-500" data-testid={`${testId}-prefix`}>
        {@render prefixSlot()}
      </span>
    {/if}

    <div class="min-w-0 flex-1" data-testid={`${testId}-control`}>
      {#if children}
        {@render children()}
      {/if}
    </div>

    {#if suffixSlot}
      <span class="shrink-0 text-slate-500" data-testid={`${testId}-suffix`}>
        {@render suffixSlot()}
      </span>
    {/if}
  </div>

  {#if hasError}
    <p
      id={descriptionId}
      role="alert"
      data-testid={`${testId}-error`}
      class="text-xs text-magic-error"
    >
      {errorText}
    </p>
  {:else if hint}
    <p
      id={descriptionId}
      data-testid={`${testId}-hint`}
      class="text-xs text-slate-500 dark:text-slate-400"
    >
      {hint}
    </p>
  {:else if subscriptSizing === 'fixed'}
    <span class="h-4" aria-hidden="true"></span>
  {/if}
</div>
