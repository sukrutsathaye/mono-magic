<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements';
  import type {
    DatePickerMoleculeProps,
    DateRangeValue,
  } from '@mono-magic/atomic-design-interfaces';
  import MagicFormField from '../form-field/MagicFormField.svelte';
  import { cn } from '../../theme';

  /**
   * Props for the `MagicDatePicker` Svelte 5 molecule component.
   *
   * Extends `DatePickerMoleculeProps` with native `HTMLDivElement` attributes and typed
   * single-date (`onchange`) and date-range (`onrangechange`) callbacks.
   */
  export interface MagicDatePickerProps
    extends DatePickerMoleculeProps,
      Omit<HTMLAttributes<HTMLDivElement>, 'id' | 'color' | 'placeholder' | 'onchange'> {
    /** Invoked with the ISO date/datetime string (or `null` when cleared) in `single` mode. */
    onchange?: (value: string | null) => void;
    /** Invoked with the updated `{ start, end }` `DateRangeValue` in `range` mode. */
    onrangechange?: (range: DateRangeValue) => void;
  }

  let {
    id,
    testId = 'magic-date-picker',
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
    mode = 'single',
    value = $bindable<string | null>(null),
    defaultValue = null,
    rangeValue = $bindable<DateRangeValue | null>(null),
    defaultRangeValue = { start: null, end: null },
    minDate,
    maxDate,
    enableTime = false,
    placeholder = 'YYYY-MM-DD',
    startPlaceholder = 'Start date',
    endPlaceholder = 'End date',
    required = false,
    disabled = false,
    readOnly = false,
    clearable = false,
    color = 'primary',
    onchange,
    onrangechange,
    ...restProps
  }: MagicDatePickerProps = $props();

  const inputType = $derived(enableTime ? 'datetime-local' : 'date');
  const controlId = $derived(id ?? `${testId}-input`);
  const resolvedValue = $derived(value ?? defaultValue ?? '');
  const resolvedRange = $derived(rangeValue ?? defaultRangeValue ?? { start: null, end: null });

  function handleSingleInput(event: Event): void {
    const next = (event.currentTarget as HTMLInputElement).value || null;
    value = next;
    onchange?.(next);
  }

  function handleRangePart(part: 'start' | 'end', event: Event): void {
    const nextVal = (event.currentTarget as HTMLInputElement).value || null;
    const nextRange: DateRangeValue = {
      start: part === 'start' ? nextVal : resolvedRange.start,
      end: part === 'end' ? nextVal : resolvedRange.end,
    };
    rangeValue = nextRange;
    onrangechange?.(nextRange);
  }

  function handleClear(): void {
    if (mode === 'range') {
      const empty = { start: null, end: null };
      rangeValue = empty;
      onrangechange?.(empty);
    } else {
      value = null;
      onchange?.(null);
    }
  }
</script>

<div
  class={cn('magic-date-picker w-full', classProp as string | undefined)}
  data-testid={testId}
  data-mode={mode}
  data-color={color}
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
    <div class="flex items-center gap-2">
      {#if mode === 'range'}
        <input
          id={controlId}
          type={inputType}
          value={resolvedRange.start ?? ''}
          min={minDate}
          max={maxDate}
          placeholder={startPlaceholder}
          aria-label={ariaLabel ? `${ariaLabel} start` : startPlaceholder}
          {required}
          {disabled}
          readonly={readOnly}
          data-testid={`${testId}-start`}
          class="min-w-0 flex-1 bg-transparent outline-none"
          oninput={(e) => handleRangePart('start', e)}
        />
        <span aria-hidden="true" class="text-slate-400">–</span>
        <input
          type={inputType}
          value={resolvedRange.end ?? ''}
          min={minDate}
          max={maxDate}
          placeholder={endPlaceholder}
          aria-label={ariaLabel ? `${ariaLabel} end` : endPlaceholder}
          {required}
          {disabled}
          readonly={readOnly}
          data-testid={`${testId}-end`}
          class="min-w-0 flex-1 bg-transparent outline-none"
          oninput={(e) => handleRangePart('end', e)}
        />
      {:else}
        <input
          id={controlId}
          type={inputType}
          value={resolvedValue}
          min={minDate}
          max={maxDate}
          {placeholder}
          aria-label={ariaLabel ?? label ?? 'Date'}
          {required}
          {disabled}
          readonly={readOnly}
          data-testid={`${testId}-input`}
          class="w-full bg-transparent outline-none"
          oninput={handleSingleInput}
        />
      {/if}

      {#if clearable && !disabled && !readOnly && (resolvedValue || resolvedRange.start || resolvedRange.end)}
        <button
          type="button"
          aria-label="Clear date"
          data-testid={`${testId}-clear`}
          class="rounded px-1 text-xs text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700"
          onclick={handleClear}
        >
          ✕
        </button>
      {/if}
    </div>
  </MagicFormField>
</div>
