# Multi-Agent Coordination Ledger

> Live claim ledger shared by every AI agent (Claude, Gemini / Antigravity) and human contributor working in `mono-magic`. Read this file and the GitHub issue labels **before** starting any task.

## 1. Claim Protocol

1. **Claim on GitHub first.** Before writing code, add `status:in-progress` **and** your agent label to the issue:
   - `agent:claude`: Claude (Anthropic) sessions.
   - `agent:gemini`: Gemini / Antigravity sessions.
2. **Record the claim below** (issue, milestone, owned paths, branch prefix) in the same PR that starts the work, or in a tiny `chore(agents): ...` PR.
3. **Disjoint file ownership.** Never edit a path owned by another agent's active claim. If you need a change there, comment on the owning issue instead.
4. **Release on merge.** When the claim's last PR merges into `dev`, swap `status:in-progress` for `status:in-review` and move the row to *Released Claims*.

Issue labels are the source of truth. This table is the human-readable mirror.

## 2. Standing Ownership

| Path | Owner | Notes |
| :--- | :--- | :--- |
| `.claude/`, `tools/ci/sync-claude-config.mjs`, `tools/ci/claude-command-map.json` | Claude | Generated Claude config and its sync script. |
| `.gemini/`, `.agents/` (except this ledger) | Gemini | Skills, agents, commands, handovers. |
| `.agents/COORDINATION.md` | Shared | Any agent may append or update its own rows. |

## 3. Active Claims (Phase 1B)

| Issue | Milestone | Agent | Owned Paths | Branch Prefix |
| :--- | :--- | :--- | :--- | :--- |
| #103 | M6-M7: 7-category stories, Widgetbook, visual baselines | `agent:gemini` | `**/*.stories.*`, `**/__vis__/**`, `libs/ui/fl-mat/widgetbook/**` | (Gemini-chosen) |
| #104 Part 2 | M8: top-level TSDoc | `agent:claude` | Non-story `*.ts`/`*.tsx` under `libs/ui/{atomic-design-interfaces,rn-paper,react-mui}/src/**` | `docs/phase-1b-wave4c-*` |
| #105 Parts 2-4 | M9-M11: package READMEs, repo index, ROADMAP Wave 4 | `agent:claude` | `libs/{utils,data-access,ui}/*/README.md`, `README.md`, `REPO_INDEX.md`, `ROADMAP.md` (Phase 1B Wave 4) | `docs/phase-1b-wave4{b,d,f}-*` |
| #71 | Phase 3C.2: Caching & Distributed Locks (`ts-redis` & `py-redis`) | `agent:gemini` (Account 2) | `libs/data-access/{ts,py}-interfaces/src/**/caching/**`, `libs/data-access/{ts,py}-redis/**` | `feat/data-access-{cache-contracts,ts-redis,py-redis}` |

## 4. Released Claims

| Issue | Milestone | Agent | Merged PRs |
| :--- | :--- | :--- | :--- |
| | | | |
