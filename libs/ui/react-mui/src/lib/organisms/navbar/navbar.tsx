import type { MagicNavbarProps } from '@mono-magic/atomic-design-interfaces';
import Box from '@mui/material/Box';

/** Material 3 React 19 implementation of `MagicNavbar`. */
export function MagicNavbar({ label = 'MagicNavbar', disabled = false, loading = false, testId }: MagicNavbarProps) {
  return (
    <Box data-testid={testId} aria-disabled={disabled || undefined} aria-busy={loading || undefined}>
      {label}
    </Box>
  );
}
