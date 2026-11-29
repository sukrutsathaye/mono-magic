<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements';
  import type { SearchBarMoleculeProps } from '@mono-magic/atomic-design-interfaces';
  import { MagicButton, MagicTextInput } from '../../atoms';
  import { cn } from '../../theme';

  /**
   * Props for the `MagicSearchBar` composite search form molecule.
   *
   * Composes `MagicTextInput` and `MagicButton` inside a `role="search"` landmark
   * with Svelte 5 bindable `query` state and typed query, submit, and clear callbacks.
   */
  export interface MagicSearchBarProps
    extends SearchBarMoleculeProps,
      Omit<HTMLAttributes<HTMLFormElement>, 'id' | 'placeholder'> {
    /** Callback invoked whenever the search query text changes or is cleared. */
    onquerychange?: (query: string) => void;
    /** Callback invoked when the search form is submitted while enabled and not loading. */
    onsearch?: (query: string) => void;
    /** Callback invoked when the inline clear (`✕`) button is clicked. */
    onclear?: () => void;
  }

  let {
    id,
    testId = 'magic-search-bar',
    ariaLabel = 'Search',
    class: classProp,
    query = $bindable(''),
    placeholder = 'Search...',
    label,
    submitLabel = 'Search',
    buttonVariant = 'filled',
    buttonColor = 'primary',
    size = 'md',
    disabled = false,
    loading = false,
    onquerychange,
    onsearch,
    onclear,
    ...restProps
  }: MagicSearchBarProps = $props();

  function handleQueryInput(next: string): void {
    query = next;
    onquerychange?.(next);
  }

  function handleSubmit(event: SubmitEvent): void {
    event.preventDefault();
    if (disabled || loading) return;
    onsearch?.(query);
  }

  function handleClear(): void {
    query = '';
    onquerychange?.('');
    onclear?.();
  }
</script>

<form
  {id}
  role="search"
  aria-label={ariaLabel}
  data-testid={testId}
  class={cn('magic-search-bar flex w-full items-end gap-2', classProp as string | undefined)}
  onsubmit={handleSubmit}
  {...restProps}
>
  <div class="relative min-w-0 flex-1">
    <MagicTextInput
      testId={`${testId}-input`}
      label={label ?? ''}
      {placeholder}
      {size}
      {disabled}
      type="search"
      ariaLabel={label ?? ariaLabel}
      bind:value={query}
      oninput={handleQueryInput}
    />
    {#if query && query.length > 0 && !disabled}
      <button
        type="button"
        aria-label="Clear search"
        data-testid={`${testId}-clear`}
        class="absolute right-2.5 top-1/2 -translate-y-1/2 rounded px-1.5 py-0.5 text-xs text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700"
        onclick={handleClear}
      >
        ✕
      </button>
    {/if}
  </div>

  <MagicButton
    type="submit"
    label={submitLabel}
    variant={buttonVariant}
    color={buttonColor}
    {size}
    {disabled}
    {loading}
    testId={`${testId}-submit`}
  />
</form>
