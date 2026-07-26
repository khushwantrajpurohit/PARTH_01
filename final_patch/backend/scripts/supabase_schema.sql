-- Run this once in the Supabase SQL editor before running scripts/load_dataset.py.
-- Enables pgvector as a bonus (useful if you ever want to search resource text
-- directly in Postgres instead of/alongside Pinecone) and creates the two
-- tables the dataset loader needs.

create extension if not exists vector;

create table if not exists syllabus_topics (
    id uuid primary key default gen_random_uuid(),
    subject text not null,
    topic text not null,
    weightage float not null default 5.0,
    unique (subject, topic)
);

create table if not exists pyq_questions (
    id uuid primary key default gen_random_uuid(),
    subject text not null,
    topic text not null,
    difficulty text not null default 'medium',
    question_text text not null,
    source text not null default 'dataset'  -- 'dataset' or 'supplementary'
);

create table if not exists pyq_attempts (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references users(id),
    pyq_id uuid not null references pyq_questions(id),
    self_marked_correct boolean not null,
    attempted_at timestamptz not null default now()
);

create table if not exists topic_mastery (
    user_id uuid primary key references users(id),
    mastery jsonb not null default '{}'::jsonb,
    transit jsonb not null default '{}'::jsonb,
    updated_at timestamptz not null default now()
);

-- Simple prerequisite "graph" as a self-referencing table -- this is the
-- pragmatic replacement for a dedicated graph database (see the master plan
-- for why). Populate manually or generate a few obvious edges per subject.
create table if not exists topic_prerequisites (
    topic_id uuid references syllabus_topics(id),
    prerequisite_topic_id uuid references syllabus_topics(id),
    primary key (topic_id, prerequisite_topic_id)
);

create index if not exists idx_pyq_questions_subject on pyq_questions(subject);
create index if not exists idx_pyq_questions_topic on pyq_questions(topic);
create index if not exists idx_pyq_attempts_user on pyq_attempts(user_id);
