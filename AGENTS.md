<!-- nx configuration start-->
<!-- Leave the start & end comments to automatically receive updates. -->

# General Guidelines for working with Nx

- For navigating/exploring the workspace, invoke the `nx-workspace` skill first - it has patterns for querying projects, targets, and dependencies
- When running tasks (for example build, lint, test, e2e, etc.), always prefer running the task through `nx` (i.e. `nx run`, `nx run-many`, `nx affected`) instead of using the underlying tooling directly
- Prefix nx commands with the workspace's package manager (e.g., `pnpm nx build`, `npm exec nx test`) - avoids using globally installed CLI
- You have access to the Nx MCP server and its tools, use them to help the user
- For Nx plugin best practices, check `node_modules/@nx/<plugin>/PLUGIN.md`. Not all plugins have this file - proceed without it if unavailable.
- NEVER guess CLI flags - always check nx_docs or `--help` first when unsure

## Scaffolding & Generators

- For scaffolding tasks (creating apps, libs, project structure, setup), ALWAYS invoke the `nx-generate` skill FIRST before exploring or calling MCP tools

## When to use nx_docs

- USE for: advanced config options, unfamiliar flags, migration guides, plugin configuration, edge cases
- DON'T USE for: basic generator syntax (`nx g @nx/react:app`), standard commands, things you already know
- The `nx-generate` skill handles generator discovery internally - don't call nx_docs just to look up generator syntax


<!-- nx configuration end-->

# mono-magic AI Orchestration & Workspace Guide

- Read [REPO_INDEX.md](REPO_INDEX.md) **first** before exploring the repo (do not run full-repo `find`/`ls -R`/`grep`). Refresh it with `node tools/ci/generate-repo-index.mjs` after adding/removing projects or exports.
- **Keep All `README.md` Files & Coverage Tables Up to Date ([`repo-updater`](.gemini/skills/repo-updater/SKILL.md))**: Whenever adding or modifying code, components, libraries, or tests across any domain (`libs/ui`, `libs/utils`, `libs/data-access`, `libs/features`, `apps`), update the owning project's `libs/<domain>/<project>/README.md` or `apps/<app>/README.md`, run `node tools/ci/sync-readmes-and-coverage.mjs` to update test & coverage tables, and keep root [README.md](README.md) (directory tree, the per-domain tables including **Applications & Services (`apps/`)**, links to every project README, component counts, and coverage metrics) 100% in sync with [REPO_INDEX.md](REPO_INDEX.md). CI fails (`sync-readmes-and-coverage.mjs --check`) when any `apps/` or `libs/` project lacks a README or a root README link.
- **Workspace Architecture (Shared by All Agents)**:
  - **Nx project names**: UI libraries are `atomic-design-interfaces`, `react-mui`, `ng-mat`, `rn-paper`, `fl-mat`, `vue-vuetify`, `svelte-tw` and `proto-ui-contracts` (never stale `ui-*` prefixes). Use `pnpm nx show project <project> --json` for a project's real targets instead of reading `project.json`.
  - **Showcases**: Flutter uses Widgetbook (`pnpm nx widgetbook fl-mat`, `pnpm nx build-widgetbook fl-mat`); JS/TS UI libraries use Storybook (`pnpm nx storybook|build-storybook|test-storybook <project>`). Visual baselines: [`storybook-visual-testing`](.gemini/skills/storybook-visual-testing/SKILL.md).
  - **Strict 4-domain `libs/`**: only `libs/ui/`, `libs/utils/`, `libs/data-access/`, `libs/features/`, plus `apps/`. New non-UI libraries are named `libs/<domain>/<lang>-<name>` and tagged `scope:<ui|utils|data-access|features|app>`, `type:<interfaces|util|data-access|feature|ui|app>`, `lang:<ts|py|java|dart|proto|rust|go>` (enforced by `eslint.config.mjs`).
    - `libs/ui/atomic-design-interfaces` (`type:interfaces`): framework-agnostic Atomic Design contracts; every concrete UI library keeps 1:1 parity, built bottom-up (`Atoms -> Molecules -> Core Organisms -> Domain Organisms -> Templates`) per the Root Framework Superset + Smart Polymorphic Props rule ([`polyglot-ui-component`](.gemini/skills/polyglot-ui-component/SKILL.md)).
    - `libs/data-access/*`: wire DTOs, errors and query schemas in `proto-contracts` (`buf`); idiomatic provider interfaces + contract compliance suites in `ts-interfaces` / `py-interfaces`; concrete providers (`ts-firebase`, `ts-supabase`, `ts-reflective-api`, `py-reflective-nlp`, …) implement them ([`data-access-provider`](.gemini/skills/data-access-provider/SKILL.md)).
    - `libs/utils/*` (`type:util`): pure, stateless, vendor-agnostic; no domain contracts or external I/O.
    - `libs/features/*`: compose `ui`, `data-access` and `utils` through `type:interfaces` abstractions. `apps/*`: thin deployable apps and `apps/api-*` microservices.
