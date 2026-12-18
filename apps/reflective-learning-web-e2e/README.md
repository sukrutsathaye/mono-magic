# `reflective-learning-web-e2e` (`apps/reflective-learning-web-e2e`)

Playwright journeys for [`reflective-learning-web`](../reflective-learning-web/README.md), run against the real local stack: the Supabase emulator, the FastAPI service and the Angular dev server.

## Official References

- [Playwright Test](https://playwright.dev/docs/intro)
- [Nx Playwright Plugin (`@nx/playwright`)](https://nx.dev/nx-api/playwright)

## Journeys (`src/journeys.spec.ts`)

| Journey | Checks |
| --- | --- |
| Guest deep link | Redirects to `/login` with a return URL |
| Student practice quiz | A new student opens the Practice card; the quiz holds every question read so far (count defaults to all), graded review, results, saved score, answered questions not offered again |
| Chapter prompt and progress | Next saves the chapter and opens the quiz prompt; Keep reading moves on; progress survives a reload and shows on the library card |
| Collapsible chapter pane | Hide and show the chapter outline |
| Reread a missed answer | A missed question's "Reread paragraph N" opens the reader on that paragraph, highlighted |
| Student written answer | Free-text answer gets a similarity grade |
| Student and curation | `/topics/:id/curate` sends a student back to the library |
| Teacher keyword review | Flips a keyword decision and restores it, so reruns start from the seeded state |
| Teacher add topic | Opens the ingestion form |
| Theme switching | Switches to dark, keeps it after a reload, and switches back to light |

Journeys that depend on quiz history sign up a fresh student through the local Supabase Auth API, so reruns against the same stack start with every question unseen.

## Running

```bash
pnpm nx run api-reflective-learning:emulator-up   # Docker required
pnpm nx run api-reflective-learning:seed
pnpm nx e2e reflective-learning-web-e2e
```

Playwright starts its own API on port 8000 with the offline `hash` embedder, so stop any API you already run there. `nx e2e` starts the app's dev server. Chromium is the only browser; install it with `pnpm exec playwright install chromium`, or point `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` at an existing build.
