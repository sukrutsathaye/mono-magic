import { useMemo, useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Chip,
  LinearProgress,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import type { PortalCard, PortalCardAction } from './portal-types';

/**
 * Returns the buttons for a card: its explicit `actions`, or the legacy
 * primary/secondary links when an older manifest has no `actions`.
 *
 * @param card - Portal card from the manifest.
 * @returns Ordered card actions.
 */
export function resolveCardActions(card: PortalCard): readonly PortalCardAction[] {
  if (card.actions && card.actions.length > 0) {
    return card.actions;
  }
  const legacy: PortalCardAction[] = [];
  if (card.primaryHref) {
    legacy.push({ label: card.primaryLabel ?? 'Open', href: card.primaryHref });
  }
  if (card.secondaryHref) {
    legacy.push({
      label: card.secondaryLabel ?? 'Details',
      href: card.secondaryHref,
      variant: 'text',
    });
  }
  return legacy;
}

/** True when an action leaves the portal (opened in a new tab). */
function isExternal(href: string): boolean {
  return /^https?:\/\//.test(href);
}

/** Props for {@link PortalCardGrid}. */
export interface PortalCardGridProps {
  /** Section heading. */
  readonly title: string;
  /** One-line description under the heading. */
  readonly subtitle: string;
  /** Cards to render. */
  readonly cards: readonly PortalCard[];
  /** Shown when `cards` is empty. */
  readonly emptyText: string;
  /** Test id of the section root. */
  readonly testId: string;
}

/**
 * Searchable grid of portal cards, each with coverage bars and one button per
 * action (for example View Storybook, View Showcase, Unit test report).
 */
export function PortalCardGrid({ title, subtitle, cards, emptyText, testId }: PortalCardGridProps) {
  const [query, setQuery] = useState('');
  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return cards;
    return cards.filter((card) =>
      [card.title, card.packageName, card.description, card.framework, ...(card.tags ?? [])]
        .filter(Boolean)
        .some((text) => String(text).toLowerCase().includes(needle)),
    );
  }, [cards, query]);

  return (
    <Stack spacing={3} data-testid={testId}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        sx={{ justifyContent: 'space-between', alignItems: { sm: 'flex-end' }, gap: 2 }}
      >
        <Box>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 700 }}>
            {title}
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {subtitle}
          </Typography>
        </Box>
        <TextField
          size="small"
          label="Search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          sx={{ minWidth: 220 }}
        />
      </Stack>

      {visible.length === 0 ? (
        <Typography color="text.secondary">{emptyText}</Typography>
      ) : (
        <Box
          sx={{
            display: 'grid',
            gap: 2,
            gridTemplateColumns: {
              xs: 'minmax(0, 1fr)',
              sm: 'repeat(2, minmax(0, 1fr))',
              lg: 'repeat(3, minmax(0, 1fr))',
            },
          }}
        >
          {visible.map((card) => (
            <Card key={card.id} variant="outlined" data-testid={`portal-card-${card.id}`}>
              <CardContent>
                <Stack direction="row" sx={{ justifyContent: 'space-between', gap: 1 }}>
                  <Typography variant="h6" component="h2" sx={{ fontWeight: 700 }}>
                    {card.title}
                  </Typography>
                  {card.framework && <Chip size="small" label={card.framework} />}
                </Stack>
                {card.description && (
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                    {card.description}
                  </Typography>
                )}
                <Stack spacing={1} sx={{ mt: 2 }}>
                  {(card.metrics ?? []).map((metric) => (
                    <Box key={metric.label}>
                      <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
                        <Typography variant="caption">{metric.label}</Typography>
                        <Typography variant="caption">{metric.value.toFixed(1)}%</Typography>
                      </Stack>
                      <LinearProgress
                        variant="determinate"
                        value={Math.min(100, Math.max(0, metric.value))}
                        color={metric.threshold !== undefined && metric.value < metric.threshold ? 'warning' : 'success'}
                        aria-label={`${card.title} ${metric.label}`}
                      />
                    </Box>
                  ))}
                </Stack>
              </CardContent>
              <CardActions sx={{ flexWrap: 'wrap', gap: 1, px: 2, pb: 2 }}>
                {resolveCardActions(card).map((action) => (
                  <Button
                    key={action.label}
                    size="small"
                    variant={action.variant === 'text' ? 'text' : 'contained'}
                    href={action.href}
                    {...(isExternal(action.href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    sx={{ ml: '0 !important' }}
                  >
                    {action.label}
                  </Button>
                ))}
              </CardActions>
            </Card>
          ))}
        </Box>
      )}
    </Stack>
  );
}
