# Handover: Run 1 / Wave 4 (Vue + Svelte parity)

State: `dev` at `48157d7` (PR #170). Never merge to `main` (owner only). Sync utility unavailable to owner.

## Done
- Wave 4: `vue-vuetify` (#107) and `svelte-tw` (#108) now have 11 atoms + 17 molecules + 3 organisms (MagicNavbar, MagicDataTable, MagicShowcaseCatalog), 7-category stories, `__vis__/` baselines (vue 53 in last batch, svelte 160), READMEs catalog tables updated, REPO_INDEX regenerated, ROADMAP line 137 ticked.
- Earlier waves: organisms across 4 core UI libs (#156-#158), sandbox apps (#155, #160, #170), coverage parsers (#159), showcase-portal (#161), modular @mm/* plugins (#147-#153), governance (#151, #154).
- #107, #108 labelled `status:in-review`.

## Open / stale (verified)
1. Coverage tables in `libs/ui/vue-vuetify/README.md` (93.3% lines) and `libs/ui/svelte-tw/README.md` (97.5%) are pre-Wave-4. Run `pnpm nx test vue-vuetify -- --coverage`, same for `svelte-tw` (separately; `--coverage` breaks `run-many` lint/typecheck), then `node tools/ci/sync-readmes-and-coverage.mjs`.
2. Architecture sections missing in those two READMEs.
3. ROADMAP Wave 4 lines 132-136 still `[ ]` (TSDoc/doc tests/Go tests, README API/Usage/Architecture, measured `tools/ci/coverage-metrics.json`); lines 214-215 say "Molecules deferred to Wave 3" (stale).
4. `walkthrough.md` artifact and Project #3 board not updated for Wave 4.
5. Other `status:in-review` issues: #152, #146, #145, #144, #143.

## Tips
- Run `test-storybook` in small file groups; put `-u` after file path: `pnpm nx test-storybook <proj> -- <file>.stories.ts -u`.
- svelte-tw: `Omit` conflicting DOM attrs (`id`,`title`,`color`,`placeholder`,`onchange`) when extending `HTMLAttributes`; use relative `.svelte` or `../../atoms` barrel imports.

## Merged PRs on dev (#147-#170; 23 PRs)
- [#147](https://github.com/sukrutsathaye/mono-magic/pull/147) feat(workspace-plugin): add @nx/plugin, @nx/vue, @nx/vite & scaffold workspace-plugin
- [#148](https://github.com/sukrutsathaye/mono-magic/pull/148) feat(workspace-plugin): override Expo app generator with expo-router file-based navigation
- [#149](https://github.com/sukrutsathaye/mono-magic/pull/149) feat(workspace-plugin): add Python, Go & Rust generators and createDependencies graph plugin
- [#150](https://github.com/sukrutsathaye/mono-magic/pull/150) feat(workspace-plugin): add Svelte 5, Flutter, Protobuf & composite ui-component generators
- [#151](https://github.com/sukrutsathaye/mono-magic/pull/151) docs(governance): enforce Generator-First scaffolding & Project #3 PR-to-dev lifecycle
- [#153](https://github.com/sukrutsathaye/mono-magic/pull/153) refactor(plugins): split workspace-plugin into modular @mm/* plugins
- [#154](https://github.com/sukrutsathaye/mono-magic/pull/154) chore(governance): replace local Project #3 script with automated status:* labels
- [#155](https://github.com/sukrutsathaye/mono-magic/pull/155) feat(apps): add sandbox-expo (expo-router + rn-paper) and sandbox-ng (Angular 22 + ng-mat)
- [#156](https://github.com/sukrutsathaye/mono-magic/pull/156) feat(ui): add MagicNavbar organism across 4 core UI libraries (#49)
- [#157](https://github.com/sukrutsathaye/mono-magic/pull/157) feat(ui): implement MagicDataTable organism across react-mui, ng-mat, rn-paper, and fl-mat
- [#158](https://github.com/sukrutsathaye/mono-magic/pull/158) feat(ui): implement MagicShowcaseCatalog organism across all 4 core UI libraries
- [#159](https://github.com/sukrutsathaye/mono-magic/pull/159) feat(ci): add polyglot coverage parsers and replace placeholder coverage metrics
- [#160](https://github.com/sukrutsathaye/mono-magic/pull/160) fix(sandbox-expo): resolve NodeNext TS specifiers in Metro and stabilize Expo typedRoutes
- [#161](https://github.com/sukrutsathaye/mono-magic/pull/161) feat(apps): migrate GitHub Pages portal to apps/showcase-portal (React 19 + react-mui)
- [#162](https://github.com/sukrutsathaye/mono-magic/pull/162) feat(vue-vuetify): implement Batch 1 molecules (Card, FormField, Menu, SearchBar, Select)
- [#163](https://github.com/sukrutsathaye/mono-magic/pull/163) feat(vue-vuetify): implement Batch 2 molecules (Accordion, Alert, Avatar, Dialog, Tabs, Toast)
- [#164](https://github.com/sukrutsathaye/mono-magic/pull/164) feat(vue-vuetify): implement Batch 3 molecules (Breadcrumbs, DatePicker, ListItem, Pagination, Rating, Stepper)
- [#165](https://github.com/sukrutsathaye/mono-magic/pull/165) feat(vue-vuetify): implement MagicNavbar, MagicDataTable, and MagicShowcaseCatalog organisms (Wave 4 Batch 4)
- [#166](https://github.com/sukrutsathaye/mono-magic/pull/166) feat(svelte-tw): implement Batch 1 molecules (Card, FormField, Menu, SearchBar, Select)
- [#167](https://github.com/sukrutsathaye/mono-magic/pull/167) feat(svelte-tw): implement Batch 2 molecules (Accordion, Alert, Avatar, Dialog, Tabs, Toast)
- [#168](https://github.com/sukrutsathaye/mono-magic/pull/168) feat(svelte-tw): implement Batch 3 molecules (Breadcrumbs, DatePicker, ListItem, Pagination, Rating, Stepper)
- [#169](https://github.com/sukrutsathaye/mono-magic/pull/169) feat(svelte-tw): implement MagicNavbar, MagicDataTable, and MagicShowcaseCatalog organisms (Wave 4 Batch 4)
- [#170](https://github.com/sukrutsathaye/mono-magic/pull/170) fix(sandbox-expo): pin react 19.2.3 and Expo SDK 56 native deps for Expo Go
