import type { MagicSidebarProps } from '@mono-magic/atomic-design-interfaces';
import Box from '@mui/material/Box';

/** Material 3 React 19 implementation of `MagicSidebar`. */
export function MagicSidebar({ label = 'MagicSidebar', disabled = false, loading = false, testId }: MagicSidebarProps) {
  return (
    <Box data-testid={testId} aria-disabled={disabled || undefined} aria-busy={loading || undefined}>
      {label}
    </Box>
  );
}
