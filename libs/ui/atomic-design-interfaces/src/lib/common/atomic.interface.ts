/**
 * Atomic Design tier a contract belongs to, from smallest to largest.
 *
 * @see https://atomicdesign.bradfrost.com/chapter-2/
 */
export type AtomicTier = 'atom' | 'molecule' | 'organism' | 'template';

/**
 * Ordered list of every {@link AtomicTier}, bottom-up (`atom` → `template`).
 *
 * @example
 * ```ts
 * ATOMIC_TIERS.indexOf('molecule'); // 1
 * ```
 */
export const ATOMIC_TIERS: readonly AtomicTier[] = [
  'atom',
  'molecule',
  'organism',
  'template',
] as const;

/** Shared t-shirt size scale that every UI library maps onto its design system density. */
export type AtomicSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

/**
 * Semantic color role, resolved by each library to its Material 3 (or Tailwind) palette.
 * Never a raw color value, so contracts stay theme-agnostic.
 */
export type ColorIntent =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'neutral';

/**
 * Accessibility and test hooks shared by every Atomic Design contract.
 *
 * - `id`: DOM / native element id.
 * - `testId`: stable `data-testid` (web) or `testID` (React Native) selector.
 * - `ariaLabel`: accessible name when no visible label exists (WCAG 2.1 SC 4.1.2).
 */
export interface BaseAtomicProps {
  id?: string;
  testId?: string;
  ariaLabel?: string;
}

/** Base props for every atom: {@link BaseAtomicProps} plus a `disabled` state. */
export interface BaseAtomProps extends BaseAtomicProps {
  disabled?: boolean;
}

/** Base props for every molecule. Molecules compose atoms and inherit only the shared a11y hooks. */
export type BaseMoleculeProps = BaseAtomicProps;
/** Base props for every organism. Organisms compose molecules and atoms. */
export type BaseOrganismProps = BaseAtomicProps;
/** Base props for every template (page-level layout composing organisms). */
export type BaseTemplateProps = BaseAtomicProps;
