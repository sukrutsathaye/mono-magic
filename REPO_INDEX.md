# mono-magic Repository Index

> **Auto-generated** by `node tools/ci/generate-repo-index.mjs`. Do NOT hand-edit.
> **Agents & `/teamwork` workers**: Read this file FIRST instead of running `find`, `ls -R`, or repo-wide `grep`.

## 1. Quick-Start & Guardrails

- **Package Manager / Task Runner**: `pnpm nx <target> <project>` (Node/TS), `uv` (Python >=3.12), `flutter` (>=3.50), `cargo` (Rust), `go` (Go >=1.24).
- **Git & Branching (`main -> dev`)**: Always sync `dev` with `origin/main` before starting any task, branch `<type>/<scope>-<slug>` from `dev`, open all PRs against `dev`, and merge verified PRs into `dev` (`dev -> main` is owner-only).
- **Rules & Standards**: [AGENTS.md](AGENTS.md), [GEMINI.md](GEMINI.md), [.gemini/skills/engineering-standards/SKILL.md](.gemini/skills/engineering-standards/SKILL.md), [.gemini/skills/token-budget-guardrails/SKILL.md](.gemini/skills/token-budget-guardrails/SKILL.md).
- **Verification & Post-Task Commands**:
  - Affected only: `pnpm nx affected -t lint typecheck test`
  - Single project: `pnpm nx test <project>` / `pnpm nx lint <project>` / `pnpm nx typecheck <project>`
  - Refresh this index: `node tools/ci/generate-repo-index.mjs` (or `--check` in CI)
  - Sync README coverage tables: `node tools/ci/sync-readmes-and-coverage.mjs` (or `--check` in CI)

## 2. Nx Projects Catalog

