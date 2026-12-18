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
- **`FastEmbedBackend`** (optional `embeddings` extra): runs the Hugging Face model [`sentence-transformers/all-MiniLM-L6-v2`](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2) through `fastembed`'s ONNX runtime on CPU, so grading needs no API key and costs nothing. The ~90 MB model downloads once from the Hugging Face Hub and is cached under `FASTEMBED_CACHE_PATH`. `warm_up()` loads it eagerly. Texts are embedded 16 at a time to keep peak memory low. Install with `uv sync --package py-reflective-nlp --extra embeddings`.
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
- **`SemanticKeywordExtractor`** (default in the API; needs the `phrases` extra for spaCy and the `embeddings` extra for a real model): a KeyBERT-style ranker.
  1. `SpacyPhraseFinder` runs spaCy's `en_core_web_sm` (~12 MB) and keeps only noun phrases and named entities. It trims determiners, numbers, superlatives and "the term …", and merges plural and casing variants. This restores the POS filter of the 2020-21 app.
  2. Each candidate is scored by cosine similarity to its best paragraph (0.35) and to the topic title (0.65), times `1 + ln(1 + frequency)`. Multi-word phrases and people are boosted, and single lowercase nouns are damped.
  3. Single words that mostly occur inside a kept phrase ("hole" in "black hole") are dropped. `mmr_select` then picks about one keyword per paragraph (20 to 120).

  On the Black Hole fixture, the top 80 keywords include 22 of the teacher's 82 approved ones. The old YAKE + TextRank merge also matched 22, but only within its full list of 547. Adding TF-IDF, TextRank and YAKE votes on top lowered the match count on both legacy topics with teacher labels (Black Hole and Proton), so the ensemble is not used. All ten legacy topics take about 4 s each on CPU, with peak memory around 700 MB.
- **`KeywordQuestionGenerator`**: a deterministic `LLMQuestionGenerator` built once per topic. It remembers what it has asked, so no keyword or sentence repeats across chapters.
  - MCQs blank every form of one whole phrase and skip sentences that would leak the answer.
  - At most two MCQs come from each paragraph.
  - Distractors are same-kind keywords (people for people, phrases of similar length) that are close to the answer in embedding space, but not near-synonyms (cosine below 0.9). No two distractors share a word.
  - Open questions rotate by keyword type: people ("Who is …"), places and organisations ("What part does … play …"), "How is X related to Y?", and four explain or describe variants.
  - Teacher-rejected keywords are never asked, and approved keywords are asked first.
- **`LangChainOpenQuestionWriter`** (optional `llm` extra): LLM-written open questions at **one call per topic**. Free Gemini quotas can be a few dozen requests a day, so per-chapter calls would run out after a couple of topics.
  - `choose_open_question_targets` picks one keyword per chapter locally, approved ones first, and gathers up to three sentences that mention it.
  - All targets go in one prompt through LangChain structured output (`OpenQuestionSet`).
  - `from_chat_models(primary, *fallbacks)` chains providers with `with_fallbacks`. `gemini_chat_model` (default `gemini-flash-lite-latest`, the free model with the largest daily quota) comes first, then `openai_compatible_chat_model` for Groq, OpenRouter, the Hugging Face router or a local Ollama.
  - Each model retries once and times out after 60 s, so an exhausted quota moves on quickly.
  - When every provider fails, it returns `UNAVAILABLE` and the caller keeps the local `KeywordQuestionGenerator` prompts.
  - Drafts naming a keyword that wasn't requested, or missing rubric points, are dropped.
