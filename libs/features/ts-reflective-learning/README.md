# `@mono-magic/features-ts-reflective-learning` (`libs/features/ts-reflective-learning`)

> Framework-agnostic TypeScript state for the Reflective Learning app: topic library, chapter reader, MCQ and subjective quizzes, teacher curation and topic ingestion, all driven through `IReflectiveLearningService` and mapped to the `@mono-magic/atomic-design-interfaces` organism and template contracts.

- **npm Package**: `@mono-magic/features-ts-reflective-learning` (private workspace package, ESM)
- **Nx Project**: `features-ts-reflective-learning`
- **Tags**: `scope:features`, `type:feature`, `lang:ts`
- **Workspace Dependencies**: `@mono-magic/atomic-design-interfaces`, `@mono-magic/data-access-ts-interfaces`, `@mono-magic/utils-ts-core`
- **Domain Boundary**: Depends only on `type:interfaces` contracts and `utils`. It never imports a concrete provider (`ts-reflective-api`, `ts-supabase`) or a UI framework: apps inject the service and adapt the controllers to their own reactivity.

## Features

- **Observable controllers without a framework**: every controller exposes `getState()` and `subscribe(listener)`, so Angular can wrap it in a signal, React in `useSyncExternalStore`, Vue in a `shallowRef` and Svelte in a readable store.
- **DTO ↔ UI contract mappers**: pure functions translate wire DTOs (`raw_text`, `likely_ok`, option text answers) to UI contracts (`raw-text`, `likely-ok`, option ids) and back.
- **Stale-response guard**: a slower, older request never overwrites the state of a newer one (`BaseController.latest`).
- **Optimistic curation**: keyword decisions and question edits apply at once and roll back if the service rejects them.
- **Ingestion job tracking**: validates the form, starts the job, follows its SSE progress and closes the stream when the job ends, is reset or the view is disposed.

## Official Documentation & References

