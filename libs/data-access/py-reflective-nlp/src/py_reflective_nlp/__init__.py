"""Contract-first Python data-access and NLP/LLM orchestration providers for Reflective Learning."""

from __future__ import annotations

from py_data_access_interfaces.reflective import (
    BloomLevel,
    ChapterQuestionBundle,
    ContentSourceProvider,
    ContentSourceRequest,
    DistractorChoice,
    DocumentParserAdapter,
    EmbeddingBackend,
    GradeBand,
    IngestionStatus,
    KeywordDTO,
    KeywordExtractor,
    LLMQuestionGenerator,
    MCQQuestionDTO,
    ParagraphDTO,
    SemanticGrader,
    SmartMCQItem,
    SmartSubjectiveItem,
    SourceKind,
    StructuredLLMClient,
    SubjectiveGradeResult,
    SubjectiveQuestionDTO,
    TopicSummaryDTO,
)

from .embeddings import DEFAULT_EMBEDDING_MODEL, MODEL_GRADE_THRESHOLDS, FastEmbedBackend
from .grading import (
    HASH_GRADE_THRESHOLDS,
    DeterministicHashEmbeddingBackend,
    FastEmbedSemanticGrader,
    GradeThresholds,
)
from .keyword_questions import KeywordQuestionGenerator
from .llm_generator import (
    CHAPTER_PROMPT_TEMPLATE,
    HybridKeywordExtractor,
    TemplateLLMQuestionGenerator,
)
from .open_questions import (
    DEFAULT_GEMINI_MODEL,
    LangChainOpenQuestionWriter,
    OpenQuestionTarget,
    OpenQuestionWriter,
    choose_open_question_targets,
    gemini_chat_model,
    openai_compatible_chat_model,
)
from .phrases import SPACY_MODEL, PhraseCandidate, PhraseSource, SpacyPhraseFinder
from .repository import SqliteReflectiveRepository
from .semantic_keywords import KeywordRankingWeights, SemanticKeywordExtractor
from .sources import (
    ContentSourceRegistry,
    DefaultDocumentParserAdapter,
    DocumentBookSource,
    MarkdownTextSource,
    WikipediaApiSource,
)

__all__ = [
    "CHAPTER_PROMPT_TEMPLATE",
    "DEFAULT_EMBEDDING_MODEL",
    "DEFAULT_GEMINI_MODEL",
    "HASH_GRADE_THRESHOLDS",
    "MODEL_GRADE_THRESHOLDS",
    "SPACY_MODEL",
    "BloomLevel",
    "ChapterQuestionBundle",
    "ContentSourceProvider",
    "ContentSourceRegistry",
    "ContentSourceRequest",
    "DefaultDocumentParserAdapter",
    "DeterministicHashEmbeddingBackend",
    "DistractorChoice",
    "DocumentBookSource",
    "DocumentParserAdapter",
    "EmbeddingBackend",
    "FastEmbedBackend",
    "FastEmbedSemanticGrader",
    "GradeBand",
    "GradeThresholds",
    "HybridKeywordExtractor",
    "IngestionStatus",
    "KeywordDTO",
    "KeywordExtractor",
    "KeywordQuestionGenerator",
    "KeywordRankingWeights",
    "LLMQuestionGenerator",
    "LangChainOpenQuestionWriter",
    "MCQQuestionDTO",
    "MarkdownTextSource",
    "OpenQuestionTarget",
    "OpenQuestionWriter",
    "ParagraphDTO",
    "PhraseCandidate",
    "PhraseSource",
    "SemanticGrader",
    "SemanticKeywordExtractor",
    "SmartMCQItem",
    "SmartSubjectiveItem",
    "SourceKind",
    "SpacyPhraseFinder",
    "SqliteReflectiveRepository",
    "StructuredLLMClient",
    "SubjectiveGradeResult",
    "SubjectiveQuestionDTO",
    "TemplateLLMQuestionGenerator",
    "TopicSummaryDTO",
    "WikipediaApiSource",
    "choose_open_question_targets",
    "gemini_chat_model",
    "openai_compatible_chat_model",
]
