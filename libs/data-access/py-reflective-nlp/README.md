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
  - Cosine similarity between the answer and the reference, mapped to canonical bands by per-model `GradeThresholds` (raw scores are not comparable across models).
  - Accepts an injectable `EmbeddingBackend`: `FastEmbedBackend` for real grading, or the deterministic n-gram hashing backend (offline, word overlap only, used in unit tests) when none is passed.
- **`FastEmbedBackend`** (optional `embeddings` extra): runs the Hugging Face model [`sentence-transformers/all-MiniLM-L6-v2`](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2) through `fastembed`'s ONNX runtime on CPU, so grading needs no API key and costs nothing. The ~90 MB model downloads once from the Hugging Face Hub and is cached under `FASTEMBED_CACHE_PATH`. `warm_up()` loads it eagerly. Install with `uv sync --package py-reflective-nlp --extra embeddings`.
- **Grade bands per model** (`MODEL_GRADE_THRESHOLDS`, calibrated in `tests/test_real_model.py`):

  | Backend / model | `correct` | `likely_correct` | `likely_wrong` |
  | :--- | :---: | :---: | :---: |
  | `sentence-transformers/all-MiniLM-L6-v2` (default) | ≥ 0.70 | ≥ 0.50 | ≥ 0.30 |
  | `BAAI/bge-small-en-v1.5` | ≥ 0.84 | ≥ 0.72 | ≥ 0.62 |
  | `DeterministicHashEmbeddingBackend` | ≥ 0.75 | ≥ 0.40 | ≥ 0.20 |

  Any other model needs explicit `grade_thresholds`. Embeddings measure topical closeness, not factual truth: an answer that reuses the reference's words but states something false ("photosynthesis is how animals breathe") still scores high, so teacher review stays in the loop.
- **Legacy topic fixtures** (`py_reflective_nlp.fixtures`): ten topics exported from the 2020-21 Kivy app by `tools/scripts/export-legacy-topics.py`, keeping source paragraphs and the teacher's approved keywords and curated subjective questions. Text is from Wikipedia under CC BY-SA 4.0; see `fixtures/legacy/ATTRIBUTION.md`.
- **`LLMQuestionGenerator` Protocol & `TemplateLLMQuestionGenerator`**:
  - Generates structured `ChapterQuestionBundle` payloads (`SmartMCQItem` with `DistractorChoice` misconception notes, `SmartSubjectiveItem` with `BloomLevel` and rubric key points) via an injectable `StructuredLLMClient` with a deterministic NLP fallback powered by `py_utils_nlp`.
- **`HybridKeywordExtractor`**: `KeywordExtractor` combining the `py_utils_nlp` TF-IDF, TextRank and YAKE extractors per paragraph.
- **`ContentSourceRegistry`**: Open/Closed dispatcher routing a `ContentSourceRequest` to the provider registered for its `SourceKind`.
- **`SqliteReflectiveRepository`**:
  - Async SQLite (`sqlite3` + `asyncio.to_thread`) generic repository implementing `DataRepository[TEntity, TId]` from `py-data-access-interfaces` and passing `assert_repository_contract`.

## Official Documentation & Algorithm References

