# `@mm/expo` (`mm-expo`)

Expo SDK 56 (`expo-router`) Plugin (`tools/plugins/expo`).

## Generators

```bash
pnpm nx g @mm/expo:app <dir>
```

Scaffolds an Expo SDK 56 universal app (`iOS`, `Android`, `Web`) configured with:

- `expo-router` file-based navigation (`src/app/`) and `typedRoutes: true`
- NodeNext `.js`/`.mjs`/`.cjs` -> `.ts`/`.tsx` Metro resolver (`metro.config.js`) + `mono-magic` / `import` `package.json#exports` conditions
- Pre-aligned `tsconfig.json`, `src/env.d.ts`, and `.gitignore` compatible with both `expo start` and `@nx/js:typescript-sync`
- Direct runtime dependencies (`expo-router`, `react-native-paper`, `react-native-safe-area-context`, `react-dom`, `@expo/metro-runtime`)

<!-- COVERAGE_TABLE_START -->
## Test & Coverage Summary

| Project | Runner | Lines | Statements | Functions | Branches | Threshold | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `mm-expo` | Vitest V8 (`@vitest/coverage-v8`) | **100.0%** | **100.0%** | **100.0%** | **93.8%** | `>= 90%` | Passing |
<!-- COVERAGE_TABLE_END -->
