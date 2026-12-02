import type { MagicAuthFormProps } from '@mono-magic/atomic-design-interfaces';
import Box from '@mui/material/Box';

/** Material 3 React 19 implementation of `MagicAuthForm`. */
export function MagicAuthForm({ label = 'MagicAuthForm', disabled = false, loading = false, testId }: MagicAuthFormProps) {
  return (
    <Box data-testid={testId} aria-disabled={disabled || undefined} aria-busy={loading || undefined}>
      {label}
    </Box>
  );
}
