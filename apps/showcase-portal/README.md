# `showcase-portal` (`apps/showcase-portal`)

Unified **GitHub Pages** portal for **mono-magic** — rendering all interactive UI showcases (Storybooks & Flutter Widgetbook) and the polyglot test coverage explorer using **React 19**, **Vite 8**, and **`@mono-magic/react-mui`** organisms (`MagicNavbar`, `MagicShowcaseCatalog`, `MagicDataTable`).

- **Nx Project**: `showcase-portal`
- **Tags**: `scope:app`, `type:app`, `lang:ts`, `framework:react`, `ds:material`
- **GitHub Pages Workflow**: [`.github/workflows/storybook-gh-pages.yml`](../../.github/workflows/storybook-gh-pages.yml)

## How GitHub Pages Deployment Works

`apps/showcase-portal` completely replaces legacy handwritten HTML portal generation:

1. **Discover** (`pnpm nx run showcase-portal:discover-pages`): [`tools/ci/storybook-pages.mjs`](../../tools/ci/storybook-pages.mjs) discovers all Storybook (`react-mui`, `ng-mat`, `rn-paper`, `vue-vuetify`, `svelte-tw`) and Flutter Widgetbook (`fl-mat`) projects, plus live web apps that define a `build-pages` target (today [`reflective-learning-web`](../reflective-learning-web/README.md)). A web app joins the matrix only when its `scripts/build-pages.mjs --check` passes, i.e. its hosted-config repository variables are set.
2. **Build Showcases** (CI matrix): Each affected showcase is built into `dist/storybook-pages/<project>/` alongside its native unit & Storybook coverage reports.
3. **Assemble Portal** (`pnpm nx run showcase-portal:assemble-pages`):
   - Builds `apps/showcase-portal` (`dist/apps/showcase-portal/`) via Vite and copies it to the root of `dist/storybook-pages/`.
   - Emits `dist/storybook-pages/portal-manifest.json` containing every discovered showcase card, measured unit/Storybook coverage percentages, and per-file uncovered line ranges across all TypeScript, Python, Flutter, Rust, and Go libraries.
   - Writes `.nojekyll` and deploys `dist/storybook-pages/` directly to GitHub Pages.
4. **Runtime Hydration**: At runtime, `App` fetches `./portal-manifest.json` (falling back to `DEFAULT_PORTAL_MANIFEST` during `pnpm nx serve showcase-portal`) and renders:
   - **`MagicShowcaseCatalog`**: Filterable cards for all 6 UI showcases with live coverage bars and deep links to each Storybook/Widgetbook.
   - Live web apps appear as `app` cards ("Open app" plus a README link) without coverage bars.
   - **`CoverageExplorer` (`MagicDataTable`)**: Domain-filterable, sortable polyglot coverage table (`% Stmts`, `% Branch`, `% Funcs`, `% Lines`, `Uncovered Line #s`) with expandable per-file drill-down rows.
   - **`MagicNavbar` + `MagicMuiThemeProvider`**: Persisted Light / Dark / System Material 3 theme switcher.

## Official References

- [React Documentation](https://react.dev/)
- [Material UI (MUI)](https://mui.com/material-ui/)
- [Vite Documentation](https://vite.dev/)
- [GitHub Pages Deployment](https://docs.github.com/en/pages)

## Nx Targets & Commands

```bash
# Local development with fallback manifest
pnpm nx serve showcase-portal

# Build SPA bundle (dist/apps/showcase-portal)
pnpm nx build showcase-portal

# Assemble the full GitHub Pages bundle + portal-manifest.json (dist/storybook-pages)
pnpm nx run showcase-portal:assemble-pages

# Preview the assembled GitHub Pages bundle locally
pnpm nx run showcase-portal:preview-pages

# Discover workspace showcases (JSON)
pnpm nx run showcase-portal:discover-pages

# Quality checks
pnpm nx lint showcase-portal
pnpm nx typecheck showcase-portal
pnpm nx test showcase-portal
```