| Project | Domain | Path | Tags | Entrypoint | Targets |
| --- | --- | --- | --- | --- | --- |
| `atomic-design-interfaces` | ui | `libs/ui/atomic-design-interfaces` | `scope:ui` `type:interfaces` `lang:ts` | `libs/ui/atomic-design-interfaces/src/index.ts` | lint, test, test-ci, typecheck |
| `fl-mat` | ui | `libs/ui/fl-mat` | `scope:ui` `type:ui` `framework:flutter` `ds:material` `lang:dart` | `libs/ui/fl-mat/lib/fl_mat.dart` | build-showcase, build-widgetbook, lint, showcase, test, test-coverage, typecheck-showcase, widgetbook |
| `ng-mat` | ui | `libs/ui/ng-mat` | `scope:ui` `type:ui` `framework:angular` `ds:material` `lang:ts` | `libs/ui/ng-mat/src/index.ts` | build-showcase, build-storybook, lint, showcase, storybook, test, test-ci, test-storybook, test-storybook-coverage, typecheck, typecheck-showcase, update-snapshots |
| `proto-ui-contracts` | ui | `libs/ui/proto-ui-contracts` | `scope:ui` `type:interfaces` `lang:proto` | `libs/ui/proto-ui-contracts/buf.yaml` | breaking, generate, lint |
| `react-mui` | ui | `libs/ui/react-mui` | `scope:ui` `type:ui` `framework:react` `ds:material` `lang:ts` | `libs/ui/react-mui/src/index.ts` | build-showcase, build-storybook, lint, showcase, storybook, test, test-ci, test-storybook, test-storybook-coverage, typecheck, typecheck-showcase, update-snapshots |
| `rn-paper` | ui | `libs/ui/rn-paper` | `scope:ui` `type:ui` `framework:expo` `ds:paper` `lang:ts` | `libs/ui/rn-paper/src/index.ts` | build-showcase, build-storybook, lint, showcase, storybook, test, test-ci, test-storybook, test-storybook-coverage, typecheck, typecheck-showcase, update-snapshots |
| `svelte-tw` | ui | `libs/ui/svelte-tw` | `scope:ui` `type:ui` `framework:svelte` `ds:tailwind` `lang:ts` | `libs/ui/svelte-tw/src/index.ts` | build-showcase, build-storybook, lint, showcase, storybook, test, test-ci, test-showcase, test-storybook, test-storybook-coverage, typecheck, update-snapshots |
| `vue-vuetify` | ui | `libs/ui/vue-vuetify` | `scope:ui` `type:ui` `framework:vue` `ds:material` `lang:ts` | `libs/ui/vue-vuetify/src/index.ts` | build-showcase, build-storybook, lint, showcase, storybook, test, test-ci, test-storybook, test-storybook-coverage, typecheck, typecheck-showcase, update-snapshots |
| `data-access-ts-firebase` | data-access | `libs/data-access/ts-firebase` | `scope:data-access` `type:data-access` `lang:ts` `provider:firebase` | `libs/data-access/ts-firebase/src/index.ts` | emulator-down, emulator-up, lint, test, test-ci, test-integration, typecheck |
| `data-access-ts-interfaces` | data-access | `libs/data-access/ts-interfaces` | `scope:data-access` `type:interfaces` `lang:ts` | `libs/data-access/ts-interfaces/src/index.ts` | lint, test, test-ci, typecheck |
| `data-access-ts-nestjs` | data-access | `libs/data-access/ts-nestjs` | `scope:data-access` `type:data-access` `lang:ts` `provider:nestjs` | `libs/data-access/ts-nestjs/src/index.ts` | lint, test, test-ci, typecheck |
| `data-access-ts-redis` | data-access | `libs/data-access/ts-redis` | `scope:data-access` `type:data-access` `lang:ts` `provider:redis` | `libs/data-access/ts-redis/src/index.ts` | emulator-down, emulator-up, lint, test, test-ci, typecheck |
| `data-access-ts-reflective-api` | data-access | `libs/data-access/ts-reflective-api` | `scope:data-access` `type:data-access` `lang:ts` `provider:reflective-api` | `libs/data-access/ts-reflective-api/src/index.ts` | lint, openapi-types, test, test-ci, typecheck |
| `data-access-ts-supabase` | data-access | `libs/data-access/ts-supabase` | `scope:data-access` `type:data-access` `lang:ts` `provider:supabase` | `libs/data-access/ts-supabase/src/index.ts` | emulator-down, emulator-up, lint, test, test-ci, test-integration, typecheck |
| `mm-devkit` | tools | `tools/plugins/devkit` | `scope:utils` `type:util` `lang:ts` | `tools/plugins/devkit/src/index.ts` | build, lint, test, test-ci, typecheck |
| `mm-expo` | tools | `tools/plugins/expo` | `scope:utils` `type:util` `lang:ts` | `tools/plugins/expo/src/index.ts` | build, lint, test, test-ci, typecheck |
| `mm-fl` | tools | `tools/plugins/fl` | `scope:utils` `type:util` `lang:ts` | `tools/plugins/fl/src/index.ts` | build, lint, test, test-ci, typecheck |
| `mm-go` | tools | `tools/plugins/go` | `scope:utils` `type:util` `lang:ts` | `tools/plugins/go/src/index.ts` | build, lint, test, test-ci, typecheck |
| `mm-proto` | tools | `tools/plugins/proto` | `scope:utils` `type:util` `lang:ts` | `tools/plugins/proto/src/index.ts` | build, lint, test, test-ci, typecheck |
| `mm-py` | tools | `tools/plugins/py` | `scope:utils` `type:util` `lang:ts` | `tools/plugins/py/src/index.ts` | build, lint, test, test-ci, typecheck |
| `mm-rs` | tools | `tools/plugins/rs` | `scope:utils` `type:util` `lang:ts` | `tools/plugins/rs/src/index.ts` | build, lint, test, test-ci, typecheck |
| `mm-svelte` | tools | `tools/plugins/svelte` | `scope:utils` `type:util` `lang:ts` | `tools/plugins/svelte/src/index.ts` | build, lint, test, test-ci, typecheck |
| `mm-ui` | tools | `tools/plugins/ui` | `scope:utils` `type:util` `lang:ts` | `tools/plugins/ui/src/index.ts` | build, lint, test, test-ci, typecheck |
| `proto-contracts` | data-access | `libs/data-access/proto-contracts` | `scope:data-access` `type:interfaces` `lang:proto` | `libs/data-access/proto-contracts/pyproject.toml` | breaking, generate, lint |
| `py-data-access-interfaces` | data-access | `libs/data-access/py-interfaces` | `scope:data-access` `type:interfaces` `lang:py` | `libs/data-access/py-interfaces/pyproject.toml` | lint, test, typecheck |
| `py-data-access-nest` | data-access | `libs/data-access/py-nest` | `scope:data-access` `type:data-access` `lang:py` `provider:nest` | `libs/data-access/py-nest/pyproject.toml` | lint, test, typecheck |
| `py-data-access-redis` | data-access | `libs/data-access/py-redis` | `scope:data-access` `type:data-access` `lang:py` `provider:redis` | `libs/data-access/py-redis/pyproject.toml` | lint, test, typecheck |
| `py-data-access-supabase` | data-access | `libs/data-access/py-supabase` | `scope:data-access` `type:data-access` `lang:py` `provider:supabase` | `libs/data-access/py-supabase/pyproject.toml` | lint, test, test-integration, typecheck |
| `py-reflective-nlp` | data-access | `libs/data-access/py-reflective-nlp` | `scope:data-access` `type:data-access` `lang:py` `provider:reflective-nlp` | `libs/data-access/py-reflective-nlp/pyproject.toml` | lint, test, typecheck |
| `go-utils-core` | utils | `libs/utils/go-core` | `scope:utils` `type:util` `lang:go` | `libs/utils/go-core/go.mod` | build, lint, test |
| `py-utils-common` | utils | `libs/utils/py-common` | `scope:utils` `type:util` `lang:py` | `libs/utils/py-common/pyproject.toml` | lint, test, typecheck |
| `py-utils-nlp` | utils | `libs/utils/py-nlp` | `scope:utils` `type:util` `lang:py` | `libs/utils/py-nlp/pyproject.toml` | lint, test, typecheck |
| `rs-utils-design-tokens` | utils | `libs/utils/rs-design-tokens` | `scope:utils` `type:util` `lang:rust` | `libs/utils/rs-design-tokens/src/lib.rs` | build, lint, test |
| `rs-utils-pose-math` | utils | `libs/utils/rs-pose-math` | `scope:utils` `type:util` `lang:rust` | `libs/utils/rs-pose-math/src/lib.rs` | build, lint, test |
| `utils-ts-core` | utils | `libs/utils/ts-core` | `scope:utils` `type:util` `lang:ts` | `libs/utils/ts-core/src/index.ts` | lint, test, test-ci, typecheck |
| `utils-ts-formatters` | utils | `libs/utils/ts-formatters` | `scope:utils` `type:util` `lang:ts` | `libs/utils/ts-formatters/src/index.ts` | lint, test, test-ci, typecheck |
| `features-ts-reflective-learning` | features | `libs/features/ts-reflective-learning` | `scope:features` `type:feature` `lang:ts` | `libs/features/ts-reflective-learning/src/index.ts` | lint, test, test-ci, typecheck |
| `api-gateway` | app | `apps/api-gateway` | `scope:app` `type:app` `lang:ts` | `apps/api-gateway/src/index.ts` | lint, test, test-ci, typecheck |
| `api-go-realtime-telemetry` | app | `apps/api-go-realtime-telemetry` | `scope:app` `type:app` `lang:go` | `apps/api-go-realtime-telemetry/go.mod` | build, lint, serve, test |
| `api-reflective-learning` | app | `apps/api-reflective-learning` | `scope:app` `type:app` `lang:py` `framework:fastapi` | `apps/api-reflective-learning/pyproject.toml` | emulator-down, emulator-reset, emulator-status, emulator-up, lint, openapi, seed, serve, deploy-context, test, test-integration, typecheck |
| `reflective-learning-web` | app | `apps/reflective-learning-web` | `scope:app` `type:app` `lang:ts` `framework:angular` `ds:material` | `apps/reflective-learning-web/package.json` | build, build-pages, lint, serve, serve-static, test, test-ci, typecheck |
| `reflective-learning-web-e2e` | app | `apps/reflective-learning-web-e2e` | — | `apps/reflective-learning-web-e2e/package.json` | e2e, e2e-ci, e2e-ci--merge-reports, e2e-ci--src/journeys.spec.ts, lint, typecheck |
| `sandbox-expo` | app | `apps/sandbox-expo` | `scope:app` `type:app` `lang:ts` `framework:expo` `ds:paper` | `apps/sandbox-expo/package.json` | build, build-pages, eas-build, eas-build-post-install, eas-build-pre-install, export, install, lint, prebuild, run-android, run-ios, serve, start, submit, test, test-ci, typecheck |
| `sandbox-ng` | app | `apps/sandbox-ng` | `scope:app` `type:app` `lang:ts` `framework:angular` `ds:material` | `apps/sandbox-ng/package.json` | build, build-pages, lint, serve, serve-static, test, test-ci, typecheck |
| `showcase-portal` | app | `apps/showcase-portal` | `scope:app` `type:app` `lang:ts` `framework:react` `ds:material` | `apps/showcase-portal/package.json` | assemble-pages, build, discover-pages, lint, preview-pages, serve, test, test-ci, typecheck |
| `mono-magic` | root | `.` | — | `pyproject.toml` | — |

