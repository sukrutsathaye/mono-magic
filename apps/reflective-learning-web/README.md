# `reflective-learning-web` (`apps/reflective-learning-web`)

Angular 22 web app for **Reflective Learning**: students read a topic chapter by chapter (the chapter pane collapses), and finishing a chapter saves it and offers a quiz on everything read so far, also available any time from the Practice button. MCQ quizzes hold every unseen question up to that point in random order, never repeat questions from earlier quizzes, and missed answers link back to their paragraph; chapters completed and the overall score show in the reader and on library cards; teachers and admins also curate keywords and questions and add new topics. Pages are thin shells over the `@mono-magic/ng-mat` templates, driven by the framework-agnostic controllers in `@mono-magic/features-ts-reflective-learning` and the `@mono-magic/data-access-ts-reflective-api` client.

## Official References

- [Angular Documentation](https://angular.dev/) (standalone components, signals, zoneless change detection)
- [Angular Material](https://material.angular.dev/)
- [Supabase Auth (`supabase-js`)](https://supabase.com/docs/reference/javascript/auth-signinwithpassword)

## Architecture

| Layer | Where | What it does |
| --- | --- | --- |
| Auth | `src/app/core/auth.service.ts` | Signs in and up with Supabase Auth. The role comes only from `app_metadata.role` (set by a database trigger from the requested role), defaulting to `student`. |
| API | `src/app/core/reflective.providers.ts` | Provides `ReflectiveLearningApiClient` with the user's access token, and `stateSignal()` to mirror a controller's state into a signal. |
| Live updates | `src/app/core/fetch-event-source.ts` | A `fetch`-based EventSource, because the ingestion SSE endpoint needs the `Authorization` header that `EventSource` cannot send. |
| Theme | `src/app/core/theme.service.ts`, `src/app/core/theme-toggle.ts` | `ThemeService` keeps the light/dark preference (saved in `localStorage` under `rl-theme`, or following the OS until the user picks one) and puts `rl-theme-light` / `rl-theme-dark` on `<html>`. `ThemeToggle` is the floating button that switches it on every page. |
| Guards | `src/app/core/guards.ts` | `authGuard`, `curatorGuard` (teacher/admin) and `guestGuard`. |
| Pages | `src/app/pages/*.page.ts` | One page per template, lazily loaded. |

## Routes

| Route | Who | Template |
| --- | --- | --- |
| `/login` | guests | `magic-auth-template` (sign in, or sign up as student or teacher) |
| `/library` | signed in | `magic-topic-library-template` |
| `/topics/:id/read?chapter=&focus=` | signed in | `magic-study-reader-template` (`focus` scrolls to and highlights a paragraph) |
| `/topics/:id/quiz?kind=mcq\|subjective&max=&count=&next=` | signed in | `magic-assessment-template` (no `count`: every unseen question) |
| `/topics/:id/curate` | teacher, admin | `magic-curation-workspace-template` (keywords, questions) |
| `/topics/new` | teacher, admin | `magic-curation-workspace-template` (ingestion) |

## Look and Theming

The app owns its brand; `@mono-magic/ng-mat` stays brand-neutral.

| File | What it holds |
| --- | --- |
| `src/theme/_palette.scss` | Ink-indigo primary (`#3B4BA8`), marigold tertiary (`#E8B004`) and slate neutral palettes, generated with `ng generate @angular/material:theme-color`. Regenerate rather than hand-edit. |
| `src/styles.scss` | One Material 3 theme with `theme-type: color-scheme`, so every system token is a `light-dark()` pair. Switching themes only flips `color-scheme` on `<html>`. Figtree sets the interface and Literata the headings and chapter text. |
| `src/theme/_overrides.scss` | Brand tokens (`--rl-canvas`, `--rl-card`, `--rl-highlight`, radii, card shadow), Material overrides (rounded cards and fields, pill buttons, quieter card subtitles) and page polish (reading measure, full-height pages, a surface-toned navbar in dark mode, focus rings). |
| `src/index.html` | Loads the fonts and applies the saved theme before Angular boots, so dark mode never flashes light. |

## Local Setup

The app talks to the local Supabase emulator and the FastAPI service. `src/environments/environment.ts` points at them and holds only the Supabase CLI's public demo publishable key; real keys are never committed.

```bash
pnpm nx run api-reflective-learning:emulator-up   # Docker required
pnpm nx run api-reflective-learning:seed          # demo topics + accounts
REFLECTIVE_EMBEDDING_BACKEND=hash pnpm nx serve api-reflective-learning
pnpm nx serve reflective-learning-web             # http://localhost:4200
```

Seeded accounts: `student@reflective.local`, `teacher@reflective.local` and `admin@reflective.local`, all with password `password123`.

## GitHub Pages Deploy

The showcase portal ([`showcase-portal`](../showcase-portal/README.md)) hosts the app at `<pages-url>/reflective-learning-web/`. Pages serves static files only, so the app calls a hosted Supabase project and a hosted copy of `api-reflective-learning`. `pnpm nx run reflective-learning-web:build-pages` runs `scripts/build-pages.mjs`, which:

1. reads the browser-safe repository variables `RL_API_BASE_URL`, `RL_SUPABASE_URL` and `RL_SUPABASE_PUBLISHABLE_KEY` (Settings > Secrets and variables > Actions > Variables);
2. writes the git-ignored `src/environments/environment.pages.ts` with hash routing on, so deep links work without server rewrites;
3. builds the `pages` configuration with base href `$PAGES_BASE_PATH/reflective-learning-web/`.

`tools/ci/storybook-pages.mjs` discovers any app with a `build-pages` target and only builds it when `scripts/build-pages.mjs --check` passes, so the portal skips the app until the variables exist. Server secrets (database URL, Gemini key) live with the API host, never here. `node --test apps/reflective-learning-web/scripts/build-pages.spec.mjs` covers the helpers.

## Commands

```bash
pnpm nx serve reflective-learning-web
pnpm nx build reflective-learning-web
pnpm nx run reflective-learning-web:build-pages   # needs the RL_* variables
pnpm nx test reflective-learning-web
pnpm nx lint reflective-learning-web
pnpm nx typecheck reflective-learning-web
pnpm nx e2e reflective-learning-web-e2e   # see apps/reflective-learning-web-e2e
```

## Tests

Unit tests (Vitest via AnalogJS) cover the auth service, role helpers, guards, the SSE parser, the providers, the theme service and the theme toggle, with an 80% threshold on `src/app/core`. The pages are covered end to end by [`reflective-learning-web-e2e`](../reflective-learning-web-e2e/README.md).