| Topic / Technology | Reference | Why It Is Used Here |
| :--- | :--- | :--- |
| **Observer pattern / external stores** | [React: `useSyncExternalStore`](https://react.dev/reference/react/useSyncExternalStore) | The `getState` + `subscribe` shape every controller implements |
| **Angular signals** | [Angular: Signals](https://angular.dev/guide/signals) | How `apps/reflective-learning-web` adapts the controllers |
| **Optimistic UI** | [TanStack Query: Optimistic Updates](https://tanstack.com/query/latest/docs/framework/react/guides/optimistic-updates) | Rollback strategy of `CurationController` |
| **Project blueprint** | [`docs/projects/reflective-learning.md`](../../../docs/projects/reflective-learning.md) | Product flows the controllers implement |

## Public API

| Module | Symbol | Kind | Description |
| :--- | :--- | :--- | :--- |
| `core/store` | `StateStore`, `ReadableState`, `StateListener` | `class` / `interface` / `type` | Minimal observable state container |
| `core/controller` | `BaseController`, `AsyncState` | `abstract class` / `interface` | Shared `loading`/`error` state and the stale-response guard |
| `mappers/reflective.mappers` | `toIngestionSource`, `toSourceKind`, `toGradeBand`, `isPassingBand`, `SOURCE_KIND_LABELS` | `function` / `const` | Enumeration mapping between wire and UI values |
| `mappers/reflective.mappers` | `toTopicStatus`, `toTopicCard`, `formatUpdatedLabel` | `function` | Topic summary → `MagicTopicCardItem` |
| `mappers/reflective.mappers` | `toReaderParagraph`, `chapterTitle` | `function` | Chapter page → reader paragraphs and titles |
| `mappers/reflective.mappers` | `toMcqQuestion`, `toMcqFeedback`, `toMcqResultItem`, `toSubjectiveGrade`, `toSubjectiveResultItem` | `function` | Quiz DTOs → runner questions, feedback, grades and result rows |
| `mappers/reflective.mappers` | `toKeywordDecision`, `toCurationKeyword`, `toCurationQuestion` | `function` | Curation DTOs → keyword cards and question rows |
| `mappers/reflective.mappers` | `toIngestTopicInput`, `toIngestionProgress` | `function` | Ingestion form values → `IngestTopicInput`; SSE events → panel progress |
| `controllers/topic-library.controller` | `TopicLibraryController`, `TopicLibraryState` | `class` / `interface` | `load(query)`, `refresh()`, `findTopic(id)`; cards carry saved progress (`progressPercent`, "2 of 5 chapters · Score 80%" summary) |
| `controllers/study-reader.controller` | `StudyReaderController`, `StudyReaderState` | `class` / `interface` | `open(topicId, title, chapter?)`, `goToChapter`, `next`, `previous`, `markRead` (saves the chapter as completed), `refresh`; exposes `maxParagraphIndex` for chapter-gated quizzes, `progress` (chapters completed, overall score) and `mcqAvailable`/`mcqTotal` |
| `controllers/mcq-quiz.controller` | `McqQuizController`, `McqQuizState`, `QuizScore` | `class` / `interface` | `start(topicId, maxParagraphIndex, count?)`, `answer`, `setQuestionIndex`, `submit`, `reset` |
| `controllers/subjective-quiz.controller` | `SubjectiveQuizController`, `SubjectiveQuizState` | `class` / `interface` | `load(topicId)` (approved questions only), `setAnswer`, `submit`, `retry`, `next`, `restart` |
| `controllers/curation.controller` | `CurationController`, `CurationState` | `class` / `interface` | `load(topicId, paragraphs?)`, `setKeywordIndex`, `decideKeyword`, `setQuestionApproval`, `saveQuestionPrompt` |
| `controllers/ingestion.controller` | `IngestionController`, `IngestionState` | `class` / `interface` | `submit(values)`, `reset()`, `dispose()`; `onReady` callback option |

## Usage Examples

### 1. Reader, then a chapter-gated MCQ quiz

```ts
import { McqQuizController, StudyReaderController } from '@mono-magic/features-ts-reflective-learning';

const reader = new StudyReaderController(service, { pageSize: 10 });
await reader.open(topic.id, topic.title);

const quiz = new McqQuizController(service);
reader.markRead();
await quiz.start(topic.id, reader.getState().maxParagraphIndex, 5);
quiz.answer(questionId, optionId);
await quiz.submit();
console.log(quiz.getState().result?.scorePercent);
```

### 2. Adapting a controller to Angular signals

```ts
import { DestroyRef, inject, signal } from '@angular/core';
import { TopicLibraryController } from '@mono-magic/features-ts-reflective-learning';

export function toSignal<S>(controller: { getState(): S; subscribe(l: (s: S) => void): () => void }) {
  const state = signal(controller.getState());
  inject(DestroyRef).onDestroy(controller.subscribe((next) => state.set(next)));
  return state.asReadonly();
}

const library = new TopicLibraryController(service);
const libraryState = toSignal(library); // libraryState().cards → <magic-topic-library-template>
```

### 3. Ingestion with live progress

```ts
const ingestion = new IngestionController(service, { onReady: () => library.refresh() });
ingestion.subscribe(({ progress, errors }) => render(progress, errors));
await ingestion.submit({ title: 'Black Hole', source: 'wikipedia', query: 'Black hole' });
// later, when the view closes
ingestion.dispose();
```

## Nx Targets

```bash
pnpm nx lint features-ts-reflective-learning
pnpm nx typecheck features-ts-reflective-learning
pnpm nx test features-ts-reflective-learning
```

Tests use a fake `IReflectiveLearningService` (`src/lib/testing/fake-service.ts`) whose methods fail unless stubbed, plus DTO fixtures, so each spec states exactly which calls it expects.

---

<!-- COVERAGE_TABLE_START -->
## Test & Coverage Summary

> Auto-synced by `node tools/ci/sync-readmes-and-coverage.mjs`. Updated whenever new functions or unit tests are written.

| Project | Runner | Lines | Statements | Functions | Branches | Threshold | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `features-ts-reflective-learning` | Vitest V8 (`@vitest/coverage-v8`) | **99.4%** | **99.5%** | **100.0%** | **98.5%** | `>= 80%` | Passing |
<!-- COVERAGE_TABLE_END -->
