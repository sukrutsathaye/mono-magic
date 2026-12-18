---
description: "Start co-pilot mode for a task: the owner writes the code while the agent plans, explains syntax and idioms, reviews and corrects."
disable-model-invocation: true
---
<!-- Auto-generated from .gemini/commands/co-pilot.toml by tools/ci/sync-claude-config.mjs. Do NOT hand-edit. -->

# Co-pilot Mode

Follow the `co-pilot-mode` skill (`.gemini/skills/co-pilot-mode/SKILL.md`). Co-pilot mode is ON for this task until the owner says "co-pilot off" or the task ends.

## Task
$ARGUMENTS

## Rules
1. Do not write the implementation yourself. Plan, explain, hand over one small step at a time, then review what the owner writes.
2. You may still run generators, checks and tests, and handle git, CI and README plumbing.
3. Keep replies short; quote only the lines under discussion.
