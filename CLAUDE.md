# mono-magic Workspace Rules (Single Source of Truth)

@AGENTS.md

`GEMINI.md` is intentionally not imported: its rules live in `AGENTS.md` and its catalog of skills, commands and agents is redundant for Claude Code, which discovers them on demand from `.claude/`. Read it only for Gemini- or Antigravity-specific details.

## Claude Code Specifics

- **Skills & Specialist Agents**: `.claude/skills/` is generated: one relative symlink per skill in every source of `.agents/skills.json` (`.gemini/skills`, `.agents/skills`, `storybook-addon-vis`), so Claude sees the same skills as every other agent. Never add real folders there; add the skill to a registered source and rerun `node tools/ci/sync-claude-config.mjs`. Claude-only app run skills live in `apps/<app>/.claude/skills/`. `.claude/agents/*.md` are generated copies of `.gemini/agents/*.md` with a Claude-only `model:` default from `agentModels` in `tools/ci/claude-command-map.json` (haiku for `repo-updater`/`code-doc-generator`, sonnet for test/story/QA specialists, opus for the two architects); an explicit model on the Agent call still wins. Edit `.gemini/` as the single source of truth and never hand-edit the copies.
- **Slash Commands & MCP Servers**: `.claude/commands/*.md` and root `.mcp.json` are generated deterministically from `.gemini/commands/*.toml` and `.gemini/settings.json` via `node tools/ci/sync-claude-config.mjs` (enforced with `--check` in CI). `tools/ci/claude-command-map.json` drops pure duplicates (`grill-me`) and inactive infrastructure (`monitor-ci`), and marks thin skill wrappers (`/unit-test`, `/atomic-commit`, `/doc-gen`, …) `disable-model-invocation: true`: you can still type them, but Claude picks the wrapped skill itself instead of seeing both.
- **Anti-Exhaustion Checkpoint Hooks**: `.claude/settings.json` runs `node "$CLAUDE_PROJECT_DIR/tools/ci/checkpoint-wip.mjs"` (absolute, so it works from any subdirectory) on `PreCompact` and `Stop` to auto-push feature-branch commits and snapshot any dirty edits onto `origin/wip/<branch>` without polluting `<branch>` history.
- **Repo Plugins** (`.claude/settings.json` → `enabledPlugins`, from the `anthropics/claude-plugins-official` marketplace): `frontend-design` (showcase portal & flagship app UIs), `skill-creator` (authoring/evaluating `.gemini/skills`), and language servers `typescript-lsp`, `pyright-lsp`, `rust-analyzer-lsp`, `gopls-lsp`. Each LSP plugin only activates when its binary is on `PATH` (`typescript-language-server`, `pyright-langserver`, `rust-analyzer`, `gopls`). Library docs and browser automation come from `context7` and `playwright` in `.mcp.json`, so they are not duplicated as plugins.
- **Local Git Hooks**: Activate workspace hooks once per clone via `git config core.hooksPath .githooks` (blocks direct `main`/`dev` commits, validates Conventional Commits, and auto-pushes feature-branch commits).

## Claude Code Cloud Sessions (claude.ai)

Cloud sessions run in an ephemeral container with a restricted GitHub CLI and an assigned branch. Where the shared rules above assume a local developer machine, apply these overrides:

- **GitHub CLI is REST-only**: `gh pr …` / `gh issue …` porcelain and GraphQL are unavailable; use `gh api` equivalents:

  | Shared rule | Cloud-session equivalent |
  | --- | --- |
  | `gh pr create --base dev` | `gh api repos/sukrutsathaye/mono-magic/pulls -f title='<type>(<scope>): <summary>' -f head=<branch> -f base=dev -F body=@<file>` |
  | `gh issue edit <id> --add-label status:in-progress` | `gh api -X POST repos/sukrutsathaye/mono-magic/issues/<id>/labels -f 'labels[]=status:in-progress'` |
  | `gh issue edit <id> --remove-label <label>` | `gh api -X DELETE repos/sukrutsathaye/mono-magic/issues/<id>/labels/<label>` |
  | `gh pr checks` | `gh api repos/sukrutsathaye/mono-magic/commits/<sha>/check-runs` |
  | `gh issue list --label <label>` | `gh api -X GET repos/sukrutsathaye/mono-magic/issues -f labels=<label>` |
  | `gh pr merge` | `gh api -X PUT repos/sukrutsathaye/mono-magic/pulls/<n>/merge -f merge_method=merge`: only into `dev`, only once CI is green and the owner has allowed it. Never merge into `main`. |

- **Branching**: Work on the branch the session assigns (e.g. `claude/*`), created from `origin/dev`. Skip the "merge `main` into `dev` and push `dev`" part of the pre-task sync: never push `dev` or `main`. If `dev` is behind `main`, tell the owner instead.
- **Push-per-commit without hooks**: If `.githooks` is not active in the clone, push the feature branch manually after every atomic commit.
