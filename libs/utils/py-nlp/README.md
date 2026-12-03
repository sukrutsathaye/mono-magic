# `py-utils-nlp` (`libs/utils/py-nlp`)

> Pure, stateless Python NLP text-processing utilities for `mono-magic`: text cleaning, paragraph and sentence segmentation, English morphological normalization, algorithmic keyword extraction (**TF-IDF**, **TextRank**, **YAKE**), boundary-safe keyword masking, and cosine vector similarity.

- **Nx Project**: `py-utils-nlp`
- **Tags**: `scope:utils`, `type:util`, `lang:py`
- **Python Package**: `py-utils-nlp` (import path `py_utils_nlp`, PEP 561 `py.typed`, **zero external runtime dependencies**, `requires-python >= 3.12`)
- **Domain Boundary**: Pure, deterministic standard-library functions only (`scope:utils`). Must never import `libs/data-access/*` or `libs/features/*`, load ML models, or perform I/O. Model-backed NLP (spaCy, embeddings) lives in `libs/data-access/py-reflective-nlp`, which composes these helpers.

---

## Official Documentation, Libraries & Algorithm References

| Algorithm / Technology | Reference | Where It Is Used Here |
| :--- | :--- | :--- |
| **TF-IDF** | [Term Frequency–Inverse Document Frequency](https://en.wikipedia.org/wiki/Tf%E2%80%93idf) | `keywords.extract_keywords_tfidf` — statistical term weighting across paragraphs. |
| **TextRank** | [Mihalcea & Tarau (EMNLP 2004) — TextRank Paper](https://aclanthology.org/W04-3252/) | `keywords.extract_keywords_textrank` — graph-based PageRank keyword scoring over co-occurrence windows. |
| **YAKE!** | [Campos et al. — YAKE Unsupervised Keyword Extraction](https://github.com/LIAAD/yake) | `keywords.extract_keywords_yake` — lightweight statistical feature scoring (casing, position, frequency, relatedness). |
| **Maximal Marginal Relevance** | [Carbonell & Goldstein, SIGIR 1998](https://www.cs.cmu.edu/~jgc/publication/The_Use_MMR_Diversity_Based_LTMIR_1998.pdf) | `similarity.mmr_select`: pick items that are relevant but not redundant (diverse keywords, distractors). |
| **Cosine Similarity** | [Cosine Similarity](https://en.wikipedia.org/wiki/Cosine_similarity) | `similarity.cosine_similarity` & `top_k_similar` — dense embedding comparison for semantic grading. |
| **spaCy** *(Downstream companion)* | [spaCy Documentation](https://spacy.io/usage) | Used in downstream `py-reflective-nlp` alongside these pure stdlib helpers for NER/POS pipelines. |
| **Python `uv` & Ruff / Pyright** | [uv Docs](https://docs.astral.sh/uv/) · [Ruff Docs](https://docs.astral.sh/ruff/) | Workspace dependency management, linting, formatting, and strict type checking. |

---

## Public API Catalog

| Module | Exported Symbols | Description |
| :--- | :--- | :--- |
| `cleaning` | `clean_text` | Normalizes whitespace, citations, and Unicode punctuation deterministically. |
| `segmentation` | `split_paragraphs`, `split_sentences`, `sentences_per_paragraph` | Splits raw passages into paragraphs and abbreviation-aware sentences. |
| `keywords` | `DEFAULT_STOPWORDS`, `ScoredKeyword`, `plural_to_singular`, `singular_to_plural`, `extract_keywords_tfidf`, `extract_keywords_textrank`, `extract_keywords_yake` | Morphological normalization and multi-algorithm unsupervised keyword extraction. |
| `masking` | `mask_keyword_in_sentence` | Word-boundary-safe cloze/blank masking for fill-in-the-blank & MCQ generation. |
| `similarity` | `SimilarityMatch`, `cosine_similarity`, `top_k_similar`, `mmr_select` | Pure-Python vector similarity, ranked top-$k$ retrieval and Maximal Marginal Relevance picks. |

## Usage Examples

### 1. Clean and Segment a Passage

```python
from py_utils_nlp import clean_text, split_paragraphs, split_sentences

passage = clean_text(raw_passage)  # normalize whitespace and Unicode punctuation
paragraphs = split_paragraphs(passage)
sentences = split_sentences(paragraphs[0])
# ('Photosynthesis converts light energy into chemical energy.', 'Plants use chlorophyll to absorb light.')
```

### 2. Extract Keywords with Three Algorithms

```python
from py_utils_nlp import extract_keywords_textrank, extract_keywords_tfidf, extract_keywords_yake

tfidf = extract_keywords_tfidf(paragraphs, top_k=5)  # corpus-level term weighting
textrank = extract_keywords_textrank(passage, top_k=5)  # co-occurrence graph + PageRank
yake = extract_keywords_yake(passage, top_k=5, max_ngram=2)  # single-document keyphrases

for kw in textrank:
    print(kw.term, round(kw.score, 3), kw.frequency)  # e.g. "chlorophyll 1.81 2"
```

### 3. Build a Cloze (Fill-in-the-Blank) Question

```python
from py_utils_nlp import mask_keyword_in_sentence, plural_to_singular

mask_keyword_in_sentence("Plants use chlorophyll to absorb light.", "chlorophyll")
# "Plants use _____ to absorb light."
plural_to_singular("leaves")  # "leaf"
plural_to_singular("mechanics")  # "mechanics" (field names ending in -ics stay as-is)
```

### 4. Rank Embeddings by Cosine Similarity

```python
from py_utils_nlp import cosine_similarity, mmr_select, top_k_similar

cosine_similarity([1.0, 0.0], [0.7, 0.7])  # 0.7071...
matches = top_k_similar(query_vec, candidate_vecs, k=3)  # vectors must share one dimension
picks = mmr_select([m.score for m in matches], [candidate_vecs[m.index] for m in matches], k=2)
best = matches[0]  # SimilarityMatch(index=..., score=...)
```

Mismatched or empty vectors raise `ValueError`.

## Nx Targets & Quality Gates

```bash
uv sync --all-packages
pnpm nx run-many -t lint typecheck test -p py-utils-nlp
```

- `pnpm nx lint py-utils-nlp` — `ruff check` and `ruff format --check`
- `pnpm nx typecheck py-utils-nlp` — strict `pyright` verification
- `pnpm nx test py-utils-nlp` — `pytest --cov` (`>=90%` coverage gate)

---

<!-- COVERAGE_TABLE_START -->
## Test & Coverage Summary

> Auto-synced by `node tools/ci/sync-readmes-and-coverage.mjs`. Updated whenever new functions or unit tests are written.

| Project | Runner | Lines | Statements | Functions | Branches | Threshold | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `py-utils-nlp` | Pytest (`pytest --cov`) | **98.9%** | **98.9%** | **98.9%** | **98.9%** | `>= 90%` | Passing |
<!-- COVERAGE_TABLE_END -->
