import type { MagicNotificationFeedProps } from '@mono-magic/atomic-design-interfaces';
import Box from '@mui/material/Box';

/** Material 3 React 19 implementation of `MagicNotificationFeed`. */
export function MagicNotificationFeed({ label = 'MagicNotificationFeed', disabled = false, loading = false, testId }: MagicNotificationFeedProps) {
  return (
    <Box data-testid={testId} aria-disabled={disabled || undefined} aria-busy={loading || undefined}>
      {label}
    </Box>
  );
}
