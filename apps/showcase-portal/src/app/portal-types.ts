/**
 * Typed schema for `./portal-manifest.json` emitted by `tools/ci/storybook-pages.mjs`
 * and consumed by `apps/showcase-portal`.
 */

import type { MagicShowcaseItem } from '@mono-magic/atomic-design-interfaces';

export interface PortalCoverageSummary {
  readonly statements: number;
  readonly branches: number;
  readonly functions: number;
  readonly lines: number;
}

export interface PortalCoverageFile {
  readonly file: string;
  readonly statements: number;
  readonly branches: number;
  readonly functions: number;
  readonly lines: number;
  readonly uncoveredLines: string;
}

export interface PortalCoverageProject {
  readonly project: string;
  readonly domain: string;
  readonly lang: string;
  readonly runner: string;
  readonly threshold: number;
  readonly reportHref?: string;
  readonly storybookReportHref?: string;
  readonly summary: PortalCoverageSummary;
  readonly files: readonly PortalCoverageFile[];
}

/** One button on a portal card (View Storybook, View Showcase, a test report, ...). */
export interface PortalCardAction {
  /** Button label. */
  readonly label: string;
  /** Link target, relative to the portal or absolute for external pages. */
  readonly href: string;
  /** `contained` (default) for main actions, `text` for secondary links. */
  readonly variant?: 'contained' | 'text';
}

/** A showcase, app or library card: the catalog item plus its action buttons. */
export interface PortalCard extends MagicShowcaseItem {
  /** Buttons in display order; when absent the primary/secondary links are used. */
  readonly actions?: readonly PortalCardAction[];
}

export interface PortalManifest {
  readonly generatedAt: string;
  readonly commitSha?: string;
  /** UI library showcases (`storybook`/`widgetbook`) and deployed apps (`app`). */
  readonly showcases: readonly PortalCard[];
  /** Non-UI libraries (data-access, utils, interfaces) with their test reports. */
  readonly libraries?: readonly PortalCard[];
  readonly coverage: readonly PortalCoverageProject[];
}

/**
 * Fallback manifest used during local development (`pnpm nx serve showcase-portal`)
 * when `./portal-manifest.json` has not been generated yet.
 */
