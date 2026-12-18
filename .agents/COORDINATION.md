# Multi-Agent Coordination Ledger

> Live claim ledger shared by every AI agent (Claude, Gemini / Antigravity) and human contributor working in `mono-magic`. Read this file and the GitHub issue labels **before** starting any task.

## 1. Claim Protocol

1. **Claim on GitHub first.** Before writing code, add `status:in-progress` **and** your agent label to the issue:
   - `agent:claude`: Claude (Anthropic) sessions.
   - `agent:gemini`: Gemini / Antigravity sessions.
   - `agent:lovable`: Lovable agent sessions.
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

## 3. Active Claims

| Issue | Milestone | Agent | Owned Paths | Branch Prefix |
| :--- | :--- | :--- | :--- | :--- |
| #50, #51, #53 | Track 2 Phase 2B Core Organisms (`MagicSidebar`, `MagicAuthForm`, `MagicNotificationFeed`) | `agent:gemini` | `libs/ui/atomic-design-interfaces/src/lib/organisms/{sidebar,auth-form,notification-feed}.interface.ts`, `libs/ui/*/src/lib/organisms/{sidebar,auth-form,notification-feed}/`, `libs/ui/fl-mat/lib/src/organisms/{sidebar,auth_form,notification_feed}/` | `feat/ui-phase2b-*`, `feat/*-phase2b-organisms` |
| #87 | Reflective Learning slice: data foundation + `api-reflective-learning` | `agent:claude` | `apps/api-reflective-learning`, `libs/data-access/py-supabase`, `libs/data-access/py-reflective-nlp`, `tools/scripts/export-legacy-topics.py` | `claude/*` |
| #114, #115, #116, #119 | Reflective Learning organisms + templates (ng-mat first) | `agent:claude` | Reflective files under `libs/ui/atomic-design-interfaces/src/lib/{organisms,templates}/` and `libs/ui/ng-mat/src/lib/{organisms,templates}/` | `claude/*` |
| #81, #264, #265, #266, #267, #268, #269 | Track 2 Phase 4B new UI libraries (`react-shadcn`, `vue-shadcn`, `ng-primeng`, `rn-tamagui`, `solid-kobalte`, `qwik-qwikui`, `lit-webawesome`) | `agent:lovable` | `libs/ui/{react-shadcn,vue-shadcn,ng-primeng,rn-tamagui,solid-kobalte,qwik-qwikui,lit-webawesome}/`, plus additive-only edits to `tools/plugins/ui` targets and new `ui-<lib>` skills / `add-<lib>-component` commands | `feat/<lib>-*`, `chore/<lib>-*` |

## 4. Released Claims

| Issue | Milestone | Agent | Merged PRs |
| :--- | :--- | :--- | :--- |
| #104 Part 2 | M8: top-level TSDoc | `agent:claude` | #199 |
| #105 Parts 2-4 | M9-M11: package READMEs, repo index, ROADMAP Wave 4 | `agent:claude` | #200, #201, #202, #203, #204, #205, #207, #209, #210 |
| #71 | Phase 3C.2: Caching & Distributed Locks (`ts-redis` & `py-redis`) | `agent:gemini` (Account 2) | #206, #208, #211 |
| #69 | Phase 3C.2: `@mono-magic/data-access-ts-nestjs` modular NestJS silo | `agent:gemini` (Account 2) | #215, #216 |
| #103 | M6-M7: 7-category stories, Widgetbook, visual baselines | `agent:gemini` | #212, #213 |