## 3. Module & Component Map

- **`atomic-design-interfaces`** (`libs/ui/atomic-design-interfaces`): **atoms**: badge.interface, button-toggle.interface, button.interface, check-box.interface, chip.interface, index, progress-indicator.interface, radio-button.interface, slide-toggle.interface, slider.interface, text-input.interface, tool-tip.interface | **molecules**: accordion.interface, alert.interface, avatar.interface, breadcrumbs.interface, card.interface, date-picker.interface, dialog.interface, form-field.interface, index, list-item.interface, menu.interface, pagination.interface, rating.interface, search-bar.interface, select.interface, stepper.interface, tabs.interface, toast.interface | **organisms**: auth-form.interface, chapter-reader.interface, data-table.interface, index, keyword-curation-deck.interface, mcq-quiz-runner.interface, navbar.interface, notification-feed.interface, question-curation-panel.interface, quiz-result-summary.interface, showcase-catalog.interface, sidebar.interface, subjective-quiz-runner.interface, topic-catalog-grid.interface, topic-ingestion-panel.interface | **templates**: assessment.interface, auth.interface, curation-workspace.interface, index, study-reader.interface, topic-library.interface
- **`fl-mat`** (`libs/ui/fl-mat`): **atoms**: badge, button, button_toggle, check_box, chip, progress_indicator, radio_button, slide_toggle, slider, text_input, tool_tip | **molecules**: accordion, alert, avatar, breadcrumbs, card, date_picker, dialog, form_field, list_item, menu, pagination, rating, search_bar, select, stepper, tabs, toast | **organisms**: auth_form, data_table, navbar, notification_feed, organisms, showcase_catalog, sidebar | **templates**: templates
- **`ng-mat`** (`libs/ui/ng-mat`): **atoms**: badge, button, button-toggle, check-box, chip, index, progress-indicator, radio-button, slide-toggle, slider, text-input, tool-tip | **molecules**: accordion, alert, avatar, breadcrumbs, card, date-picker, dialog, form-field, index, list-item, menu, pagination, rating, search-bar, select, stepper, tabs, toast | **organisms**: auth-form, chapter-reader, data-table, index, keyword-curation-deck, mcq-quiz-runner, navbar, notification-feed, question-curation-panel, quiz-result-summary, showcase-catalog, sidebar, subjective-quiz-runner, topic-catalog-grid, topic-ingestion-panel | **templates**: assessment, auth, curation-workspace, index, study-reader, topic-library
- **`react-mui`** (`libs/ui/react-mui`): **atoms**: badge, button, button-toggle, check-box, chip, index, progress-indicator, radio-button, slide-toggle, slider, text-input, tool-tip | **molecules**: accordion, alert, avatar, breadcrumbs, card, date-picker, dialog, form-field, index, list-item, menu, pagination, rating, search-bar, select, stepper, tabs, toast | **organisms**: auth-form, data-table, index, navbar, notification-feed, showcase-catalog, sidebar | **templates**: index
- **`rn-paper`** (`libs/ui/rn-paper`): **atoms**: badge, button, button-toggle, check-box, chip, index, progress-indicator, radio-button, slide-toggle, slider, text-input, tool-tip | **molecules**: accordion, alert, avatar, breadcrumbs, card, date-picker, dialog, form-field, index, list-item, menu, pagination, rating, search-bar, select, stepper, tabs, toast | **organisms**: auth-form, data-table, index, navbar, notification-feed, showcase-catalog, sidebar | **templates**: index
- **`svelte-tw`** (`libs/ui/svelte-tw`): **atoms**: badge, button, button-toggle, check-box, chip, index, progress-indicator, radio-button, slide-toggle, slider, text-input, tool-tip | **molecules**: accordion, alert, avatar, breadcrumbs, card, date-picker, dialog, form-field, index, list-item, menu, pagination, rating, search-bar, select, stepper, tabs, toast | **organisms**: auth-form, data-table, index, navbar, notification-feed, showcase-catalog, sidebar
- **`vue-vuetify`** (`libs/ui/vue-vuetify`): **atoms**: badge, button, button-toggle, check-box, chip, index, progress-indicator, radio-button, slide-toggle, slider, text-input, tool-tip | **molecules**: accordion, alert, avatar, breadcrumbs, card, date-picker, dialog, form-field, index, list-item, menu, pagination, rating, search-bar, select, stepper, tabs, toast | **organisms**: auth-form, data-table, index, navbar, notification-feed, showcase-catalog, sidebar
- **`data-access-ts-firebase`** (`libs/data-access/ts-firebase`): modules: firebase-auth.provider, firebase-error, firebase-firestore.repository, firebase-memory-client, firebase-query-mapper, firebase-realtime.provider, firebase-sdk-client, firebase-storage.provider, firebase-types
- **`data-access-ts-interfaces`** (`libs/data-access/ts-interfaces`): modules: auth, caching, common, payments, proto, realtime, reflective, repository, storage, testing
- **`data-access-ts-nestjs`** (`libs/data-access/ts-nestjs`): modules: auth, core, graphql, microservices, prisma, queues, redis, swagger, ws
- **`data-access-ts-redis`** (`libs/data-access/ts-redis`): modules: redis-cache.provider, redis-error, redis-lock.provider, redis-memory-client, redis-types
- **`data-access-ts-reflective-api`** (`libs/data-access/ts-reflective-api`): modules: generated, reflective-api-error, reflective-api-memory-transport, reflective-api-types, reflective-api.client, reflective-api.contract
- **`data-access-ts-supabase`** (`libs/data-access/ts-supabase`): modules: supabase-auth.provider, supabase-data.repository, supabase-error, supabase-memory-client, supabase-query-mapper, supabase-realtime.provider, supabase-storage.provider, supabase-types
- **`mm-devkit`** (`tools/plugins/devkit`): modules: polyglot-dependencies, tags, workspace-manifests
- **`mm-expo`** (`tools/plugins/expo`): modules: generators/app
- **`mm-fl`** (`tools/plugins/fl`): modules: generators/app, generators/component
- **`mm-go`** (`tools/plugins/go`): modules: generators/app, generators/lib
- **`mm-proto`** (`tools/plugins/proto`): modules: generators/lib
- **`mm-py`** (`tools/plugins/py`): modules: generators/app, generators/lib
- **`mm-rs`** (`tools/plugins/rs`): modules: generators/app, generators/lib
- **`mm-svelte`** (`tools/plugins/svelte`): modules: generators/app, generators/component, generators/lib
- **`mm-ui`** (`tools/plugins/ui`): modules: generators/component
- **`proto-contracts`** (`libs/data-access/proto-contracts`): protos: proto/monomagic/ai/v1/ai.proto, proto/monomagic/auth/v1/auth.proto, proto/monomagic/cache/v1/cache.proto, proto/monomagic/common/v1/errors.proto, proto/monomagic/common/v1/pagination.proto, proto/monomagic/payments/v1/payments.proto, proto/monomagic/realtime/v1/realtime.proto, proto/monomagic/reflective/v1/reflective.proto, proto/monomagic/storage/v1/storage.proto
- **`py-data-access-interfaces`** (`libs/data-access/py-interfaces`): modules: auth, caching, common, payments, proto, realtime, reflective, repository, storage, testing
- **`py-data-access-nest`** (`libs/data-access/py-nest`): modules: py_data_access_nest/auth, py_data_access_nest/core, py_data_access_nest/db, py_data_access_nest/graphql, py_data_access_nest/otel, py_data_access_nest/redis, py_data_access_nest/swagger
- **`py-data-access-redis`** (`libs/data-access/py-redis`): modules: py_data_access_redis/cache_provider, py_data_access_redis/client, py_data_access_redis/errors, py_data_access_redis/lock_provider
- **`py-data-access-supabase`** (`libs/data-access/py-supabase`): modules: py_data_access_supabase/jwt_verifier, py_data_access_supabase/postgres_repository
- **`py-reflective-nlp`** (`libs/data-access/py-reflective-nlp`): modules: py_reflective_nlp/embeddings, py_reflective_nlp/fixtures, py_reflective_nlp/grading, py_reflective_nlp/keyword_questions, py_reflective_nlp/llm_generator, py_reflective_nlp/open_questions, py_reflective_nlp/phrases, py_reflective_nlp/repository, py_reflective_nlp/semantic_keywords, py_reflective_nlp/sources
- **`go-utils-core`** (`libs/utils/go-core`): modules: apperror, logging, retry, telemetry
- **`py-utils-common`** (`libs/utils/py-common`): modules: py_utils_common/errors, py_utils_common/logging, py_utils_common/settings
- **`py-utils-nlp`** (`libs/utils/py-nlp`): modules: py_utils_nlp/cleaning, py_utils_nlp/keywords, py_utils_nlp/masking, py_utils_nlp/segmentation, py_utils_nlp/similarity
- **`rs-utils-design-tokens`** (`libs/utils/rs-design-tokens`): modules: cli, color, emit, main, wcag
- **`rs-utils-pose-math`** (`libs/utils/rs-pose-math`): modules: angle, filter, pose, similarity, vector
- **`utils-ts-core`** (`libs/utils/ts-core`): modules: error, event-bus, result, retry
- **`utils-ts-formatters`** (`libs/utils/ts-formatters`): modules: crafting, currency, datetime
- **`features-ts-reflective-learning`** (`libs/features/ts-reflective-learning`): modules: controllers, core, mappers, testing
- **`api-gateway`** (`apps/api-gateway`): modules: gateway-modules, gateway-server
- **`api-go-realtime-telemetry`** (`apps/api-go-realtime-telemetry`): modules: cmd, internal
- **`api-reflective-learning`** (`apps/api-reflective-learning`): modules: api_reflective_learning/auth, api_reflective_learning/content, api_reflective_learning/errors, api_reflective_learning/ingestion, api_reflective_learning/main, api_reflective_learning/openapi, api_reflective_learning/records, api_reflective_learning/routes_curation, api_reflective_learning/routes_ingest, api_reflective_learning/routes_progress, api_reflective_learning/routes_quiz, api_reflective_learning/routes_topics, api_reflective_learning/seed, api_reflective_learning/settings, api_reflective_learning/store, api_reflective_learning/wire
- **`reflective-learning-web`** (`apps/reflective-learning-web`): modules: app/app, app/app.config, app/app.routes, app/core, app/pages, environments/app-environment, environments/environment, theme/_overrides.scss, theme/_palette.scss
- **`sandbox-expo`** (`apps/sandbox-expo`): modules: app/(tabs), app/+not-found, app/_layout, components/atoms-playground, components/molecules-playground, components/sandbox-playgrounds.spec, components/theme-context, components/theme-settings, components/welcome, components/welcome.spec
- **`sandbox-ng`** (`apps/sandbox-ng`): modules: app/app, app/app.config, app/app.html, app/app.routes, app/app.scss, app/pages
- **`showcase-portal`** (`apps/showcase-portal`): modules: app/app, app/app.spec, app/coverage-explorer, app/portal-card-grid, app/portal-types

