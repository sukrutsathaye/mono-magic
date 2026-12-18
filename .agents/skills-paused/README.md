# Paused Agent Skills

Skills in this directory are temporarily paused so Antigravity does not inject their descriptions into per-turn context while their backing service is disabled.

## Currently Paused: Nx Cloud (`NX_NO_CLOUD: 'true'`)

- `monitor-ci`
- `nx-cloud-api`
- `nx-cloud-cache-investigator`
- `nx-cloud-ci-failure-review`

### Restore When Nx Cloud Is Re-Enabled

```bash
git mv .agents/skills-paused/monitor-ci \
       .agents/skills-paused/nx-cloud-api \
       .agents/skills-paused/nx-cloud-cache-investigator \
       .agents/skills-paused/nx-cloud-ci-failure-review \
       .agents/skills/
```

Then regenerate the Claude Code skill links (CI fails with `Stale skill link` / `expected -> …` drift until you do):

```bash
node tools/ci/sync-claude-config.mjs
```
