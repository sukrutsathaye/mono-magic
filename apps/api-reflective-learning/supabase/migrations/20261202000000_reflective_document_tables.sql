-- Reflective Learning document store.
--
-- Every table follows the JSONB document layout read and written by
-- py_data_access_supabase.PostgresJsonRepository (see document_table_ddl).
--
-- Access model: the FastAPI service is the only client of these tables. They live in
-- a private "reflective" schema that the Data API (PostgREST) does not expose, the
-- anon and authenticated roles get no privileges on it, and RLS is enabled with no
-- policies, so even an accidental grant would return no rows.

create schema if not exists reflective;
revoke all on schema reflective from public, anon, authenticated;

create table reflective.topics (
  seq bigint generated always as identity,
  id text primary key,
  data jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table reflective.paragraphs (like reflective.topics including all);
create table reflective.keywords (like reflective.topics including all);
create table reflective.mcq_questions (like reflective.topics including all);
create table reflective.subjective_questions (like reflective.topics including all);
create table reflective.quiz_sessions (like reflective.topics including all);
create table reflective.quiz_answers (like reflective.topics including all);
create table reflective.reading_progress (like reflective.topics including all);
create table reflective.ingestion_jobs (like reflective.topics including all);

alter table reflective.topics enable row level security;
alter table reflective.paragraphs enable row level security;
alter table reflective.keywords enable row level security;
alter table reflective.mcq_questions enable row level security;
alter table reflective.subjective_questions enable row level security;
alter table reflective.quiz_sessions enable row level security;
alter table reflective.quiz_answers enable row level security;
alter table reflective.reading_progress enable row level security;
alter table reflective.ingestion_jobs enable row level security;

-- Equality filters from the repository compare `data -> '<field>'` as jsonb, so
-- expression indexes on the same expression serve the hot lookups.
create unique index topics_slug_idx on reflective.topics ((data -> 'slug'));
create index paragraphs_topic_idx on reflective.paragraphs ((data -> 'topic_id'));
create index keywords_topic_idx on reflective.keywords ((data -> 'topic_id'));
create index mcq_questions_topic_idx on reflective.mcq_questions ((data -> 'topic_id'));
create index subjective_questions_topic_idx
  on reflective.subjective_questions ((data -> 'topic_id'));
create index quiz_sessions_user_idx on reflective.quiz_sessions ((data -> 'user_id'));
create index quiz_answers_session_idx on reflective.quiz_answers ((data -> 'session_id'));
create index reading_progress_user_idx on reflective.reading_progress ((data -> 'user_id'));
create index ingestion_jobs_topic_idx on reflective.ingestion_jobs ((data -> 'topic_id'));