- **`HybridKeywordExtractor`**: the older `KeywordExtractor`, which merges the `py_utils_nlp` YAKE and TextRank extractors per paragraph and ranks by frequency, with TF-IDF as a tie-breaker. It is kept for the model-free `statistical` pipeline.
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
| **spaCy noun chunks & NER** | [spaCy linguistic features](https://spacy.io/usage/linguistic-features), [`en_core_web_sm`](https://spacy.io/models/en#en_core_web_sm) | `SpacyPhraseFinder` candidate phrases |
| **KeyBERT / embedding keyword ranking** | [KeyBERT](https://maartengr.github.io/KeyBERT/) | `SemanticKeywordExtractor` scoring |
| **Maximal Marginal Relevance** | [Carbonell & Goldstein, SIGIR 1998](https://www.cs.cmu.edu/~jgc/publication/The_Use_MMR_Diversity_Based_LTMIR_1998.pdf) | Diverse keyword and distractor picks via `py_utils_nlp.mmr_select` |
| **TF-IDF / TextRank / YAKE** | [TF-IDF](https://en.wikipedia.org/wiki/Tf%E2%80%93idf), [TextRank (EMNLP 2004)](https://aclanthology.org/W04-3252/), [YAKE](https://github.com/LIAAD/yake) | `HybridKeywordExtractor`, via `py-utils-nlp` |
| **LangChain** | [Structured output](https://docs.langchain.com/oss/python/langchain/structured-output), [Fallbacks](https://python.langchain.com/docs/how_to/fallbacks/), [Google Gemini](https://docs.langchain.com/oss/python/integrations/chat/google_generative_ai) | `LangChainOpenQuestionWriter` provider chain |
| **Bloom's Taxonomy** | [Vanderbilt CFT: Bloom's Taxonomy](https://cft.vanderbilt.edu/guides-sub-pages/blooms-taxonomy/) | `BloomLevel` on generated subjective questions |
| **SQLite + asyncio** | [`sqlite3`](https://docs.python.org/3/library/sqlite3.html), [`asyncio.to_thread`](https://docs.python.org/3/library/asyncio-task.html#asyncio.to_thread) | `SqliteReflectiveRepository` runs blocking SQLite calls off the event loop |

## Public API

| Module | Symbol | Kind | Description |
| :--- | :--- | :--- | :--- |
| `sources` | `WikipediaApiSource(client=None)` | `ContentSourceProvider` | `SourceKind.WIKIPEDIA` ingestion over the MediaWiki Action API |
| `sources` | `MarkdownTextSource()` | `ContentSourceProvider` | Raw text and Markdown, split into heading-aware `ParagraphDTO`s |
| `sources` | `DocumentBookSource(adapter=None)`, `DefaultDocumentParserAdapter` | `ContentSourceProvider` / `DocumentParserAdapter` | PDF / EPUB chapters through a pluggable parser (default decodes text-based payloads) |
| `sources` | `ContentSourceRegistry(providers=None)` | class | `register(provider)` and `fetch_paragraphs(request)` dispatch by `SourceKind` |
| `phrases` | `SpacyPhraseFinder(model_name=SPACY_MODEL, loader=None)`, `PhraseSource`, `PhraseCandidate` | class / Protocol / dataclass | `find(paragraphs)` → candidates merged across variants; `warm_up()` (needs the `phrases` extra) |
| `semantic_keywords` | `SemanticKeywordExtractor(finder, embeddings, topic="", max_keywords=None, weights=None)`, `KeywordRankingWeights` | `KeywordExtractor` | `extract(paragraphs)` → ranked `KeywordDTO`s; `for_topic(title)` shares the models |
| `keyword_questions` | `KeywordQuestionGenerator(keywords, embeddings=None)` | `LLMQuestionGenerator` | Per-topic, non-repeating MCQs and open questions from keywords |
| `open_questions` | `LangChainOpenQuestionWriter(chain)`, `.from_chat_models(primary, *fallbacks)`, `OpenQuestionWriter`, `OpenQuestionTarget`, `choose_open_question_targets(...)`, `gemini_chat_model(api_key, model)`, `openai_compatible_chat_model(base_url, api_key, model)` | `OpenQuestionWriter` | One structured LLM call per topic with provider fallback (needs the `llm` extra) |
| `llm_generator` | `HybridKeywordExtractor(top_k_per_paragraph=5)` | `KeywordExtractor` | `extract(paragraphs)` → `KeywordDTO`s (statistical pipeline) |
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

### 2. Extract Keywords and Build Non-Repeating Questions

```python
from py_reflective_nlp import (
    FastEmbedBackend,
    KeywordQuestionGenerator,
    SemanticKeywordExtractor,
    SpacyPhraseFinder,
)

embeddings = FastEmbedBackend()  # all-MiniLM-L6-v2, shared with grading
extractor = SemanticKeywordExtractor(SpacyPhraseFinder(), embeddings, topic="Black Hole")
keywords = (await extractor.extract(paragraphs)).value
# ['black hole', 'event horizon', 'supermassive black hole', 'general relativity', ...]

generator = KeywordQuestionGenerator(keywords, embeddings)  # one per topic
for start in range(0, len(paragraphs), 10):
    bundle = await generator.generate_for_chapter("Black Hole", paragraphs[start : start + 10])
# "The boundary of the region from which no escape is possible is called the _____."
#   -> event horizon | black hole · general relativity · early universe
```

### 3. Grade an Open-Ended Answer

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

### 4. Persist Topics in SQLite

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
| `py-reflective-nlp` | Pytest (`pytest --cov`) | **93.2%** | **93.2%** | **93.2%** | **93.2%** | `>= 80%` | Passing |
<!-- COVERAGE_TABLE_END -->
