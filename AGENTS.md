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
- **Keep All `README.md` Files & Coverage Tables Up to Date ([`repo-updater`](.gemini/skills/repo-updater/SKILL.md))**: Whenever adding or modifying code, components, libraries, or tests across any domain (`libs/ui`, `libs/utils`, `libs/data-access`, `libs/features`, `apps`), update the owning package's `libs/<domain>/<project>/README.md`, run `node tools/ci/sync-readmes-and-coverage.mjs` to update test & coverage tables, and keep root [README.md](README.md) (directory tree, links to individual library READMEs, component counts, and coverage metrics) 100% in sync with [REPO_INDEX.md](REPO_INDEX.md).
- Read [GEMINI.md](GEMINI.md) for the complete architecture rules, strict 4-domain `libs/` boundaries (`libs/ui`, `libs/utils`, `libs/data-access`, `libs/features`, `apps`), `libs/<domain>/<lang>-<name>` naming & tagging, **Root Framework Superset + Smart Polymorphic Props** UI contract design, and Storybook visual testing conventions.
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
  - **Before starting ANY task**, always sync `dev` with the latest `main` (`git config remote.origin.fetch "+refs/heads/*:refs/remotes/origin/*" && git fetch origin && git checkout -B dev origin/dev && git merge --no-edit origin/main && git push -u origin dev`) and branch off `dev` (`git checkout -b <type>/<scope>-<slug> dev`, never work directly on `main` or `dev`).
  - **Micro-Atomic Commits (Mandatory)**: Never dump whole hand-authored files or mixed concerns (code + tests + stories + docs) into one commit. Break commits down to the level of a **single function, story, test block, or small cohesive group of lines** with a meaningful Conventional Commit message (whole-file commits are ONLY permitted for isolated generator/codegen scaffolding).
  - **PRs Against `dev` (`status:in-review`) & Merge into `dev`**: Open all PRs against `dev` (`gh pr create --base dev ...`) linked with `Closes #<id>` / `Part of #<id>`, transition the issue label to **`status:in-review`**, and merge green, verified PRs into `dev`.
  - **Final `dev` → `main` Merge (`Done`)**: Only the human repository owner reviews and merges `dev` → `main` manually, auto-closing linked issues.
  - **Max 6 Concurrent Agents & 4-Tier Model Matrix**: `/teamwork` may run up to **6 concurrent agents** selecting across the subscription's Google (`Gemini 4 Argon`, `Gemini 4 Neon`, `Gemini 4 Hydrogen`, `Gemini 3.8 Flash`), Anthropic (`Claude Opus 5.5`, `Claude Sonnet 5.5`), and OpenAI (`GPT-OSS 120B (Medium)`) models per the capability matrix in [`token-budget-guardrails`](.gemini/skills/token-budget-guardrails/SKILL.md).
  - **Periodic Token Checks & Track Prioritization**: Continuously commit (Conventional Commits) and push verified checkpoints; orchestrators must periodically check token consumption and **prioritize only 1–2 tracks** (`P1: Contracts -> P2: Utils/Data-Access -> P3: UI Libs -> P4: Apps/Showcases`) if running all tracks in a wave would exceed token limits, merging completed tracks into `dev` and writing `.gemini/handovers/<branch-slug>.md` + pushing WIP before stopping.
- Check [ROADMAP.md](ROADMAP.md), [PORTFOLIO_IDEAS.md](PORTFOLIO_IDEAS.md), and `docs/projects/` for the chronological phase timeline, flagship apps, and project blueprints.
- See [.gemini/MCP.md](.gemini/MCP.md) for configured local MCP servers (`nx-mcp`, `playwright`, `context7`) and opt-in credentialed MCP instructions.
- Repository-specific skills live in `.gemini/skills/` and shared/vendored skills (Nx, Supabase, Firebase, Expo, Flutter/Dart, React, React Native) live in `.agents/skills/`. Both are registered via `.agents/skills.json` for Gemini/Antigravity/Codex and symlinked into `.claude/skills/` for Claude Code, so every agent sees the same set. Third-party skills are pinned in [`.agents/skills/VENDORED.md`](.agents/skills/VENDORED.md); re-vendor rather than edit them. When adding a skill, add the matching `.claude/skills/<name>` symlink. Custom commands live in `.gemini/commands/` and specialist agent profiles live in `.gemini/agents/`.
- App run skills (`/run-showcase-portal`, `/run-sandbox-ng`, `/run-sandbox-expo`) live next to each app in `apps/<app>/.claude/skills/` and drive the app headlessly via `tools/scripts/web-driver.mjs`.