- **Inline Documentation on Every Change (All Languages, Apps Included)**: Document every public module, class, function, method and `Protocol` member you add or touch, in `apps/` as much as `libs/`: Google-style docstrings for Python, TSDoc/JSDoc for TypeScript, Dartdoc `///`, Rustdoc, Godoc, Protobuf comments ([`code-doc-generator`](.gemini/skills/code-doc-generator/SKILL.md)). Python is enforced by ruff `D` rules (`convention = "google"`, tests exempt) in every `pyproject.toml`; keep that block when scaffolding new Python projects.
- **Secure Coding on Every Change ([`engineering-standards` §3a](.gemini/skills/engineering-standards/SKILL.md))**: Treat every value from a public API, config, env, file or request as untrusted, libraries and generators included. No backtracking regexes such as `/\/+$/` (use a loop, `trimEnd`, or a `(?<!\/)` lookbehind), validate input at the boundary, and never build shell/SQL/HTML/paths by concatenation. Enforced by `eslint-plugin-regexp` in `pnpm nx lint`, the `tools/ci` lint step, and CodeQL on PRs and on pushes to `dev`; a high CodeQL alert blocks the merge and is fixed in the same PR, never dismissed.
- Read [GEMINI.md](GEMINI.md) only for Gemini CLI / Antigravity specifics; the shared rules live here.
- **Co-pilot Mode (Opt-In, Owner Writes the Code) ([`co-pilot-mode`](.gemini/skills/co-pilot-mode/SKILL.md))**: Normal mode (agents implement) is the default. Co-pilot mode is ON only when the owner says "co-pilot mode", runs `/co-pilot <task>`, or the issue carries the `mode:co-pilot` label, and lasts for that task until "co-pilot off". In it, agents do **not** write the implementation: they plan the approach and explain why, hand over one small step at a time, explain the language's syntax and idioms, remind of best practices and these repo rules, then review and correct what the owner writes (file:line issues with hints, not wholesale rewrites). Agents may still run generators, checks and tests, handle git/CI/README plumbing, and make small fixes or write a step only when the owner asks. Keep replies short and spawn no subagents. All quality gates still apply to the owner's code.
- **Mandatory Skills & Specialist Agents**:
  - Core Standards: [`engineering-standards`](.gemini/skills/engineering-standards/SKILL.md), [`git-workflow`](.gemini/skills/git-workflow/SKILL.md), [`token-budget-guardrails`](.gemini/skills/token-budget-guardrails/SKILL.md), [`python-uv-service`](.gemini/skills/python-uv-service/SKILL.md), [`rust-go-systems`](.gemini/skills/rust-go-systems/SKILL.md).
  - Per-Library UI Component Playbooks (Root Superset + Smart Polymorphic Props): [`polyglot-ui-component`](.gemini/skills/polyglot-ui-component/SKILL.md), [`ui-react-mui`](.gemini/skills/ui-react-mui/SKILL.md), [`ui-ng-mat`](.gemini/skills/ui-ng-mat/SKILL.md), [`ui-rn-paper`](.gemini/skills/ui-rn-paper/SKILL.md), [`ui-fl-mat`](.gemini/skills/ui-fl-mat/SKILL.md), [`ui-vue-vuetify`](.gemini/skills/ui-vue-vuetify/SKILL.md), [`ui-svelte-tw`](.gemini/skills/ui-svelte-tw/SKILL.md).
  - Specialist Quality Phases (Required on Every Task):
    1. **Unit Testing**: [`polyglot-unit-testing`](.gemini/skills/polyglot-unit-testing/SKILL.md) (`.gemini/agents/polyglot-unit-test-specialist.md`)
    2. **Interactive State-Complete Stories**: [`interactive-stories`](.gemini/skills/interactive-stories/SKILL.md) (`.gemini/agents/interactive-story-specialist.md`)
    3. **Code & Package README Documentation**: [`code-doc-generator`](.gemini/skills/code-doc-generator/SKILL.md) (`.gemini/agents/code-doc-generator.md`) & [`project-readme-standard`](.gemini/skills/project-readme-standard/SKILL.md) (`/update-project-readmes`)
    4. **Post-Task Repo, README, Coverage & Roadmap Sync**: [`repo-updater`](.gemini/skills/repo-updater/SKILL.md) (`.gemini/agents/repo-updater.md`)
    5. **Deep Architectural Interviews**: [`grill-me`](.gemini/skills/grill-me/SKILL.md) (`/grill-me`) & [`docs/ARCHITECTURE_DECISION_MATRIX.md`](docs/ARCHITECTURE_DECISION_MATRIX.md)
