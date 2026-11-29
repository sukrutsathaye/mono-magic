<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements';
  import type {
    SelectMoleculeProps,
    SelectOption,
  } from '@mono-magic/atomic-design-interfaces';
  import MagicFormField from '../form-field/MagicFormField.svelte';
  import { cn } from '../../theme';

  /**
   * Props for the `MagicSelect` single- and multi-select combobox molecule.
   *
   * Composes `MagicFormField` with an accessible `role="combobox"` trigger and
   * `role="listbox"` floating panel supporting Svelte 5 bindable `value` state.
   */
  export interface MagicSelectProps<T = string | number>
    extends SelectMoleculeProps<T>,
      Omit<HTMLAttributes<HTMLDivElement>, 'id' | 'placeholder' | 'onchange'> {
    /** Callback invoked with the selected value (or value array when `multiple` is true). */
    onchange?: (value: T | readonly T[] | null) => void;
  }

  let {
    id,
    testId = 'magic-select',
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
    options = [],
    optionGroups = [],
    value = $bindable<string | number | readonly (string | number)[] | null>(null),
    placeholder = 'Select an option',
    multiple = false,
    required = false,
    disabled = false,
    disableRipple = false,
    customTriggerSummary = false,
    panelClass,
    onchange,
    ...restProps
  }: MagicSelectProps = $props();

  let open = $state(false);
  const controlId = $derived(id ?? `${testId}-trigger`);

  const allOptions = $derived.by(() => {
    const flat: SelectOption[] = [...options];
    for (const group of optionGroups) {
      flat.push(...group.options);
    }
    return flat;
  });

  const selectedValues = $derived.by(() => {
    if (value === null || value === undefined) return [] as Array<string | number>;
    return Array.isArray(value) ? [...value] : [value as string | number];
  });

  const displayText = $derived.by(() => {
    if (selectedValues.length === 0) return placeholder;
    const labels = selectedValues
      .map((val) => allOptions.find((opt) => opt.value === val)?.label ?? String(val));
    if (customTriggerSummary && labels.length > 1) {
      return `${labels[0]} (+${labels.length - 1} more)`;
    }
    return labels.join(', ');
  });

  function isSelected(optValue: string | number): boolean {
    return selectedValues.includes(optValue);
  }

  function toggleOption(option: SelectOption): void {
    if (disabled || option.disabled) return;
    if (multiple) {
      const exists = selectedValues.includes(option.value);
      const next = exists
        ? selectedValues.filter((v) => v !== option.value)
        : [...selectedValues, option.value];
      value = next;
      onchange?.(next);
    } else {
      value = option.value;
      onchange?.(option.value);
      open = false;
    }
  }
</script>

<div
  class={cn('magic-select relative w-full', classProp as string | undefined)}
  data-testid={testId}
  data-disable-ripple={disableRipple ? 'true' : 'false'}
  {...restProps}
>
  <MagicFormField
    testId={`${testId}-field`}
    {label}
    {hint}
    {errorText}
    {appearance}
    {size}
    {floatLabel}
    {subscriptSizing}
    {hideRequiredMarker}
    {required}
    {disabled}
    {controlId}
  >
    <button
      id={controlId}
      type="button"
      role="combobox"
      aria-expanded={open}
      aria-controls={`${testId}-listbox`}
      aria-haspopup="listbox"
      aria-label={ariaLabel ?? label ?? placeholder}
      aria-required={required}
      {disabled}
      data-testid={`${testId}-trigger`}
      class="flex w-full items-center justify-between gap-2 bg-transparent text-left outline-none"
      onclick={() => {
        if (!disabled) open = !open;
      }}
    >
      <span class={cn(selectedValues.length === 0 && 'text-slate-400')}>
        {displayText}
      </span>
      <span aria-hidden="true" class="text-xs text-slate-500">▾</span>
    </button>
  </MagicFormField>

  {#if open}
    <div
      id={`${testId}-listbox`}
      role="listbox"
      aria-multiselectable={multiple}
      aria-label={ariaLabel ?? label ?? 'Options'}
      data-testid={`${testId}-listbox`}
      class={cn(
        'absolute left-0 right-0 z-40 mt-1 max-h-60 overflow-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg dark:border-slate-700 dark:bg-slate-900',
        panelClass,
      )}
    >
      {#each options as option (option.value)}
        <button
          type="button"
          role="option"
          aria-selected={isSelected(option.value)}
          disabled={option.disabled}
          data-testid={`${testId}-option-${option.value}`}
          class={cn(
            'flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors',
            isSelected(option.value)
              ? 'bg-magic-primary-soft text-magic-primary font-medium'
              : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800',
            option.disabled && 'cursor-not-allowed opacity-45',
          )}
          onclick={() => toggleOption(option)}
        >
          <span>{option.label}</span>
          {#if isSelected(option.value)}
            <span aria-hidden="true">✓</span>
          {/if}
        </button>
      {/each}

      {#each optionGroups as group (group.label)}
        <div class="mt-1 first:mt-0">
          <div class="px-3 py-1 text-xs font-semibold uppercase tracking-wide text-slate-400">
            {group.label}
          </div>
          {#each group.options as option (option.value)}
            <button
              type="button"
              role="option"
              aria-selected={isSelected(option.value)}
              disabled={group.disabled || option.disabled}
              data-testid={`${testId}-option-${option.value}`}
              class={cn(
                'flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors',
                isSelected(option.value)
                  ? 'bg-magic-primary-soft text-magic-primary font-medium'
                  : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800',
                (group.disabled || option.disabled) && 'cursor-not-allowed opacity-45',
              )}
              onclick={() => toggleOption({ ...option, disabled: group.disabled || option.disabled })}
            >
              <span>{option.label}</span>
              {#if isSelected(option.value)}
                <span aria-hidden="true">✓</span>
              {/if}
            </button>
          {/each}
        </div>
      {/each}
    </div>
  {/if}
</div>
