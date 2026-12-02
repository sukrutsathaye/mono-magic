/** Framework-agnostic Atomic Design contract for `MagicSubjectiveQuizRunner` (organisms). */
export interface MagicSubjectiveQuizRunnerProps {
  /** Primary accessible text or heading label. */
  readonly label?: string;
  /** Disables interactive activation when true. */
  readonly disabled?: boolean;
  /** Displays inline loading indicator when true. */
  readonly loading?: boolean;
  /** Optional automation test identifier. */
  readonly testId?: string;
}