## 4. Workspace Skills, Agents & Docs

### Skills (`.gemini/skills/`)
- **`co-pilot-mode`** ([SKILL.md](.gemini/skills/co-pilot-mode/SKILL.md)): Opt-in teaching mode where the owner writes the code and the agent guides, explains, reviews and corrects it instead of writing it. Use w...
- **`code-doc-generator`** ([SKILL.md](.gemini/skills/code-doc-generator/SKILL.md)): Generates and audits thorough inline code documentation (TSDoc/JSDoc, Google-style Python docstrings, Dartdoc, Rustdoc, Godoc, Protobuf c...
- **`coverage-and-quality`** ([SKILL.md](.gemini/skills/coverage-and-quality/SKILL.md)): Runs and configures unit test coverage, Storybook browser test coverage, static analysis (lint), and typechecking across JS/TS (Vitest V8...
- **`data-access-provider`** ([SKILL.md](.gemini/skills/data-access-provider/SKILL.md)): Designs and scaffolds contract-first data-access libraries under libs/data-access/*, starting from Protobuf wire schemas in libs/data-acc...
- **`engineering-standards`** ([SKILL.md](.gemini/skills/engineering-standards/SKILL.md)): Enforces mono-magic's mandatory SOLID architecture, clean code, performance hygiene, secure coding (ReDoS-safe regexes, untrusted input),...
- **`git-workflow`** ([SKILL.md](.gemini/skills/git-workflow/SKILL.md)): Mandatory Git branching, micro-atomic commit discipline, Conventional Commits, and GitHub CLI (gh) PR/issue workflow for mono-magic. Enfo...
- **`grill-me`** ([SKILL.md](.gemini/skills/grill-me/SKILL.md)): Deep, structured architectural interview skill. Walks systematically through every branch of the design tree (problem/scope, domain bound...
- **`interactive-stories`** ([SKILL.md](.gemini/skills/interactive-stories/SKILL.md)): Designs and implements comprehensive, state-complete interactive Storybook stories (react-mui, ng-mat, rn-paper, vue-vuetify, svelte-tw) ...
- **`polyglot-ui-component`** ([SKILL.md](.gemini/skills/polyglot-ui-component/SKILL.md)): Designs and implements an Atomic Design UI component (Atom, Molecule, Organism, or Template) with 1:1 contract parity across @mono-magic/...
- **`polyglot-unit-testing`** ([SKILL.md](.gemini/skills/polyglot-unit-testing/SKILL.md)): Writes, audits, and executes comprehensive unit and contract compliance tests across TypeScript/JavaScript (Vitest V8 for Node, React 19,...
- **`project-readme-standard`** ([SKILL.md](.gemini/skills/project-readme-standard/SKILL.md)): Authors and audits project-level README.md files under libs/<domain>/<project>/ and apps/<app>/ with applicability-scoped sections: Offic...
- **`python-uv-service`** ([SKILL.md](.gemini/skills/python-uv-service/SKILL.md)): Standards and runbook for developing Python >=3.12 libraries (libs/*/py-*) and FastAPI microservices (apps/api-*) inside mono-magic's uv ...
- **`repo-updater`** ([SKILL.md](.gemini/skills/repo-updater/SKILL.md)): Synchronizes repository-level documentation and indexes after completing any task: regenerates REPO_INDEX.md, syncs per-library and root ...
- **`roadmap-tracker`** ([SKILL.md](.gemini/skills/roadmap-tracker/SKILL.md)): Reads, plans, validates, and updates milestone progress in ROADMAP.md. Use when the user asks what to work on next, wants to plan a task ...
- **`rust-go-systems`** ([SKILL.md](.gemini/skills/rust-go-systems/SKILL.md)): Standards and runbook for developing Rust crates (libs/*/rs-*, apps/*) and Go modules (libs/*/go-*, apps/*) inside mono-magic's Cargo and...
- **`storybook-visual-testing`** ([SKILL.md](.gemini/skills/storybook-visual-testing/SKILL.md)): Manages Storybook Vitest browser testing, storybook-addon-vis visual regression baselines (__vis__/*/__baselines__), visual failure diff ...
- **`token-budget-guardrails`** ([SKILL.md](.gemini/skills/token-budget-guardrails/SKILL.md)): Enforces token-budget, rate-limit, and tool-call guardrails for /teamwork, swarm, and parallel subagent tasks. Mandates index-first disco...
- **`ui-fl-mat`** ([SKILL.md](.gemini/skills/ui-fl-mat/SKILL.md)): Designs and implements a Flutter >=3.50 Material 3 Atomic Design widget in libs/ui/fl-mat following the Root Framework Superset + Smart P...
- **`ui-ng-mat`** ([SKILL.md](.gemini/skills/ui-ng-mat/SKILL.md)): Designs and implements an Angular 22 + Angular Material v22 Atomic Design component in libs/ui/ng-mat following the Root Framework Supers...
- **`ui-react-mui`** ([SKILL.md](.gemini/skills/ui-react-mui/SKILL.md)): Designs and implements a React 19 + MUI v9 (@mui/material) Atomic Design component in libs/ui/react-mui following the Root Framework Supe...
- **`ui-rn-paper`** ([SKILL.md](.gemini/skills/ui-rn-paper/SKILL.md)): Designs and implements an Expo 56 / React Native 0.85 + React Native Paper v5 Atomic Design component in libs/ui/rn-paper following the R...
- **`ui-svelte-tw`** ([SKILL.md](.gemini/skills/ui-svelte-tw/SKILL.md)): Designs and implements a Svelte 5 (runes) + Tailwind CSS v4 + Bits UI Atomic Design component in libs/ui/svelte-tw following the Root Fra...
- **`ui-vue-vuetify`** ([SKILL.md](.gemini/skills/ui-vue-vuetify/SKILL.md)): Designs and implements a Vue 3.5 + Vuetify 3.12 Atomic Design SFC component in libs/ui/vue-vuetify following the Root Framework Superset ...

### Specialist Agents (`.gemini/agents/`)
- **`code-doc-generator`**: [.gemini/agents/code-doc-generator.md](.gemini/agents/code-doc-generator.md)
- **`data-access-architect`**: [.gemini/agents/data-access-architect.md](.gemini/agents/data-access-architect.md)
- **`interactive-story-specialist`**: [.gemini/agents/interactive-story-specialist.md](.gemini/agents/interactive-story-specialist.md)
- **`polyglot-ui-architect`**: [.gemini/agents/polyglot-ui-architect.md](.gemini/agents/polyglot-ui-architect.md)
- **`polyglot-unit-test-specialist`**: [.gemini/agents/polyglot-unit-test-specialist.md](.gemini/agents/polyglot-unit-test-specialist.md)
- **`qa-visual-coverage-specialist`**: [.gemini/agents/qa-visual-coverage-specialist.md](.gemini/agents/qa-visual-coverage-specialist.md)
- **`repo-updater`**: [.gemini/agents/repo-updater.md](.gemini/agents/repo-updater.md)

### Custom Slash Commands (`.gemini/commands/`): `/add-data-access`, `/add-fl-mat-component`, `/add-ng-mat-component`, `/add-polyglot-util`, `/add-react-mui-component`, `/add-rn-paper-component`, `/add-svelte-tw-component`, `/add-ui-component`, `/add-vue-vuetify-component`, `/atomic-commit`, `/audit-ui-parity`, `/co-pilot`, `/coverage-report`, `/doc-gen`, `/grill-me`, `/monitor-ci`, `/pre-pr-check`, `/roadmap`, `/unit-test`, `/update-project-readmes`, `/update-repo`, `/visual-test`, `/write-stories`

### Roadmaps & Blueprints: [ROADMAP.md](ROADMAP.md) | [PORTFOLIO_IDEAS.md](PORTFOLIO_IDEAS.md) | [docs/projects/bpmn-claims-studio.md](docs/projects/bpmn-claims-studio.md) | [docs/projects/couples-journal.md](docs/projects/couples-journal.md) | [docs/projects/flow-ui-builder.md](docs/projects/flow-ui-builder.md) | [docs/projects/knitted-showcase.md](docs/projects/knitted-showcase.md) | [docs/projects/ml-rl-data-pipeline.md](docs/projects/ml-rl-data-pipeline.md) | [docs/projects/osm-ev-truck-routing.md](docs/projects/osm-ev-truck-routing.md) | [docs/projects/playwright-qa-explorer.md](docs/projects/playwright-qa-explorer.md) | [docs/projects/quanti-fit.md](docs/projects/quanti-fit.md) | [docs/projects/reflective-learning.md](docs/projects/reflective-learning.md) | [docs/projects/sensor-lidar-controller.md](docs/projects/sensor-lidar-controller.md) | [docs/projects/smarthome-mqtt-hub.md](docs/projects/smarthome-mqtt-hub.md)
