# `sandbox-ng` (`apps/sandbox-ng`)

Interactive Angular 22 standalone kitchen-sink sandbox application for manually exercising and verifying `@mono-magic/ng-mat` Atomic Design components and Material 3 Light/Dark themes.

## Official References

- [Angular Documentation](https://angular.dev/)
- [Angular Material](https://material.angular.dev/)
- [Nx Angular Plugin (`@nx/angular`)](https://nx.dev/nx-api/angular)

## Routes

- `/atoms` — Interactive `@mono-magic/ng-mat` Atoms playground (`MagicButton`, `MagicBadge`, `MagicCheckBox`, `MagicSlideToggle`, `MagicProgressIndicator`)
- `/molecules` — Interactive `@mono-magic/ng-mat` Molecules playground (`MagicCard`, `MagicAlert`, `MagicAvatar`, `MagicRating`, `MagicSearchBar`)
- `/theme` — Live Material 3 Light/Dark color-scheme toggle

## Commands

```bash
pnpm nx serve sandbox-ng
pnpm nx build sandbox-ng
pnpm nx test sandbox-ng
pnpm nx lint sandbox-ng
pnpm nx build-pages sandbox-ng   # GitHub Pages build under $PAGES_BASE_PATH/sandbox-ng/
```

The Pages build is deployed to the portal's **Apps** tab by `tools/ci/storybook-pages.mjs`.
