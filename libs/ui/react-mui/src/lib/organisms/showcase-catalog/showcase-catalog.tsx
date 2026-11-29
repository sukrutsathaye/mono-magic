import type { MagicShowcaseCatalogProps } from '@mono-magic/atomic-design-interfaces';
import Box from '@mui/material/Box';

/** Material 3 React 19 implementation of `MagicShowcaseCatalog`. */
export function MagicShowcaseCatalog({ label = 'MagicShowcaseCatalog', disabled = false, loading = false, testId }: MagicShowcaseCatalogProps) {
  return (
    <Box data-testid={testId} aria-disabled={disabled || undefined} aria-busy={loading || undefined}>
      {label}
    </Box>
  );
}