- **Mandatory Generator-First Scaffolding (`@nx/*` + `@mm/*`)**:
  - **Never** hand-create project/component/story boilerplate from scratch when an Nx generator applies. Always scaffold first with `--no-interactive` and commit the untouched generator output in its own isolated `chore(<scope>): scaffold <name> via <generator>` commit before making manual edits:
    - **Official OOTB Nx Generators (Use Whenever Applicable)**: `@nx/js:library`, `@nx/react:{application,library,component}`, `@nx/angular:{application,library,component}`, `@nx/vue:{application,library,component}`, `@nx/storybook:{configuration,stories}`, `@nx/plugin:{plugin,generator}`.
    - **First-Party `@mm/*` (`tools/plugins/*`)**:
      - Expo SDK 56 + `expo-router` apps (replaces legacy `@nx/expo` `App.tsx`): `pnpm nx g @mm/expo:app <dir>`
      - Polyglot libraries & services: `py-lib`, `py-service` (`uv`), `go-lib`, `go-app` (`go.work`), `rs-lib`, `rs-app` (`Cargo`), `svelte-lib`, `svelte-app`, `fl-app`, `proto-lib` (`buf`).
      - Atomic Design UI components & 7-Category stories: `ui-component` (delegating internally to `@nx/react:component`, `@nx/angular:component`, `@nx/vue:component`, `svelte-component`, and `fl-component`).
