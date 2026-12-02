# `reflective-learning-web-e2e` (`apps/reflective-learning-web-e2e`)

Playwright journeys for [`reflective-learning-web`](../reflective-learning-web/README.md), run against the real local stack: the Supabase emulator, the FastAPI service and the Angular dev server.

## Official References

- [Playwright Test](https://playwright.dev/docs/intro)
- [Nx Playwright Plugin (`@nx/playwright`)](https://nx.dev/nx-api/playwright)

## Journeys (`src/journeys.spec.ts`)

| Journey | Checks |
| --- | --- |
| Guest deep link | Redirects to `/login` with a return URL |
| Student MCQ quiz | Library, reader, answer every question, graded review, results, back to reading |
| Student written answer | Free-text answer gets a similarity grade |
| Student and curation | `/topics/:id/curate` sends a student back to the library |
| Teacher keyword review | Flips a keyword decision and restores it, so reruns start from the seeded state |
| Teacher add topic | Opens the ingestion form |
| Theme switching | Switches to dark, keeps it after a reload, and switches back to light |

## Running

```bash
pnpm nx run api-reflective-learning:emulator-up   # Docker required
pnpm nx run api-reflective-learning:seed
pnpm nx e2e reflective-learning-web-e2e
```

Playwright starts its own API on port 8000 with the offline `hash` embedder, so stop any API you already run there. `nx e2e` starts the app's dev server. Chromium is the only browser; install it with `pnpm exec playwright install chromium`, or point `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` at an existing build.
