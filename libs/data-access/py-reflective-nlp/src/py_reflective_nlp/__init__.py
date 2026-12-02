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

from .grading import DeterministicHashEmbeddingBackend, FastEmbedSemanticGrader
from .llm_generator import (
    CHAPTER_PROMPT_TEMPLATE,
    HybridKeywordExtractor,
    TemplateLLMQuestionGenerator,
)
from .repository import SqliteReflectiveRepository
from .sources import (
    ContentSourceRegistry,
    DefaultDocumentParserAdapter,
    DocumentBookSource,
    MarkdownTextSource,
    WikipediaApiSource,
)

__all__ = [
    "CHAPTER_PROMPT_TEMPLATE",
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
    "FastEmbedSemanticGrader",
    "GradeBand",
    "HybridKeywordExtractor",
    "IngestionStatus",
    "KeywordDTO",
    "KeywordExtractor",
    "LLMQuestionGenerator",
    "MCQQuestionDTO",
    "MarkdownTextSource",
    "ParagraphDTO",
    "SemanticGrader",
    "SmartMCQItem",
    "SmartSubjectiveItem",
    "SourceKind",
    "SqliteReflectiveRepository",
    "StructuredLLMClient",
    "SubjectiveGradeResult",
    "SubjectiveQuestionDTO",
    "TemplateLLMQuestionGenerator",
    "TopicSummaryDTO",
    "WikipediaApiSource",
]