- **Git, Issue Status Labels (`status:*`), Branching (`main -> dev`), Micro-Atomic Commits ([`git-workflow`](.gemini/skills/git-workflow/SKILL.md)) & `/teamwork` Token-Budget Discipline (All Agents)**:
  - **Task-Driven Execution (`status:in-progress`)**: Every implementation run starts from agreed GitHub Issues; apply `gh issue edit <id> --add-label status:in-progress` before writing implementation code.
  - **Before starting ANY task**, activate `.githooks` (`git config core.hooksPath .githooks`), sync `dev` with the latest `main` (`git config remote.origin.fetch "+refs/heads/*:refs/remotes/origin/*" && git fetch origin && git checkout -B dev origin/dev && git merge --no-edit origin/main && git push -u origin dev`), and branch off `dev` (`git checkout -b <type>/<scope>-<slug> dev`, never work directly on `main` or `dev`).
  - **Micro-Atomic Commits & Immediate Push (Mandatory)**: Never dump whole hand-authored files or mixed concerns into one commit, and never hold local-only commits across turns/waves. Break commits down to a **single function, story, test block, or small cohesive group of lines** with a Conventional Commit message (whole-file commits are ONLY permitted for isolated generator/codegen scaffolding) and push immediately (`.githooks/post-commit` auto-pushes feature branches).
  - **PRs Against `dev` (`status:in-review`) & Merge into `dev`**: Open all PRs against `dev` (`gh pr create --base dev ...`, `<=60` micro-atomic commits / `<=3` libs per PR, Conventional Commit PR title enforced in CI) linked with `Closes #<id>` / `Part of #<id>`, transition the issue label to **`status:in-review`**, and merge green, verified PRs into `dev`.
  - **Final `dev` → `main` Merge (`Done`)**: Only the human repository owner reviews and merges `dev` → `main` manually, auto-closing linked issues.
  - **Max 6 Concurrent Agents & 4-Tier Model Matrix**: `/teamwork` may run up to **6 concurrent agents** selecting across the subscription's Google (`Gemini 4 Argon`, `Gemini 4 Neon`, `Gemini 4 Hydrogen`, `Gemini 3.8 Flash`), Anthropic (`Claude Opus 5.5`, `Claude Sonnet 5.5`), and OpenAI (`GPT-OSS 120B (Medium)`) models per the capability matrix in [`token-budget-guardrails`](.gemini/skills/token-budget-guardrails/SKILL.md).
  - **Periodic Token Checks & Shadow `wip/<branch>` Rescue**: Run a Git/token checkpoint at least every **<=12 tool calls or per subtask** and prioritize only 1–2 tracks when token headroom is tight. Protect any uncommitted in-flight work before compaction or stopping via `node tools/ci/checkpoint-wip.mjs --mode=precompact` (pushes a shadow snapshot to `origin/wip/<branch>` without polluting `<branch>` history).
- **Claude Code / Claude Pro Parity**: [CLAUDE.md](CLAUDE.md) imports `AGENTS.md` (not `GEMINI.md`), `.claude/skills/` holds one generated symlink per skill registered in `.agents/skills.json`, and `.claude/agents/*.md`, `.claude/commands/*.md` + `.mcp.json` are generated via `node tools/ci/sync-claude-config.mjs` (enforced with `--check` in CI).
- Check [ROADMAP.md](ROADMAP.md), [PORTFOLIO_IDEAS.md](PORTFOLIO_IDEAS.md), and `docs/projects/` for the chronological phase timeline, flagship apps, and project blueprints.
- See [.gemini/MCP.md](.gemini/MCP.md) for configured local MCP servers (`nx-mcp`, `playwright`, `context7`) and opt-in credentialed MCP instructions.
- Repository-specific skills live in `.gemini/skills/`; shared and vendored third-party skills (Nx, Supabase, Firebase, Expo, Flutter/Dart, React, React Native) live in `.agents/skills/`, pinned to upstream commits in [`.agents/skills/VENDORED.md`](.agents/skills/VENDORED.md) (re-vendor, never edit in place). Every source in `.agents/skills.json` is discovered by Gemini/Antigravity/Codex and linked into `.claude/skills/` by `node tools/ci/sync-claude-config.mjs`; after adding, renaming or pausing a skill, rerun it. App run skills (`/run-showcase-portal`, `/run-sandbox-ng`, `/run-sandbox-expo`) live in `apps/<app>/.claude/skills/` and drive each app headlessly via `tools/scripts/web-driver.mjs`. Custom commands live in `.gemini/commands/` (mirrored to `.claude/commands/`), and specialist agent profiles live in `.gemini/agents/` (copied to `.claude/agents` with Claude-only model defaults).

## Standalone UI showcases

- Keep framework-specific showcase code out of production barrels, with Nx `showcase` and `build-showcase` targets, because previews must not increase the consumer API.
- Angular reuses its story templates with explicit JIT registration; Flutter reuses its use cases with initial presets, because the real specimens preserve full component coverage without a Storybook/Widgetbook runtime.
