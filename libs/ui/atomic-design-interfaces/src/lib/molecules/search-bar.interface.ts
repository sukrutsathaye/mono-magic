import type {
  AtomicSize,
  BaseMoleculeProps,
  ColorIntent,
} from '../common/atomic.interface.js';
import type { ButtonVariant } from '../atoms/button.interface.js';

/**
 * Contract for the **Search Bar** molecule: a text input plus submit button.
 *
 * Composes the **Text Input** and **Button** atoms inside a `role="search"` landmark.
 *
 * @example
 * ```ts
 * const props: SearchBarMoleculeProps = { placeholder: 'Search components', submitLabel: 'Search' };
 * ```
 */
export interface SearchBarMoleculeProps extends BaseMoleculeProps {
  query?: string;
  placeholder?: string;
  label?: string;
  submitLabel?: string;
  buttonVariant?: ButtonVariant;
  buttonColor?: ColorIntent;
  size?: AtomicSize;
  disabled?: boolean;
  loading?: boolean;
}