export const DEFAULT_PORTAL_MANIFEST: PortalManifest = {
  generatedAt: 'local-dev',
  showcases: [
    {
      id: 'react-mui',
      title: 'React + MUI v9',
      packageName: '@mono-magic/react-mui',
      category: 'storybook',
      framework: 'React 19',
      description: 'Material 3 React 19 Atomic Design component library with Storybook visual baselines.',
      tags: ['React 19', 'MUI v9', 'Storybook'],
      primaryHref: './react-mui/',
      primaryLabel: 'Open Storybook',
      secondaryHref: './coverage/react-mui/unit/index.html',
      secondaryLabel: 'Unit Coverage',
      actions: [
        { label: 'View Storybook', href: './react-mui/' },
        { label: 'View Showcase', href: './react-mui/showcase/' },
        { label: 'Unit test report', href: './react-mui/coverage/unit/', variant: 'text' },
      ],
      status: 'passing',
      metrics: [
        { label: 'Unit Lines', value: 96, threshold: 80 },
        { label: 'Branches', value: 89.5, threshold: 80 },
      ],
    },
    {
      id: 'ng-mat',
      title: 'Angular + Material v22',
      packageName: '@mono-magic/ng-mat',
      category: 'storybook',
      framework: 'Angular 22',
      description: 'Standalone Signals Angular Material v22 Atomic Design library.',
      tags: ['Angular 22', 'Material 3', 'Storybook'],
      primaryHref: './ng-mat/',
      primaryLabel: 'Open Storybook',
      secondaryHref: './coverage/ng-mat/unit/index.html',
      secondaryLabel: 'Unit Coverage',
      status: 'passing',
      metrics: [
        { label: 'Unit Lines', value: 96.4, threshold: 80 },
        { label: 'Branches', value: 84.5, threshold: 80 },
      ],
    },
    {
      id: 'rn-paper',
      title: 'Expo + RN Paper v5',
      packageName: '@mono-magic/rn-paper',
      category: 'storybook',
      framework: 'Expo 56',
      description: 'Cross-platform iOS, Android, and Web Atomic Design library.',
      tags: ['Expo 56', 'RN Paper', 'Storybook'],
      primaryHref: './rn-paper/',
      primaryLabel: 'Open Storybook',
      secondaryHref: './coverage/rn-paper/unit/index.html',
      secondaryLabel: 'Unit Coverage',
      status: 'passing',
      metrics: [
        { label: 'Unit Lines', value: 95.4, threshold: 80 },
        { label: 'Branches', value: 86.6, threshold: 80 },
      ],
    },
    {
      id: 'fl-mat',
      title: 'Flutter + Material 3',
      packageName: 'fl_mat',
      category: 'widgetbook',
      framework: 'Flutter >=3.50',
      description: 'Material 3 Flutter Atomic Design widget library with Widgetbook showcase.',
      tags: ['Flutter', 'Dart', 'Widgetbook'],
      primaryHref: './fl-mat/',
      primaryLabel: 'Open Widgetbook',
      secondaryHref: './coverage/fl-mat/unit/index.html',
      secondaryLabel: 'Unit Coverage',
      status: 'passing',
      metrics: [{ label: 'Unit Lines', value: 94.5, threshold: 80 }],
    },
    {
      id: 'vue-vuetify',
      title: 'Vue 3 + Vuetify 3',
      packageName: '@mono-magic/vue-vuetify',
      category: 'storybook',
      framework: 'Vue 3.5',
      description: 'Material 3 Vue 3 + Vuetify 3 Atomic Design component library with Storybook visual baselines.',
      tags: ['Vue 3.5', 'Vuetify 3', 'Storybook'],
      primaryHref: './vue-vuetify/',
      primaryLabel: 'Open Storybook',
      secondaryHref: '#/coverage',
      secondaryLabel: 'Coverage',
      status: 'passing',
      metrics: [
        { label: 'Unit Lines', value: 92.2, threshold: 80 },
        { label: 'Branches', value: 78.1, threshold: 80 },
      ],
    },
    {
      id: 'svelte-tw',
      title: 'Svelte 5 + Tailwind v4',
      packageName: '@mono-magic/svelte-tw',
      category: 'storybook',
      framework: 'Svelte 5',
      description: 'Svelte 5 runes + Tailwind CSS v4 + Bits UI Atomic Design library with Storybook visual baselines.',
      tags: ['Svelte 5', 'Tailwind v4', 'Storybook'],
      primaryHref: './svelte-tw/',
      primaryLabel: 'Open Storybook',
      secondaryHref: '#/coverage',
      secondaryLabel: 'Coverage',
      status: 'passing',
      metrics: [
        { label: 'Unit Lines', value: 97.5, threshold: 80 },
        { label: 'Branches', value: 86.7, threshold: 80 },
      ],
    },
    {
      id: 'reflective-learning-web',
      title: 'reflective-learning-web',
      packageName: '@mono-magic/reflective-learning-web',
      category: 'app',
      framework: 'angular',
      description: 'Reflective Learning: read, quiz and track progress.',
      actions: [{ label: 'Open app', href: './reflective-learning-web/' }],
      status: 'passing',
      metrics: [],
    },
  ],
  libraries: [
    {
      id: 'data-access-ts-supabase',
      title: 'data-access-ts-supabase',
      packageName: '@mono-magic/data-access-ts-supabase',
      category: 'data-access',
      framework: 'ts',
      description: '@mono-magic/data-access-ts-supabase · Vitest V8',
      actions: [{ label: 'Unit test report', href: './coverage/data-access-ts-supabase/index.html' }],
      status: 'passing',
      metrics: [{ label: 'Lines', value: 91.2, threshold: 80 }],
    },
  ],
  coverage: [
    {
      project: 'react-mui',
      domain: 'ui',
      lang: 'ts',
      runner: 'Vitest V8',
      threshold: 80,
      reportHref: './coverage/react-mui/unit/index.html',
      summary: { statements: 95.7, branches: 89.5, functions: 98, lines: 96 },
      files: [
        {
          file: 'src/lib/organisms/navbar/navbar.tsx',
          statements: 96.4,
          branches: 90.2,
          functions: 100,
          lines: 96.4,
          uncoveredLines: '142',
        },
      ],
    },
    {
      project: 'ng-mat',
      domain: 'ui',
      lang: 'ts',
      runner: 'Vitest V8 (AnalogJS)',
      threshold: 80,
      reportHref: './coverage/ng-mat/unit/index.html',
      summary: { statements: 95.7, branches: 84.5, functions: 94.6, lines: 96.4 },
      files: [],
    },
    {
      project: 'utils-ts-core',
      domain: 'utils',
      lang: 'ts',
      runner: 'Vitest V8',
      threshold: 90,
      summary: { statements: 97.3, branches: 97.9, functions: 100, lines: 97.3 },
      files: [],
    },
  ],
};
