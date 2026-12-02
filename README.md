# mono-magic

A polyglot monorepo powered by **Nx**, **pnpm**, **uv**, **Flutter**, **Rust (Cargo)**, and **Go**, designed to build reusable **Atomic Design UI libraries**, **contract-first `data-access` wrappers**, and **pure shared `utils`** that accelerate multi-platform applications and polyglot microservices.

- **Roadmap & Milestones**: [ROADMAP.md](ROADMAP.md) · [REPO_INDEX.md](REPO_INDEX.md)
- **Live Component Showcases (GitHub Pages)**: [https://sukrutsathaye.github.io/mono-magic/](https://sukrutsathaye.github.io/mono-magic/)
- **AI Orchestration Rules & Skills**: [GEMINI.md](GEMINI.md) · [AGENTS.md](AGENTS.md) · [`.gemini/`](.gemini/)

## Tech Stack & Tooling

- **Monorepo & Orchestration**: [Nx](https://nx.dev) (`v24.0.6`) with Nx Cloud
- **JavaScript / TypeScript**: [pnpm](https://pnpm.io) (`v12.18.0`) & TypeScript (`~6.0.0`)
- **UI Frameworks & Design Systems**:
  - React 19 (`@mui/material` v9)
  - Angular 22 (`@angular/material` v22)
  - Expo 56 / React Native 0.85 (`react-native-paper` v5 + `react-native-web`)
  - Flutter (`>=3.50`, Material 3 + `Widgetbook` v3)
  - Vue 3 (`vuetify` v3)
  - Svelte 5 (`tailwindcss` v4)
- **Visual & Unit Testing**: [Vitest](https://vitest.dev) (`v4`), `@storybook/addon-vitest`, [`storybook-addon-vis`](https://repobuddy.github.io/visual-testing/), Playwright browser mode, and `flutter_test`
- **Python**: [uv](https://docs.astral.sh/uv/) workspaces (`Python >=3.12`)
- **Systems & Backend**: Rust (Cargo workspace), Go (`go.work` workspace), and Protobuf (`buf`)
- **CI / CD**:
  - `.github/workflows/ci.yml` — Nx affected checks (`lint`, `typecheck`, `test`, `build`) across polyglot toolchains with Nx Cloud self-healing CI
  - `.github/workflows/storybook-gh-pages.yml` — Automated discovery, build, coverage collection, and deployment of all Storybooks and Flutter Widgetbooks to GitHub Pages (on `main` and `dev`)

## Workspace Structure

```text
mono-magic/
├── .agents/                          # Workspace agent skills & skill registry (skills.json)
├── .gemini/                          # Primary AI orchestrator (skills, slash commands, agent profiles, settings)
├── apps/                             # Deployable applications & polyglot microservices
│   ├── api-gateway/                  # NestJS BFF / API gateway (REST, GraphQL, OpenAPI, WebSocket, RPC)
│   ├── api-go-realtime-telemetry/    # Go real-time telemetry aggregator & webhook/event router
│   ├── api-reflective-learning/      # FastAPI service + Supabase migrations for the Reflective Learning app
│   ├── reflective-learning-web/      # Angular 22 Reflective Learning app (ng-mat templates + features controllers)
│   ├── reflective-learning-web-e2e/  # Playwright journeys for reflective-learning-web against the local stack
│   ├── sandbox-expo/                 # Expo SDK 56 (expo-router) kitchen-sink sandbox for @mono-magic/rn-paper
│   ├── sandbox-ng/                   # Angular 22 standalone kitchen-sink sandbox for @mono-magic/ng-mat
│   └── showcase-portal/              # React 19 + @mono-magic/react-mui GitHub Pages showcase & coverage portal
├── libs/                             # Strictly 4 domain directories:
│   ├── data-access/                  # Contract-first Protobuf/TS/Py interfaces & BaaS/domain providers
│   │   ├── proto-contracts/          # Canonical Protobuf (buf) wire schemas & DTOs
│   │   ├── ts-interfaces/            # TypeScript data-access interfaces & contract test suites
│   │   ├── py-interfaces/            # Python async Protocol interfaces & pytest contract suites
│   │   ├── ts-firebase/              # Firebase Auth, Firestore, Realtime & Storage providers
│   │   ├── ts-supabase/              # Supabase Auth, Data, Realtime & Storage providers
│   │   ├── py-supabase/              # Python Supabase JWT verifier & Postgres JSONB repository
│   │   ├── ts-nestjs/                # NestJS modular data-access silo (auth, Redis, GraphQL, Swagger, WS, RPC)
│   │   ├── py-nest/                  # NestJS-inspired FastAPI framework silo for Python services
│   │   ├── ts-redis/                 # TypeScript Redis/Valkey cache & distributed-lock providers
│   │   ├── py-redis/                 # Python Redis/Valkey cache & distributed-lock providers
│   │   ├── ts-reflective-api/        # Reflective Learning TypeScript API client
│   │   └── py-reflective-nlp/        # Reflective Learning Python NLP & repository providers
│   ├── features/                     # Domain feature modules composing ui, data-access, and utils
│   │   └── ts-reflective-learning/   # Reflective Learning framework-agnostic state controllers
│   ├── ui/
│   │   ├── atomic-design-interfaces/ # Framework-agnostic Atomic Design TypeScript contracts
│   │   ├── proto-ui-contracts/       # Protobuf UI contracts (design tokens, enums, PageGraph AST)
│   │   ├── react-mui/                # React + MUI Material UI library + Storybook
│   │   ├── ng-mat/                   # Angular + Angular Material UI library + Storybook
│   │   ├── rn-paper/                 # Expo/React Native + React Native Paper + Storybook (web preview)
│   │   ├── fl-mat/                   # Flutter Material 3 Dart package + Widgetbook
│   │   ├── vue-vuetify/              # Vue 3 + Vuetify UI library + Storybook
│   │   └── svelte-tw/                # Svelte 5 + Tailwind UI library + Storybook
│   └── utils/                        # Pure, stateless, framework- and vendor-agnostic helper libraries
│       ├── ts-core/                  # Core TS primitives (Result, Error, EventBus, Retry)
│       ├── ts-formatters/            # TS domain-agnostic formatters (currency, datetime, crafting)
│       ├── py-common/                # Python shared settings, logging, and error utilities
│       ├── py-nlp/                   # Python NLP cleaning, keywords, masking, segmentation, similarity
│       ├── rs-pose-math/             # Rust pose & geometry math library
│       ├── rs-design-tokens/         # Rust design-token utilities
│       └── go-core/                  # Go core utility library
├── tools/
│   ├── plugins/                      # First-party Nx plugins: @mm/{devkit,py,go,rs,fl,svelte,expo,proto,ui} (generators & polyglot graph hooks)
│   ├── ci/coverage-metrics.json      # Tracked polyglot unit test coverage metrics manifest
│   ├── ci/generate-repo-index.mjs    # REPO_INDEX.md generator & drift checker
│   ├── ci/storybook-pages.mjs        # Showcase & coverage discovery, build, and GitHub Pages portal assembler
│   └── ci/sync-readmes-and-coverage.mjs # Automated per-library & root README coverage table synchronizer
├── AGENTS.md                         # Nx & workspace agent rules
├── GEMINI.md                         # Gemini CLI / Antigravity specifics (shared rules live in AGENTS.md)
├── REPO_INDEX.md                     # Auto-generated workspace project & module index
├── ROADMAP.md                        # Chronological phase roadmap & domain deliverable checklists
├── Cargo.toml                        # Rust workspace configuration
├── go.work                           # Go workspace configuration
├── nx.json                           # Nx workspace configuration
├── package.json                      # Root Node/pnpm configuration
├── pnpm-workspace.yaml               # pnpm workspace packages
└── pyproject.toml                    # Python / uv workspace configuration
```

## Workspace Dependency Graph (Nx)

> Auto-synced by `node tools/ci/sync-readmes-and-coverage.mjs` from `pnpm nx graph`. Explore the full interactive graph on GitHub Pages: [https://sukrutsathaye.github.io/mono-magic/#/graph](https://sukrutsathaye.github.io/mono-magic/#/graph)

<!-- NX_GRAPH:START -->
```mermaid
flowchart LR
  subgraph apps["Apps (apps/)"]
    api_gateway["api-gateway"]
    api_go_realtime_telemetry["api-go-realtime-telemetry"]
    api_reflective_learning["api-reflective-learning"]
    reflective_learning_web["reflective-learning-web"]
    reflective_learning_web_e2e["reflective-learning-web-e2e"]
    sandbox_expo["sandbox-expo"]
    sandbox_ng["sandbox-ng"]
    showcase_portal["showcase-portal"]
  end
  subgraph features["Features (libs/features/)"]
    features_ts_reflective_learning["features-ts-reflective-learning"]
  end
  subgraph ui["UI Libraries (libs/ui/)"]
    atomic_design_interfaces["atomic-design-interfaces"]
    fl_mat["fl-mat"]
    ng_mat["ng-mat"]
    proto_ui_contracts["proto-ui-contracts"]
    react_mui["react-mui"]
    rn_paper["rn-paper"]
    svelte_tw["svelte-tw"]
    vue_vuetify["vue-vuetify"]
  end
  subgraph data_access["Data Access (libs/data-access/)"]
    data_access_ts_firebase["data-access-ts-firebase"]
    data_access_ts_interfaces["data-access-ts-interfaces"]
    data_access_ts_nestjs["data-access-ts-nestjs"]
    data_access_ts_redis["data-access-ts-redis"]
    data_access_ts_reflective_api["data-access-ts-reflective-api"]
    data_access_ts_supabase["data-access-ts-supabase"]
    proto_contracts["proto-contracts"]
    py_data_access_interfaces["py-data-access-interfaces"]
    py_data_access_nest["py-data-access-nest"]
    py_data_access_redis["py-data-access-redis"]
    py_data_access_supabase["py-data-access-supabase"]
    py_reflective_nlp["py-reflective-nlp"]
  end
  subgraph utils["Utilities (libs/utils/)"]
    go_utils_core["go-utils-core"]
    py_utils_common["py-utils-common"]
    py_utils_nlp["py-utils-nlp"]
    rs_utils_design_tokens["rs-utils-design-tokens"]
    rs_utils_pose_math["rs-utils-pose-math"]
    utils_ts_core["utils-ts-core"]
    utils_ts_formatters["utils-ts-formatters"]
  end
  subgraph tools["Nx Plugins (tools/plugins/)"]
    mm_devkit["mm-devkit"]
    mm_expo["mm-expo"]
    mm_fl["mm-fl"]
    mm_go["mm-go"]
    mm_proto["mm-proto"]
    mm_py["mm-py"]
    mm_rs["mm-rs"]
    mm_svelte["mm-svelte"]
    mm_ui["mm-ui"]
  end

  api_gateway --> data_access_ts_interfaces
  api_gateway --> data_access_ts_nestjs
  api_go_realtime_telemetry --> go_utils_core
  api_reflective_learning --> py_data_access_interfaces
  api_reflective_learning --> py_data_access_supabase
  api_reflective_learning --> py_reflective_nlp
  api_reflective_learning --> py_utils_nlp
  atomic_design_interfaces --> proto_ui_contracts
  data_access_ts_firebase --> data_access_ts_interfaces
  data_access_ts_firebase --> utils_ts_core
  data_access_ts_interfaces --> proto_contracts
  data_access_ts_interfaces --> utils_ts_core
  data_access_ts_nestjs --> data_access_ts_interfaces
  data_access_ts_nestjs --> data_access_ts_redis
  data_access_ts_nestjs --> utils_ts_core
  data_access_ts_redis --> data_access_ts_interfaces
  data_access_ts_redis --> utils_ts_core
  data_access_ts_reflective_api --> api_reflective_learning
  data_access_ts_reflective_api --> data_access_ts_interfaces
  data_access_ts_reflective_api --> utils_ts_core
  data_access_ts_supabase --> data_access_ts_interfaces
  data_access_ts_supabase --> utils_ts_core
  features_ts_reflective_learning --> atomic_design_interfaces
  features_ts_reflective_learning --> data_access_ts_interfaces
  features_ts_reflective_learning --> utils_ts_core
  mm_expo --> mm_devkit
  mm_fl --> mm_devkit
  mm_go --> mm_devkit
  mm_proto --> mm_devkit
  mm_py --> mm_devkit
  mm_rs --> mm_devkit
  mm_svelte --> mm_devkit
  mm_ui --> mm_devkit
  mm_ui --> mm_fl
  mm_ui --> mm_svelte
  ng_mat --> atomic_design_interfaces
  py_data_access_interfaces --> proto_contracts
  py_data_access_nest --> py_data_access_interfaces
  py_data_access_nest --> py_data_access_redis
  py_data_access_redis --> py_data_access_interfaces
  py_data_access_supabase --> py_data_access_interfaces
  py_reflective_nlp --> py_data_access_interfaces
  py_reflective_nlp --> py_utils_common
  py_reflective_nlp --> py_utils_nlp
  react_mui --> atomic_design_interfaces
  reflective_learning_web_e2e --> reflective_learning_web
  reflective_learning_web --> atomic_design_interfaces
  reflective_learning_web --> data_access_ts_interfaces
  reflective_learning_web --> data_access_ts_reflective_api
  reflective_learning_web --> features_ts_reflective_learning
  reflective_learning_web --> ng_mat
  reflective_learning_web --> utils_ts_core
  rn_paper --> atomic_design_interfaces
  sandbox_expo --> rn_paper
  sandbox_ng --> atomic_design_interfaces
  sandbox_ng --> ng_mat
  showcase_portal --> atomic_design_interfaces
  showcase_portal --> react_mui
  svelte_tw --> atomic_design_interfaces
  vue_vuetify --> atomic_design_interfaces
```
<!-- NX_GRAPH:END -->

## Applications & Services (`apps/`)

Thin deployable apps and `apps/api-*` microservices that compose the libraries below. Every app keeps its own `README.md` with setup and run instructions; `node tools/ci/sync-readmes-and-coverage.mjs --check` fails CI when an app or library is missing from this README.

| Nx Project | Location & Detailed Docs | Language / Stack | Role |
| --- | --- | --- | --- |
| `api-gateway` | `apps/api-gateway` ([README.md](apps/api-gateway/README.md)) | TypeScript (NestJS) | BFF / API gateway unifying REST, GraphQL, OpenAPI / Scalar, WebSocket and microservice RPC |
| `api-go-realtime-telemetry` | `apps/api-go-realtime-telemetry` ([README.md](apps/api-go-realtime-telemetry/README.md)) | Go (`go.work`) | Low-latency telemetry aggregator and webhook/event router for live conferencing rooms |
| `api-reflective-learning` | `apps/api-reflective-learning` ([README.md](apps/api-reflective-learning/README.md)) | Python (`uv`, FastAPI) | Reflective Learning API: topics, ingestion, quizzes, curation; Supabase Auth + Postgres |
| `reflective-learning-web` | `apps/reflective-learning-web` ([README.md](apps/reflective-learning-web/README.md)) | TypeScript (Angular 22, zoneless) | Reflective Learning web app: library, reader, quizzes and curation on ng-mat templates |
| `reflective-learning-web-e2e` | `apps/reflective-learning-web-e2e` ([README.md](apps/reflective-learning-web-e2e/README.md)) | TypeScript (Playwright) | End-to-end journeys for `reflective-learning-web` against the local Supabase emulator and API |
| `sandbox-expo` | `apps/sandbox-expo` ([README.md](apps/sandbox-expo/README.md)) | TypeScript (Expo SDK 56, `expo-router`) | Kitchen-sink sandbox for `@mono-magic/rn-paper` on iOS, Android and web |
| `sandbox-ng` | `apps/sandbox-ng` ([README.md](apps/sandbox-ng/README.md)) | TypeScript (Angular 22) | Kitchen-sink sandbox for `@mono-magic/ng-mat` components and Material 3 themes |
| `showcase-portal` | `apps/showcase-portal` ([README.md](apps/showcase-portal/README.md)) | TypeScript (React 19, Vite) | GitHub Pages portal for every Storybook, Widgetbook and coverage report |

## Polyglot UI Libraries (`libs/ui/`)

Each UI library follows **Atomic Design** (`atoms/`, `molecules/`, `organisms/`, `templates/`) backed by framework-agnostic contracts in `@mono-magic/atomic-design-interfaces` (and mirrored in Dart models for Flutter):

| Nx Project | Package & Detailed Docs | Framework & Design System | Component Catalog | Unit Coverage | Live Showcase (GitHub Pages) |
| --- | --- | --- | --- | --- | --- |
| `atomic-design-interfaces` | `@mono-magic/atomic-design-interfaces` ([README.md](libs/ui/atomic-design-interfaces/README.md)) | Framework-agnostic TypeScript | 11 Atoms · 17 Molecules | <!-- COV:atomic-design-interfaces -->**100.0%** lines / **100.0%** branches<!-- /COV:atomic-design-interfaces --> | [Coverage Report](https://sukrutsathaye.github.io/mono-magic/coverage/atomic-design-interfaces/) |
| `react-mui` | `@mono-magic/react-mui` ([README.md](libs/ui/react-mui/README.md)) | React 19 + MUI Material | Storybook (`@storybook/react-vite`) | <!-- COV:react-mui -->**95.4%** lines / **89.4%** branches<!-- /COV:react-mui --> | [react-mui Storybook](https://sukrutsathaye.github.io/mono-magic/react-mui/) |
| `ng-mat` | `@mono-magic/ng-mat` ([README.md](libs/ui/ng-mat/README.md)) | Angular 22 + Angular Material | Storybook (`@storybook/angular-vite`) | <!-- COV:ng-mat -->**95.9%** lines / **84.0%** branches<!-- /COV:ng-mat --> | [ng-mat Storybook](https://sukrutsathaye.github.io/mono-magic/ng-mat/) |
| `rn-paper` | `@mono-magic/rn-paper` ([README.md](libs/ui/rn-paper/README.md)) | Expo / React Native + RN Paper | Storybook (`@storybook/react-vite` + `react-native-web`) | <!-- COV:rn-paper -->**95.0%** lines / **87.0%** branches<!-- /COV:rn-paper --> | [rn-paper Storybook](https://sukrutsathaye.github.io/mono-magic/rn-paper/) |
| `fl-mat` | `fl_mat` ([README.md](libs/ui/fl-mat/README.md)) | Flutter Material 3 | Widgetbook (`lib/widgetbook.dart`) | <!-- COV:fl-mat -->**92.9%** lines / **92.9%** branches<!-- /COV:fl-mat --> | [fl-mat Widgetbook](https://sukrutsathaye.github.io/mono-magic/fl-mat/) |
| `vue-vuetify` | `@mono-magic/vue-vuetify` ([README.md](libs/ui/vue-vuetify/README.md)) | Vue 3 + Vuetify | Storybook (`@storybook/vue3-vite`) | <!-- COV:vue-vuetify -->**90.0%** lines / **82.3%** branches<!-- /COV:vue-vuetify --> | [vue-vuetify Storybook](https://sukrutsathaye.github.io/mono-magic/vue-vuetify/) |
| `svelte-tw` | `@mono-magic/svelte-tw` ([README.md](libs/ui/svelte-tw/README.md)) | Svelte 5 + Tailwind | Storybook (`@storybook/svelte-vite`) | <!-- COV:svelte-tw -->**95.9%** lines / **83.6%** branches<!-- /COV:svelte-tw --> | [svelte-tw Storybook](https://sukrutsathaye.github.io/mono-magic/svelte-tw/) |
| `proto-ui-contracts` | `libs/ui/proto-ui-contracts` ([README.md](libs/ui/proto-ui-contracts/README.md)) | Protobuf (`buf`) | Design tokens, enums and the XYFlow `PageGraph` AST (`monomagic.ui.v1`) | `buf lint` | — |

> **Unified GitHub Pages Showcase & Coverage Portal**: [https://sukrutsathaye.github.io/mono-magic/](https://sukrutsathaye.github.io/mono-magic/)

### Implemented Atomic Design Components

`react-mui`, `ng-mat`, `rn-paper`, and `fl-mat` maintain 1:1 parity across **11 Atoms** and **17 Molecules** (`vue-vuetify` and `svelte-tw` currently implement all **11 Atoms**):

- **Atoms (`11`)**:
  - `Badge`, `Button`, `ButtonToggle`, `CheckBox`, `Chip`, `ProgressIndicator`, `RadioButton`, `SlideToggle`, `Slider`, `TextInput`, `ToolTip`
- **Molecules (`17`)**:
  - `Accordion`, `Alert`, `Avatar`, `Breadcrumbs`, `Card`, `DatePicker`, `Dialog`, `FormField`, `ListItem`, `Menu`, `Pagination`, `Rating`, `SearchBar`, `Select`, `Stepper`, `Tabs`, `Toast`
- **Core Organisms (`6`)**: `AuthForm`, `DataTable`, `Navbar`, `NotificationFeed`, `ShowcaseCatalog`, `Sidebar`.
- **Reflective Learning Organisms (ng-mat first)**: `TopicCatalogGrid`, `ChapterReader`, `McqQuizRunner`, `SubjectiveQuizRunner`, `KeywordCurationDeck`, `QuestionCurationPanel`, `TopicIngestionPanel`, `QuizResultSummary`; other libraries follow in parity issues.
- **Templates (ng-mat first)**: Reflective Learning `AuthTemplate`, `TopicLibraryTemplate`, `StudyReaderTemplate`, `AssessmentTemplate`, `CurationWorkspaceTemplate`; other libraries follow on the [ROADMAP.md](ROADMAP.md).

## Data-Access Libraries (`libs/data-access/`)

Contract-first data-access layer backed by Protobuf (`buf`) wire schemas, idiomatic TypeScript/Python interfaces with shared Contract Compliance Test Suites, and concrete provider implementations:

| Nx Project | Location & Detailed Docs | Language / Stack | Role | Unit Coverage |
| --- | --- | --- | --- | --- |
| `proto-contracts` | `libs/data-access/proto-contracts` ([README.md](libs/data-access/proto-contracts/README.md)) | Protobuf (`buf`) | Canonical wire DTOs, errors, pagination, auth, storage, realtime, payments | <!-- COV:proto-contracts -->`buf lint` (100%)<!-- /COV:proto-contracts --> |
| `data-access-ts-interfaces` | `libs/data-access/ts-interfaces` ([README.md](libs/data-access/ts-interfaces/README.md)) | TypeScript | Provider interfaces + shared contract compliance test suites | <!-- COV:data-access-ts-interfaces -->**100.0%** lines / **97.0%** branches<!-- /COV:data-access-ts-interfaces --> |
| `py-data-access-interfaces` | `libs/data-access/py-interfaces` ([README.md](libs/data-access/py-interfaces/README.md)) | Python (`uv`) | Async `Protocol` interfaces + shared pytest contract suites | <!-- COV:py-data-access-interfaces -->**99.7%** lines / **99.7%** branches<!-- /COV:py-data-access-interfaces --> |
| `data-access-ts-firebase` | `libs/data-access/ts-firebase` ([README.md](libs/data-access/ts-firebase/README.md)) | TypeScript | Firebase Auth, Firestore, Realtime, Storage providers + Docker emulator suite | <!-- COV:data-access-ts-firebase -->**91.9%** lines / **81.9%** branches<!-- /COV:data-access-ts-firebase --> |
| `data-access-ts-supabase` | `libs/data-access/ts-supabase` ([README.md](libs/data-access/ts-supabase/README.md)) | TypeScript | Supabase Auth, Data, Realtime, Storage providers + Docker emulator suite | <!-- COV:data-access-ts-supabase -->**95.1%** lines / **81.5%** branches<!-- /COV:data-access-ts-supabase --> |
| `py-data-access-supabase` | `libs/data-access/py-supabase` ([README.md](libs/data-access/py-supabase/README.md)) | Python (`uv`) | Supabase JWT verification + async Postgres JSONB repository | <!-- COV:py-data-access-supabase -->**97.3%** lines / **97.3%** branches<!-- /COV:py-data-access-supabase --> |
| `data-access-ts-reflective-api` | `libs/data-access/ts-reflective-api` ([README.md](libs/data-access/ts-reflective-api/README.md)) | TypeScript | Reflective Learning API client + in-memory transport | <!-- COV:data-access-ts-reflective-api -->**94.8%** lines / **83.2%** branches<!-- /COV:data-access-ts-reflective-api --> |
| `py-reflective-nlp` | `libs/data-access/py-reflective-nlp` ([README.md](libs/data-access/py-reflective-nlp/README.md)) | Python (`uv`) | Reflective Learning NLP grading, LLM generator, and repository providers | <!-- COV:py-reflective-nlp -->**89.2%** lines / **89.2%** branches<!-- /COV:py-reflective-nlp --> |
| `data-access-ts-nestjs` | `libs/data-access/ts-nestjs` ([README.md](libs/data-access/ts-nestjs/README.md)) | TypeScript (NestJS) | Modular NestJS silo: auth guards, repositories, Redis, GraphQL, Swagger/Scalar, queues, WebSocket, microservices | Vitest |
| `py-data-access-nest` | `libs/data-access/py-nest` ([README.md](libs/data-access/py-nest/README.md)) | Python (`uv`, FastAPI) | NestJS-inspired FastAPI framework silo with `lifespan` DI singletons and optional extras | Pytest |
| `data-access-ts-redis` | `libs/data-access/ts-redis` ([README.md](libs/data-access/ts-redis/README.md)) | TypeScript | Redis/Valkey `ICacheProvider` and `IDistributedLock` providers | Vitest |
| `py-data-access-redis` | `libs/data-access/py-redis` ([README.md](libs/data-access/py-redis/README.md)) | Python (`uv`) | Redis/Valkey `CacheProvider` and `DistributedLock` providers | Pytest |

## Feature Libraries (`libs/features/`)

Framework-agnostic domain state that composes `ui` contracts, `data-access` interfaces and `utils` (`>= 80%` unit coverage threshold):

| Nx Project | Location & Detailed Docs | Language | Role | Unit Coverage |
| --- | --- | --- | --- | --- |
| `features-ts-reflective-learning` | `libs/features/ts-reflective-learning` ([README.md](libs/features/ts-reflective-learning/README.md)) | TypeScript | Reflective Learning library, reader, quiz, curation and ingestion controllers + DTO mappers | <!-- COV:features-ts-reflective-learning -->**99.7%** lines / **98.8%** branches<!-- /COV:features-ts-reflective-learning --> |

## Polyglot Utility Libraries (`libs/utils/`)

Pure, stateless, framework- and vendor-agnostic utilities (`>= 90%` unit coverage threshold):

| Nx Project | Location & Detailed Docs | Language | Capabilities | Unit Coverage |
| --- | --- | --- | --- | --- |
| `utils-ts-core` | `libs/utils/ts-core` ([README.md](libs/utils/ts-core/README.md)) | TypeScript | `Result`, typed errors, event bus, retry helpers | <!-- COV:utils-ts-core -->**97.3%** lines / **97.9%** branches<!-- /COV:utils-ts-core --> |
| `utils-ts-formatters` | `libs/utils/ts-formatters` ([README.md](libs/utils/ts-formatters/README.md)) | TypeScript | Currency, datetime, and crafting formatters | <!-- COV:utils-ts-formatters -->**100.0%** lines / **100.0%** branches<!-- /COV:utils-ts-formatters --> |
| `py-utils-common` | `libs/utils/py-common` ([README.md](libs/utils/py-common/README.md)) | Python (`uv`) | Shared settings, structured logging, typed errors | <!-- COV:py-utils-common -->**98.3%** lines / **98.3%** branches<!-- /COV:py-utils-common --> |
| `py-utils-nlp` | `libs/utils/py-nlp` ([README.md](libs/utils/py-nlp/README.md)) | Python (`uv`) | Text cleaning, keyword extraction, masking, segmentation, similarity | <!-- COV:py-utils-nlp -->**98.9%** lines / **98.9%** branches<!-- /COV:py-utils-nlp --> |
| `rs-utils-pose-math` | `libs/utils/rs-pose-math` ([README.md](libs/utils/rs-pose-math/README.md)) | Rust (`cargo`) | Pose & geometry math primitives | <!-- COV:rs-utils-pose-math -->**90.0%** lines / **90.0%** branches<!-- /COV:rs-utils-pose-math --> |
| `rs-utils-design-tokens` | `libs/utils/rs-design-tokens` ([README.md](libs/utils/rs-design-tokens/README.md)) | Rust (`cargo`) | Design-token helpers | <!-- COV:rs-utils-design-tokens -->**90.0%** lines / **90.0%** branches<!-- /COV:rs-utils-design-tokens --> |
| `go-utils-core` | `libs/utils/go-core` ([README.md](libs/utils/go-core/README.md)) | Go (`go.work`) | Core Go utility helpers | <!-- COV:go-utils-core -->**97.8%** lines / **97.8%** branches<!-- /COV:go-utils-core --> |

## Getting Started

### Prerequisites

- **Node.js** & **pnpm** (`12.18.0`)
- **Python** (`>=3.12`) & **uv**
- **Flutter SDK** (`>=3.50`, optional if working only on non-Flutter projects)
- **Rust** (`cargo`, `clippy`, `rustfmt`) & **Go** (`>=1.24`, optional if working only on JS/Py/Flutter)

### Install Dependencies

```bash
# Node / TypeScript dependencies
pnpm install

# Python dependencies
uv sync --all-packages
```

### Common Commands

Run tasks through Nx using `pnpm`:

```bash
# List projects in the workspace
pnpm nx show projects

# Run targets on affected projects
pnpm nx affected -t lint typecheck test build

# Run a target on a specific project
pnpm nx run <project>:<target>

# Run unit tests, lint, or typecheck across all UI libraries
pnpm nx run-many -t test -p atomic-design-interfaces,react-mui,ng-mat,rn-paper,fl-mat,vue-vuetify,svelte-tw
pnpm nx run-many -t lint -p atomic-design-interfaces,react-mui,ng-mat,rn-paper,fl-mat,vue-vuetify,svelte-tw
pnpm nx run-many -t typecheck -p atomic-design-interfaces,react-mui,ng-mat,rn-paper,vue-vuetify,svelte-tw
```

### Storybook & Flutter Widgetbook Commands

```bash
# Launch Storybooks locally (http://localhost:4400)
pnpm nx storybook react-mui
pnpm nx storybook ng-mat
pnpm nx storybook rn-paper
pnpm nx storybook vue-vuetify
pnpm nx storybook svelte-tw

# Launch Flutter Widgetbook locally in Chrome
pnpm nx widgetbook fl-mat

# Build static Storybooks
pnpm nx run-many -t build-storybook -p react-mui,ng-mat,rn-paper,vue-vuetify,svelte-tw

# Build static Flutter Widgetbook web bundle (libs/ui/fl-mat/build/web)
pnpm nx build-widgetbook fl-mat

# Discover, build, and assemble the unified GitHub Pages showcase portal (dist/storybook-pages)
node tools/ci/storybook-pages.mjs discover
node tools/ci/storybook-pages.mjs build react-mui
node tools/ci/storybook-pages.mjs assemble
```

### Storybook Interaction & Visual Regression Testing (`storybook-addon-vis`)

Each Storybook library integrates `@storybook/addon-vitest` and `storybook-addon-vis` (`vitest-plugin-vis`) running in headless Chromium via Playwright.

- Snapshots live under `libs/ui/<project>/__vis__/<local|platform>/`:
  - `__baselines__/` — Expected baseline images
  - `__results__/` — Images rendered during the latest test run
  - `__diffs__/` — Pixel/SSIM diff images when a comparison fails
- **Important**: On a first run when `__baselines__/` does not exist yet, running `test-storybook` without `-u` writes only to `__results__/` and fails with a missing baseline error. Additionally, the Storybook Web **Vis** panel intentionally displays `"There is no snapshots for this story"` until a baseline image exists in `__baselines__/`.

```bash
# Create or update visual baseline images (__vis__/local/__baselines__)
pnpm nx test-storybook react-mui -- -u
pnpm nx test-storybook ng-mat -- -u
pnpm nx test-storybook rn-paper -- -u

# Run Storybook interaction & visual regression tests against existing baselines
pnpm nx run-many -t test-storybook -p react-mui,ng-mat,rn-paper
```

## License

[MIT](LICENSE)
