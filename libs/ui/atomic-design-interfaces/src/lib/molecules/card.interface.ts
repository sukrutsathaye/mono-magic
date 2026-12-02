import type { ButtonVariant } from '../atoms/button.interface.js';
import type { ChipItem } from '../atoms/chip.interface.js';
import type { BaseMoleculeProps, ColorIntent } from '../common/atomic.interface.js';

/** Material 3 card container style: `outlined` border or `raised` (elevated) surface. */
export type CardAppearance = 'outlined' | 'raised';
/** Card layout preset: plain content, content with an action row, or content with a chip set. */
export type CardVariant = 'basic' | 'with-actions' | 'with-chips';
/** Size preset for the card media / avatar image. */
export type CardImageSize =
  | 'small'
  | 'medium'
  | 'large'
  | 'extra-large'
  | 'full';

/** An action button rendered in the card footer, composed from the **Button** atom. */
export interface CardActionItem {
  id?: string;
  label: string;
  variant?: ButtonVariant;
  color?: ColorIntent;
  icon?: string;
  disabled?: boolean;
}

/**
 * Contract for the **Card** molecule: a surface grouping header, media, content, actions and chips.
 *
 * Composes the **Button** atom (`actions`) and **Chip** atom (`chips`).
 *
 * @example
 * ```ts
 * const props: CardMoleculeProps = {
 *   title: 'Shiba Inu',
 *   subtitle: 'Dog breed',
 *   variant: 'with-actions',
 *   actions: [{ label: 'Like' }, { label: 'Share' }],
 * };
 * ```
 */
export interface CardMoleculeProps extends BaseMoleculeProps {
  title?: string;
  subtitle?: string;
  content?: string;
  imageSrc?: string;
  imageAlt?: string;
  imageSize?: CardImageSize;
  appearance?: CardAppearance;
  variant?: CardVariant;
  width?: string;
  actions?: readonly CardActionItem[];
  chips?: readonly ChipItem[];
  alignActions?: 'start' | 'end';
}
