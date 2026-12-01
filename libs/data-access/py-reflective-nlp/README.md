# `py-reflective-nlp` (`libs/data-access/py-reflective-nlp`)

> Contract-first Python (`>=3.12`, `uv`) data-access and NLP/LLM orchestration library for the **Reflective Learning** platform: content ingestion (Wikipedia, Markdown, PDF/EPUB), keyword extraction, chapter question generation with an LLM or deterministic fallback, semantic answer grading, and an async SQLite repository.

- **Python Package**: `py-reflective-nlp` (import path `py_reflective_nlp`, PEP 561 `py.typed`)
- **Runtime Dependencies**: `httpx >= 0.28`, `pydantic >= 2.10`, and workspace packages `py-data-access-interfaces`, `py-utils-common`, `py-utils-nlp`
- **Nx Project**: `py-reflective-nlp`
- **Tags**: `scope:data-access`, `type:data-access`, `lang:py`, `provider:reflective-nlp`
- **Domain Boundary**: Implements the `reflective` Protocols and `DataRepository` from `py-data-access-interfaces` and re-exports its DTOs. Must never import `libs/features/*` or app code. Network (`httpx`), LLM and embedding backends are injected so every provider runs offline in tests.

## Architecture & Capabilities

- **`ContentSourceProvider` Protocol & Implementations**:
  - `WikipediaApiSource`: Async MediaWiki Action API extractor using `httpx.AsyncClient` (with injectable client support).
  - `MarkdownTextSource`: Heading-aware (`#`, `##`, `###`) raw text and Markdown paragraph parser powered by `py_utils_nlp`.
  - `DocumentBookSource`: Async PDF and EPUB chapter extractor accepting a pluggable `DocumentParserAdapter` offloaded via `asyncio.to_thread`.
- **`SemanticGrader` Protocol & `FastEmbedSemanticGrader`**:
  - Two-tier semantic similarity grading with canonical bands (`correct`, `likely_ok`, `likely_wrong`, `wrong`).
  - Accepts an injectable `EmbeddingBackend` (defaulting to a deterministic lexical/n-gram embedding backend for offline unit testing, or `fastembed.TextEmbedding` in production).
- **`LLMQuestionGenerator` Protocol & `TemplateLLMQuestionGenerator`**:
  - Generates structured `ChapterQuestionBundle` payloads (`SmartMCQItem` with `DistractorChoice` misconception notes, `SmartSubjectiveItem` with `BloomLevel` and rubric key points) via an injectable `StructuredLLMClient` with a deterministic NLP fallback powered by `py_utils_nlp`.
- **`SqliteReflectiveRepository`**:
  - Async SQLite (`sqlite3` + `asyncio.to_thread`) generic repository implementing `DataRepository[TEntity, TId]` from `py-data-access-interfaces` and passing `assert_repository_contract`.

## Nx Targets

```bash
pnpm nx lint py-reflective-nlp
pnpm nx typecheck py-reflective-nlp
pnpm nx test py-reflective-nlp
```

---

<!-- COVERAGE_TABLE_START -->
## Test & Coverage Summary

> Auto-synced by `node tools/ci/sync-readmes-and-coverage.mjs`. Updated whenever new functions or unit tests are written.

| Project | Runner | Lines | Statements | Functions | Branches | Threshold | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `py-reflective-nlp` | Pytest (`pytest --cov`) | **90.1%** | **90.1%** | **90.1%** | **90.1%** | `>= 80%` | Passing |
<!-- COVERAGE_TABLE_END -->
