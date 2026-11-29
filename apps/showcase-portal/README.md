# `showcase-portal` (`apps/showcase-portal`)

Unified GitHub Pages showcase & polyglot test coverage portal built with **React 19**, **Vite 8**, and **`@mono-magic/react-mui`** organisms (`MagicNavbar`, `MagicShowcaseCatalog`, `MagicDataTable`).

## Official References

- [React Documentation](https://react.dev/)
- [Material UI (MUI)](https://mui.com/material-ui/)
- [Vite Documentation](https://vite.dev/)

## Features

- **Showcases Catalog (`MagicShowcaseCatalog`)**: Discovered Storybooks & Flutter Widgetbook cards with live Unit/Storybook coverage bars and direct links.
- **Polyglot Coverage Explorer (`MagicDataTable`)**: Mirrors terminal ASCII coverage tables (`% Stmts`, `% Branch`, `% Funcs`, `% Lines`, `Uncovered Line #s`) with domain filters, search, sorting, and expandable per-file drill-down rows.
- **Theme Switching (`MagicNavbar` + `MagicMuiThemeProvider`)**: Live Light / Dark / System Material 3 theme switching persisted in `localStorage`.

## Commands

```bash
pnpm nx serve showcase-portal
pnpm nx build showcase-portal
pnpm nx test showcase-portal
pnpm nx lint showcase-portal
```
