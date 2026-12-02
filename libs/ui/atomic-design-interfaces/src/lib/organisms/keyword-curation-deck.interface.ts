/** Framework-agnostic Atomic Design contract for `MagicKeywordCurationDeck` (organisms). */
export interface MagicKeywordCurationDeckProps {
  /** Primary accessible text or heading label. */
  readonly label?: string;
  /** Disables interactive activation when true. */
  readonly disabled?: boolean;
  /** Displays inline loading indicator when true. */
  readonly loading?: boolean;
  /** Optional automation test identifier. */
  readonly testId?: string;
}
