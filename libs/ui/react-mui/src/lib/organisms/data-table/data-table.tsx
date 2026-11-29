import type { MagicDataTableProps } from '@mono-magic/atomic-design-interfaces';
import Box from '@mui/material/Box';

/** Material 3 React 19 implementation of `MagicDataTable`. */
export function MagicDataTable({ label = 'MagicDataTable', disabled = false, loading = false, testId }: MagicDataTableProps) {
  return (
    <Box data-testid={testId} aria-disabled={disabled || undefined} aria-busy={loading || undefined}>
      {label}
    </Box>
  );
}