| Algorithm / Technology | Reference | Where It Is Used Here |
| :--- | :--- | :--- |
| **MediaWiki Action API** | [API:Main page](https://www.mediawiki.org/wiki/API:Main_page) | `WikipediaApiSource` fetches article extracts from `https://en.wikipedia.org/w/api.php` |
| **HTTPX** | [HTTPX Async Client](https://www.python-httpx.org/async/) | Injectable `httpx.AsyncClient` for Wikipedia requests |
| **FastEmbed / Sentence Transformers** | [FastEmbed](https://qdrant.github.io/fastembed/), [all-MiniLM-L6-v2](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2), [BAAI/bge-small-en-v1.5](https://huggingface.co/BAAI/bge-small-en-v1.5) | `FastEmbedBackend`, the production `EmbeddingBackend` for `FastEmbedSemanticGrader` (MiniLM is the default model) |
| **Cosine Similarity** | [Cosine similarity](https://en.wikipedia.org/wiki/Cosine_similarity) | Answer vs. reference similarity behind the grading bands |
| **Feature Hashing** | [Feature hashing](https://en.wikipedia.org/wiki/Feature_hashing) | `DeterministicHashEmbeddingBackend`, the offline test embedding |
| **TF-IDF / TextRank / YAKE** | [TF-IDF](https://en.wikipedia.org/wiki/Tf%E2%80%93idf), [TextRank (EMNLP 2004)](https://aclanthology.org/W04-3252/), [YAKE](https://github.com/LIAAD/yake) | `HybridKeywordExtractor`, via `py-utils-nlp` |
| **Bloom's Taxonomy** | [Vanderbilt CFT: Bloom's Taxonomy](https://cft.vanderbilt.edu/guides-sub-pages/blooms-taxonomy/) | `BloomLevel` on generated subjective questions |
| **SQLite + asyncio** | [`sqlite3`](https://docs.python.org/3/library/sqlite3.html), [`asyncio.to_thread`](https://docs.python.org/3/library/asyncio-task.html#asyncio.to_thread) | `SqliteReflectiveRepository` runs blocking SQLite calls off the event loop |

## Public API

| Module | Symbol | Kind | Description |
| :--- | :--- | :--- | :--- |
| `sources` | `WikipediaApiSource(client=None)` | `ContentSourceProvider` | `SourceKind.WIKIPEDIA` ingestion over the MediaWiki Action API |
| `sources` | `MarkdownTextSource()` | `ContentSourceProvider` | Raw text and Markdown, split into heading-aware `ParagraphDTO`s |
| `sources` | `DocumentBookSource(adapter=None)`, `DefaultDocumentParserAdapter` | `ContentSourceProvider` / `DocumentParserAdapter` | PDF / EPUB chapters through a pluggable parser (default decodes text-based payloads) |
| `sources` | `ContentSourceRegistry(providers=None)` | class | `register(provider)` and `fetch_paragraphs(request)` dispatch by `SourceKind` |
| `llm_generator` | `HybridKeywordExtractor(top_k_per_paragraph=5)` | `KeywordExtractor` | `extract(paragraphs)` → `KeywordDTO`s |
| `llm_generator` | `TemplateLLMQuestionGenerator(llm_client=None, model=...)` | `LLMQuestionGenerator` | `build_prompt(...)` and `generate_for_chapter(topic, paragraphs, max_mcqs=8, max_subjective=3)` → `ChapterQuestionBundle` |
| `llm_generator` | `CHAPTER_PROMPT_TEMPLATE` | `str` | Prompt template sent to the `StructuredLLMClient` |
| `grading` | `FastEmbedSemanticGrader(embedding_backend=None, thresholds=None)` | `SemanticGrader` | `grade(question, answer)` → `SubjectiveGradeResult`; `classify_band(score)`, `model_name`, `thresholds` |
| `grading` | `GradeThresholds(correct, likely_correct, likely_wrong)` | — | Frozen band cut-offs; `classify(score)` → `GradeBand` |
| `grading` | `DeterministicHashEmbeddingBackend(dimensions=128)` | `EmbeddingBackend` | Offline, deterministic n-gram hashing embeddings |
| `embeddings` | `FastEmbedBackend(model_name=DEFAULT_EMBEDDING_MODEL, model_factory=None, grade_thresholds=None)` | `EmbeddingBackend` | Hugging Face sentence embeddings via `fastembed` (needs the `embeddings` extra); `warm_up()`, `grade_thresholds` |
| `fixtures` | `load_legacy_topic(slug)`, `load_legacy_topics()`, `list_legacy_topic_slugs()`, `LegacyTopicFixture`, `CuratedSubjectiveQuestion` | functions / models | Typed access to the bundled legacy topic JSON; `LegacyTopicFixture.to_paragraphs()` → `ParagraphDTO`s |
| `repository` | `SqliteReflectiveRepository[TEntity, TId](model_cls, database=":memory:", table_name=..., id_field="id")` | `BaseDataRepository` | Async CRUD, `find_many(QuerySpec)`, `transaction` and `close` for any Pydantic model |
| (re-export) | `SourceKind`, `IngestionStatus`, `GradeBand`, `BloomLevel`, `ContentSourceRequest`, `ParagraphDTO`, `KeywordDTO`, `MCQQuestionDTO`, `SubjectiveQuestionDTO`, `SubjectiveGradeResult`, `DistractorChoice`, `SmartMCQItem`, `SmartSubjectiveItem`, `ChapterQuestionBundle`, `TopicSummaryDTO` and the reflective Protocols | — | Re-exported from `py_data_access_interfaces.reflective` for convenience |

Every async method returns `Result[T, DataAccessError]` instead of raising.

## Usage Examples

### 1. Ingest Markdown and Generate a Chapter Quiz

```python
from py_reflective_nlp import (
    ContentSourceRegistry,
    ContentSourceRequest,
    MarkdownTextSource,
    SourceKind,
    TemplateLLMQuestionGenerator,
    WikipediaApiSource,
)

registry = ContentSourceRegistry([MarkdownTextSource(), WikipediaApiSource()])
paragraphs = await registry.fetch_paragraphs(
    ContentSourceRequest(
        kind=SourceKind.MARKDOWN,
        title="Photosynthesis",
        raw_content="# Light reactions\n\nChlorophyll absorbs light energy in the thylakoid membranes.",
    )
)
if paragraphs.is_ok():
    generator = TemplateLLMQuestionGenerator()  # no LLM client: deterministic NLP fallback
    bundle = await generator.generate_for_chapter("Photosynthesis", paragraphs.value)
    if bundle.is_ok():
        print(bundle.value.concepts, len(bundle.value.mcqs), len(bundle.value.subjective_questions))
```

### 2. Grade an Open-Ended Answer

```python
from py_reflective_nlp import FastEmbedBackend, FastEmbedSemanticGrader, SubjectiveQuestionDTO

grader = FastEmbedSemanticGrader(FastEmbedBackend())  # all-MiniLM-L6-v2 from Hugging Face
question = SubjectiveQuestionDTO(
    keyword="chlorophyll",
    prompt="What does chlorophyll do?",
    reference_sentences=["Chlorophyll absorbs light energy."],
)
result = await grader.grade(question, "It absorbs light energy for the plant.")
# Ok(SubjectiveGradeResult(similarity_score=0.7264, band=GradeBand.CORRECT, ...))
```

### 3. Persist Topics in SQLite

```python
from py_reflective_nlp import SqliteReflectiveRepository, TopicSummaryDTO

topics = SqliteReflectiveRepository(TopicSummaryDTO, database="reflective.db", table_name="topics")
saved = await topics.create(topic)
await topics.close()
```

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
| `py-reflective-nlp` | Pytest (`pytest --cov`) | **89.2%** | **89.2%** | **89.2%** | **89.2%** | `>= 80%` | Passing |
<!-- COVERAGE_TABLE_END -->
