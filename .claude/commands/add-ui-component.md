---
description: "Design and implement an Atomic Design component (Atom, Molecule, Organism, or Template) across atomic-design-interfaces, react-mui, ng-mat, rn-paper, fl-mat, vue-vuetify, and svelte-tw with 100% root framework prop coverage and smart polymorphic props."
---
<!-- Auto-generated from .gemini/commands/add-ui-component.toml by tools/ci/sync-claude-config.mjs. Do NOT hand-edit. -->

# Add Polyglot UI Component (All UI Libraries)

Follow the `polyglot-ui-component` skill (`.gemini/skills/polyglot-ui-component/SKILL.md`) and the per-library skills (`ui-react-mui`, `ui-ng-mat`, `ui-rn-paper`, `ui-fl-mat`, `ui-vue-vuetify`, `ui-svelte-tw`) to design, implement, test, document, and baseline the requested UI component.

## User Request
$ARGUMENTS

## Execution Checklist
1. Verify bottom-up tier dependencies (`Atoms -> Molecules -> Core Organisms -> Domain Organisms -> Templates`) and ensure the work is linked to a tracked GitHub Issue on Project #3 (`In progress`).
2. **Scaffold via Nx Generator First (Mandatory)**: Run `pnpm nx g @mm/ui:component <kebab-name> --tier=<tier> --no-interactive` (which delegates to official `@nx/react:component`, `@nx/angular:component`, `@nx/vue:component` plus RN Paper, Svelte 5, and Flutter generators) and commit the untouched scaffold in its own isolated `chore(ui): scaffold Magic<Component> via nx generator` commit before authoring custom code.
3. Expand the TypeScript contract in `libs/ui/atomic-design-interfaces/src/lib/<tier>/<component>.interface.ts` following the **Root Framework Superset + Smart Polymorphic Props** rule (`kind`, `variant`, `mode`, `range`, `loading`, `disabledInteractive`).
4. Implement in `libs/ui/react-mui` (`ui-react-mui` skill).
5. Implement in `libs/ui/ng-mat` (`ui-ng-mat` skill).
6. Implement in `libs/ui/rn-paper` (`ui-rn-paper` skill).
7. Implement in `libs/ui/fl-mat` (`ui-fl-mat` skill).
8. Implement in `libs/ui/vue-vuetify` (`ui-vue-vuetify` skill) and `libs/ui/svelte-tw` (`ui-svelte-tw` skill) where applicable.
9. Ensure every component implements the Canonical 7-Category Story State Matrix (`interactive-stories` skill), `>=80%` unit test coverage (`polyglot-unit-testing` skill), inline docs + library `README.md` catalog updates (`code-doc-generator` skill), visual baselines (`-- -u`), and post-task repo sync (`repo-updater` skill).
