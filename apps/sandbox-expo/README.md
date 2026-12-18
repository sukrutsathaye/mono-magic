# `sandbox-expo`

Expo SDK 56 universal application (`iOS`, `Android`, `Web`) scaffolded via `@mm/expo:app` with **`expo-router` file-based navigation** (`src/app/`) and Material 3 `@mono-magic/rn-paper` theming.

- **Nx Project Name**: `sandbox-expo`
- **Root**: `apps/sandbox-expo`
- **Tags**: `scope:app`, `type:app`, `lang:ts`, `framework:expo`, `ds:paper`

## Official Documentation

- [Expo SDK Documentation](https://docs.expo.dev/)
- [Expo Router (File-Based Navigation)](https://docs.expo.dev/router/introduction/)
- [React Native Paper v5](https://callstack.github.io/react-native-paper/)

## Metro & Monorepo Resolution

`metro.config.js` wraps `@nx/expo`'s `withNxMetro` resolver to:

- Rewrite TypeScript `moduleResolution: "nodenext"` relative `.js`/`.jsx`/`.mjs`/`.cjs` specifiers inside `.ts`/`.tsx` workspace libraries (`@mono-magic/atomic-design-interfaces`, `@mono-magic/proto-ui-contracts`, `@mono-magic/utils-*`, `@mono-magic/data-access-*`) so Metro resolves `.ts`/`.tsx` and platform-specific `.web.tsx`/`.android.tsx`/`.ios.tsx` sources natively on Android, iOS, and Web.
- Enable `mono-magic` and `import` `package.json#exports` custom conditions across pnpm workspace symlinks.
- Keep `tsconfig.json` (`src/env.d.ts`, `.expo/types/**/*.ts`, `expo-env.d.ts`) and `.gitignore` pre-aligned with Expo Router `typedRoutes` and `@nx/js:typescript-sync`.

## Nx Targets

```bash
pnpm nx start sandbox-expo
pnpm nx serve sandbox-expo
pnpm nx lint sandbox-expo
pnpm nx typecheck sandbox-expo
pnpm nx test sandbox-expo -- --coverage
pnpm nx export sandbox-expo
pnpm nx build-pages sandbox-expo   # web export under $PAGES_BASE_PATH/sandbox-expo for GitHub Pages
```

`build-pages` sets `EXPO_PAGES_BASE_URL`, which `app.config.js` maps to `experiments.baseUrl`. The portal deploys the result to its **Apps** tab.

<!-- COVERAGE_TABLE_START -->
## Test & Coverage Summary

| Project | Runner | Lines | Statements | Functions | Branches | Threshold | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `sandbox-expo` | Vitest V8 (`@vitest/coverage-v8`) | **100.0%** | **100.0%** | **100.0%** | **100.0%** | `>= 80%` | Passing |
<!-- COVERAGE_TABLE_END -->
