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

# mono-magic Workspace Rules (Single Source of Truth)

@AGENTS.md
@GEMINI.md

## Claude Code Specifics

- **Skills & Specialist Agents**: Symlinked from `.gemini/` into `.claude/skills` and `.claude/agents` (edit `.gemini/` as the single source of truth).
- **Slash Commands & MCP Servers**: `.claude/commands/*.md` and root `.mcp.json` are generated deterministically from `.gemini/commands/*.toml` and `.gemini/settings.json` via `node tools/ci/sync-claude-config.mjs` (enforced with `--check` in CI).
- **Anti-Exhaustion Checkpoint Hooks**: `.claude/settings.json` runs `node "$CLAUDE_PROJECT_DIR/tools/ci/checkpoint-wip.mjs"` (absolute, so it works from any subdirectory) on `PreCompact` and `Stop` to auto-push feature-branch commits and snapshot any dirty edits onto `origin/wip/<branch>` without polluting `<branch>` history.
- **Local Git Hooks**: Activate workspace hooks once per clone via `git config core.hooksPath .githooks` (blocks direct `main`/`dev` commits, validates Conventional Commits, and auto-pushes feature-branch commits).