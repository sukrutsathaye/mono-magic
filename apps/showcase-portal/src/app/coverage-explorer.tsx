import { useMemo, useState } from 'react';
import { Box, Link, Stack, Typography } from '@mui/material';
import type { MagicDataTableColumn } from '@mono-magic/atomic-design-interfaces';
import { MagicChip, MagicDataTable } from '@mono-magic/react-mui';
import type { PortalCoverageFile, PortalCoverageProject } from './portal-types';

interface CoverageRow extends Record<string, unknown> {
  readonly project: string;
  readonly domain: string;
  readonly lang: string;
  readonly statements: number;
  readonly branches: number;
  readonly functions: number;
  readonly lines: number;
  readonly threshold: number;
  readonly reportHref?: string;
  readonly files: readonly PortalCoverageFile[];
}

const PROJECT_COLUMNS: readonly MagicDataTableColumn<CoverageRow>[] = [
  { id: 'project', header: 'Project', accessorKey: 'project', sortable: true },
  { id: 'domain', header: 'Domain', accessorKey: 'domain', sortable: true },
  { id: 'lang', header: 'Lang', accessorKey: 'lang', sortable: true },
  { id: 'statements', header: '% Stmts', accessorKey: 'statements', align: 'right', sortable: true },
  { id: 'branches', header: '% Branch', accessorKey: 'branches', align: 'right', sortable: true },
  { id: 'functions', header: '% Funcs', accessorKey: 'functions', align: 'right', sortable: true },
  { id: 'lines', header: '% Lines', accessorKey: 'lines', align: 'right', sortable: true },
  { id: 'report', header: 'HTML Report', align: 'right' },
];

const FILE_COLUMNS: readonly MagicDataTableColumn<Record<string, unknown>>[] = [
  { id: 'file', header: 'File', accessorKey: 'file', sortable: true },
  { id: 'statements', header: '% Stmts', accessorKey: 'statements', align: 'right', sortable: true },
  { id: 'branches', header: '% Branch', accessorKey: 'branches', align: 'right', sortable: true },
  { id: 'functions', header: '% Funcs', accessorKey: 'functions', align: 'right', sortable: true },
  { id: 'lines', header: '% Lines', accessorKey: 'lines', align: 'right', sortable: true },
  { id: 'uncoveredLines', header: 'Uncovered Line #s', accessorKey: 'uncoveredLines', align: 'right' },
];

function formatPct(value: number, threshold: number) {
  const color = value >= threshold ? 'success.main' : 'error.main';
  return (
    <Typography
      component="span"
      variant="body2"
      sx={{ fontFamily: 'monospace', fontWeight: 600, color }}
    >
      {value.toFixed(1)}%
    </Typography>
  );
}

/**
 * Interactive polyglot coverage explorer mirroring terminal ASCII coverage tables,
 * with domain filter chips, search, sorting, and expandable per-file drill-down rows.
 */
export function CoverageExplorer({
  projects,
}: {
  readonly projects: readonly PortalCoverageProject[];
}) {
  const [selectedDomain, setSelectedDomain] = useState<string>('all');

  const domains = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => p.domain))).sort();
    return ['all', ...unique];
  }, [projects]);

  const rows = useMemo<CoverageRow[]>(
    () =>
      projects
        .filter((p) => selectedDomain === 'all' || p.domain === selectedDomain)
        .map((p) => ({
          project: p.project,
          domain: p.domain,
          lang: p.lang,
          statements: p.summary.statements,
          branches: p.summary.branches,
          functions: p.summary.functions,
          lines: p.summary.lines,
          threshold: p.threshold,
          reportHref: p.reportHref,
          files: p.files,
        })),
    [projects, selectedDomain]
  );

  return (
    <Stack spacing={2.5} data-testid="coverage-explorer">
      <Box>
        <Typography variant="h5" sx={{ fontWeight: 700 }}>
          Polyglot Test Coverage Report
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Measured Stmts / Branch / Funcs / Lines across all workspace libraries. Expand any row to inspect per-file uncovered line ranges.
        </Typography>
      </Box>

      <MagicChip
        variant="selectable"
        multiple={false}
        chips={domains.map((domain) => ({
          id: domain,
          label: domain === 'all' ? 'All Domains' : domain,
          selected: selectedDomain === domain,
        }))}
        onSelectionChange={(ids) => {
          setSelectedDomain(ids[0] ?? 'all');
        }}
      />

      <MagicDataTable<CoverageRow>
        testId="portal-coverage-table"
        columns={PROJECT_COLUMNS}
        rows={rows}
        rowKey={(row) => row.project}
        searchable
        paginated
        pageSize={15}
        expandable
        emptyMessage="No coverage records match the active filter."
        renderCell={(row, col) => {
          if (col.id === 'statements') return formatPct(row.statements, row.threshold);
          if (col.id === 'branches') return formatPct(row.branches, row.threshold);
          if (col.id === 'functions') return formatPct(row.functions, row.threshold);
          if (col.id === 'lines') return formatPct(row.lines, row.threshold);
          if (col.id === 'report') {
            return row.reportHref ? (
              <Link href={row.reportHref} target="_blank" rel="noopener noreferrer">
                Open HTML
              </Link>
            ) : (
              '—'
            );
          }
          return String(row[col.id] ?? '');
        }}
        renderExpandedRow={(row) =>
          row.files.length > 0 ? (
            <Box sx={{ p: 1.5 }} data-testid={`coverage-files-${row.project}`}>
              <MagicDataTable<Record<string, unknown>>
                dense
                columns={FILE_COLUMNS}
                rows={row.files.map((f): Record<string, unknown> => ({
                  file: f.file,
                  statements: f.statements,
                  branches: f.branches,
                  functions: f.functions,
                  lines: f.lines,
                  uncoveredLines: f.uncoveredLines || '—',
                }))}
                rowKey={(f) => String(f['file'])}
                renderCell={(fileRow, col) => {
                  if (
                    col.id === 'statements' ||
                    col.id === 'branches' ||
                    col.id === 'functions' ||
                    col.id === 'lines'
                  ) {
                    return formatPct(Number(fileRow[col.id]), row.threshold);
                  }
                  return String(fileRow[col.id] ?? '');
                }}
              />
            </Box>
          ) : (
            <Typography variant="body2" color="text.secondary" sx={{ p: 1.5 }}>
              Summary metrics loaded from coverage-metrics.json (run tests with coverage locally or in CI to populate per-file breakdown).
            </Typography>
          )
        }
      />
    </Stack>
  );
}
