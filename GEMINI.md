# mono-magic — Gemini CLI & Antigravity Specifics

Gemini CLI and Antigravity load this file **together with [AGENTS.md](AGENTS.md)** (`contextFileName` in `.gemini/settings.json`). All shared workspace rules (Nx usage, workspace architecture and tags, generator-first scaffolding, Git workflow, token budget, post-task sync) live in `AGENTS.md`, so they are not repeated here. Keep this file to Gemini- and Antigravity-only details.

## Discovery (no catalog needed)

- **Skills**: discovered on demand from `.gemini/skills/`, `.agents/skills/` and `node_modules/storybook-addon-vis/skills` via [.agents/skills.json](.agents/skills.json). Load a skill when its description matches the task; `AGENTS.md` names the mandatory ones.
- **Slash commands**: `.gemini/commands/*.toml` (mirrored to `.claude/commands/*.md` by `node tools/ci/sync-claude-config.mjs`).
- **Specialist agents**: `.gemini/agents/*.md` (symlinked to `.claude/agents`). Their frontmatter is shared with Claude Code, so do not add Gemini-only fields such as `model:` there; choose the model per invocation instead.
- **MCP servers**: `.gemini/settings.json` (`nx-mcp`, `playwright`, `context7`); see [.gemini/MCP.md](.gemini/MCP.md) for opt-in credentialed servers. Never commit tokens or secrets.

## Gemini-Specific Execution Notes

- **Subagent tiers**: map the 4-tier capability matrix in [`token-budget-guardrails`](.gemini/skills/token-budget-guardrails/SKILL.md) to `invoke_subagent` aliases (`pro` / `flash` / `flash_lite` / `inherit`).
- **Handovers**: checkpoint deferred `/teamwork` tracks in `.gemini/handovers/<branch-slug>.md`.
- **Visual baselines**: when `test-storybook` reports a missing baseline, follow [`storybook-visual-testing`](.gemini/skills/storybook-visual-testing/SKILL.md) (`pnpm nx test-storybook <project> -- -u`).
