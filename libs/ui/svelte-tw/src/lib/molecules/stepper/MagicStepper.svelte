<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements';
  import type {
    ColorIntent,
    StepItem,
    StepperMoleculeProps,
  } from '@mono-magic/atomic-design-interfaces';
  import { cn, getColorIntentClasses } from '../../theme';

  /**
   * Props for the `MagicStepper` multi-step workflow progress molecule.
   *
   * Extends `StepperMoleculeProps` with Svelte 5 bindable `activeStep` state
   * and a typed `onstepchange` callback.
   */
  export interface MagicStepperProps
    extends StepperMoleculeProps,
      Omit<HTMLAttributes<HTMLDivElement>, 'id' | 'color'> {
    /** Callback invoked with `(index, step)` when a selectable step header is clicked. */
    onstepchange?: (index: number, step: StepItem) => void;
  }

  let {
    id,
    testId = 'magic-stepper',
    ariaLabel = 'Progress Steps',
    class: classProp,
    steps = [],
    activeStep = $bindable<number | undefined>(undefined),
    defaultActiveStep = 0,
    orientation = 'horizontal',
    linear = false,
    alternativeLabel = false,
    color = 'primary',
    size = 'md',
    disabled = false,
    onstepchange,
    ...restProps
  }: MagicStepperProps = $props();

  let internalStep = $state(defaultActiveStep);
  const currentStep = $derived(activeStep ?? internalStep);
  const colorClasses = $derived(getColorIntentClasses(color as ColorIntent));

  function canSelectStep(index: number, step: StepItem): boolean {
    if (disabled || step.disabled) return false;
    if (!linear) return true;
    return index <= currentStep + 1;
  }

  function selectStep(index: number, step: StepItem): void {
    if (!canSelectStep(index, step)) return;
    if (activeStep !== undefined) {
      activeStep = index;
    } else {
      internalStep = index;
    }
    onstepchange?.(index, step);
  }
</script>

<div
  {id}
  role="list"
  aria-label={ariaLabel}
  data-testid={testId}
  data-orientation={orientation}
  data-size={size}
  class={cn(
    'magic-stepper flex w-full',
    orientation === 'vertical' ? 'flex-col gap-3' : 'flex-row items-start justify-between gap-2',
    classProp as string | undefined,
  )}
  {...restProps}
>
  {#each steps as step, index (step.id)}
    {@const isActive = index === currentStep}
    {@const isCompleted = step.completed || step.status === 'completed' || index < currentStep}
    {@const isError = Boolean(step.error) || step.status === 'error'}
    {@const selectable = canSelectStep(index, step)}

    <div
      role="listitem"
      data-testid={`${testId}-step-${step.id}`}
      class={cn(
        'flex flex-1',
        orientation === 'horizontal' && alternativeLabel ? 'flex-col items-center text-center gap-1.5' : 'items-center gap-3',
      )}
    >
      <button
        type="button"
        disabled={!selectable}
        aria-current={isActive ? 'step' : undefined}
        data-testid={`${testId}-trigger-${step.id}`}
        class={cn(
          'flex items-center gap-2.5 text-left',
          alternativeLabel && orientation === 'horizontal' && 'flex-col text-center',
          !selectable && 'cursor-not-allowed opacity-45',
        )}
        onclick={() => selectStep(index, step)}
      >
        <span
          class={cn(
            'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors',
            isError
              ? 'bg-magic-error text-white'
              : isActive || isCompleted
                ? colorClasses.solid
                : 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300',
          )}
        >
          {#if isError}
            !
          {:else if isCompleted && !isActive}
            ✓
          {:else if step.icon}
            {step.icon}
          {:else}
            {index + 1}
          {/if}
        </span>

        <span class="min-w-0">
          <span class="block text-sm font-medium text-slate-900 dark:text-slate-100">
            {step.label}
          </span>
          {#if step.description}
            <span class="block text-xs text-slate-500 dark:text-slate-400">
              {step.description}
            </span>
          {/if}
          {#if isError && step.errorMessage}
            <span class="block text-xs text-magic-error">{step.errorMessage}</span>
          {:else if step.optional}
            <span class="block text-[11px] text-slate-400">{step.optionalLabel ?? 'Optional'}</span>
          {/if}
        </span>
      </button>

      {#if index < steps.length - 1 && orientation === 'horizontal' && !alternativeLabel}
        <div class="h-px flex-1 bg-slate-200 dark:bg-slate-700" aria-hidden="true"></div>
      {/if}
    </div>
  {/each}
</div>
