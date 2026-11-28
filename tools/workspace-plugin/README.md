# `@mono-magic/workspace-plugin` (`workspace-plugin`)

First-party Nx workspace plugin (`tools/workspace-plugin`) providing custom polyglot generators, `expo-router` application overrides, UI component/story orchestration, and `createNodesV2` project-graph inference across TypeScript, Python (`uv`), Go (`go.work`), Rust (`Cargo`), Flutter (`fl-mat`), Svelte 5, and Protobuf (`buf`).

- **Nx Project Name**: `workspace-plugin`
- **Package Name**: `@mono-magic/workspace-plugin`
- **Tags**: `scope:utils`, `type:util`, `lang:ts`

## Official Documentation & References

- [Nx Plugin Development (`@nx/plugin`)](https://nx.dev/extending-nx/intro/getting-started)
- [Nx Devkit API (`@nx/devkit`)](https://nx.dev/nx-api/devkit)
- [Nx Vue Plugin (`@nx/vue`)](https://nx.dev/nx-api/vue)
- [Nx Vite Plugin (`@nx/vite`)](https://nx.dev/nx-api/vite)

## Generators Catalog

| Generator | Command | Description |
| --- | --- | --- |
| `expo-app` (`expo-application`) | `pnpm nx g @mono-magic/workspace-plugin:expo-app <dir>` | Wraps `@nx/expo:application` (SDK 56) and replaces legacy `index.js` + `App.tsx` with **`expo-router` file-based navigation** (`src/app/_layout.tsx`, `src/app/(tabs)/`, `"main": "expo-router/entry"`, `"typedRoutes": true`), `@mono-magic/rn-paper` theming, and Vitest V8 coverage (`>=80%`). |
| `py-lib` | `pnpm nx g @mono-magic/workspace-plugin:py-lib <name> --domain=<utils\|data-access\|features>` | Scaffolds a Python `>=3.12` `uv` library under `libs/<domain>/py-<name>` with `hatchling`, PEP 561 `py.typed`, `ruff`, `pyright`, and `pytest --cov` (`>=90%` utils / `>=80%` other). |
| `py-service` | `pnpm nx g @mono-magic/workspace-plugin:py-service <name>` | Scaffolds a FastAPI microservice under `apps/api-<name>` with `lifespan` `AppState` singletons and `httpx.AsyncClient` ASGI E2E tests. |
| `go-lib` | `pnpm nx g @mono-magic/workspace-plugin:go-lib <name> --domain=<utils\|data-access\|features>` | Scaffolds a Go `>=1.24` module under `libs/<domain>/go-<name>`, registers it in `go.work`, and configures `go vet` + `gofmt` + `go test -race -coverprofile=coverage.out`. |
| `go-app` | `pnpm nx g @mono-magic/workspace-plugin:go-app <name>` | Scaffolds a Go `>=1.24` HTTP service under `apps/api-go-<name>` registered in `go.work`. |
| `rs-lib` | `pnpm nx g @mono-magic/workspace-plugin:rs-lib <name> --domain=<utils\|data-access\|features>` | Scaffolds a Rust Cargo crate under `libs/<domain>/rs-<name>` with `#[repr(C)]`, `clippy -D warnings`, `cargo fmt --check`, and compilable doc-tests. |
| `rs-app` | `pnpm nx g @mono-magic/workspace-plugin:rs-app <name>` | Scaffolds a Rust binary worker/service crate under `apps/api-rs-<name>` and registers it in root `Cargo.toml`. |

## Exported Utilities

| Symbol | Description |
| --- | --- |
| `createDependencies` / `inferPolyglotDependencies` | Infers static Nx project-graph dependencies across Python (`pyproject.toml`), Go (`go.mod`), and Rust (`Cargo.toml`). |
| --- | --- |
| `normalizeProjectSlug(rawName, lang?)` | Normalizes project names to kebab-case and strips duplicate language prefixes (`py-`, `rs-`, `go-`, `ts-`). |
| `resolveLibraryDirectory(domain, lang, name)` | Computes canonical `libs/<domain>/<lang>-<name>` paths (`libs/ui/<name>` for UI libraries). |
| `buildCanonicalTags(options)` | Produces deduplicated canonical Nx tags (`scope:*`, `type:*`, `lang:*`, plus optional extras). |

## Nx Targets

```bash
pnpm nx lint workspace-plugin
pnpm nx typecheck workspace-plugin
pnpm nx test workspace-plugin -- --coverage
pnpm nx build workspace-plugin
```

<!-- COVERAGE_TABLE_START -->
## Test & Coverage Summary

| Project | Runner | Lines | Statements | Functions | Branches | Threshold | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `workspace-plugin` | Vitest V8 (`@vitest/coverage-v8`) | **100.0%** | **100.0%** | **100.0%** | **100.0%** | `>= 90%` | Passing |
<!-- COVERAGE_TABLE_END -->
