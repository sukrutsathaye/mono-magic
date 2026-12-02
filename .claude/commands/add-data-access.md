---
description: "Design and scaffold contract-first data-access interfaces or concrete BaaS/backend wrappers (Firebase, Supabase, NestJS, Spring Boot + Keycloak + Postgres, AWS, GCP, Azure)."
disable-model-invocation: true
---
<!-- Auto-generated from .gemini/commands/add-data-access.toml by tools/ci/sync-claude-config.mjs. Do NOT hand-edit. -->

# Add Contract-First Data-Access Module

Follow the `data-access-provider` skill (`.gemini/skills/data-access-provider/SKILL.md`) to design or implement contract-first `libs/data-access/*` libraries.

## User Request
$ARGUMENTS

## Execution Steps
1. Ensure Protobuf wire schemas exist in `libs/data-access/proto-contracts` (`buf`) and idiomatic vendor-agnostic interfaces, base classes, and compliance tests exist in `libs/data-access/ts-interfaces` / `libs/data-access/py-interfaces`.
2. Reuse pure functional error/result primitives from `libs/utils/ts-core` (`@mono-magic/utils-ts-core`) or `libs/utils/py-common`.
3. **Scaffold via Nx Generator First (Mandatory)**: Create new libraries under `libs/data-access/<lang>-<provider>` using `@nx/js:library` (TypeScript) or `@mm/{py,go,rs,proto}:lib <provider> --domain=data-access --tags="provider:<provider>" --no-interactive`, commit the untouched generator output in an isolated `chore(data-access): scaffold <project> via nx generator` commit, and wire workspace dependencies with `link-workspace-packages` (or `[tool.uv.sources]` / `go.work` / `Cargo.toml`).
4. Implement the concrete provider adapter in micro-atomic commits and verify it passes the shared contract compliance test suite (`>=80%` coverage), `lint`, and `typecheck`.
