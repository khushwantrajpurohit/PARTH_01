-- Run this once in the Supabase SQL editor before running scripts/load_dataset.py.
-- Enables pgvector as a bonus (useful if you ever want to search resource text
-- directly in Postgres instead of/alongside Pinecone) and creates the two
-- tables the dataset loader needs.

create extension if not exists vector;

-- Core application user record. This is separate from Supabase Auth so the
-- API can store its own password hash and study preferences.
create table if not exists users (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    email text not null unique,
    password_hash text not null,
    onboarding_complete boolean not null default false,
    streak_count integer not null default 0,
    exam text,
    target_rank integer,
    exam_date date,
    hours_per_day integer,
    created_at timestamptz not null default now()
);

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

create table if not exists diagnostic_results (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references users(id),
    score integer not null,
    total integer not null,
    percentage float not null,
    subject_breakdown jsonb not null default '[]'::jsonb,
    created_at timestamptz not null default now()
);

create table if not exists roadmap_days (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references users(id),
    date date not null,
    day_number integer not null,
    topics jsonb not null default '[]'::jsonb,
    status text not null default 'pending',
    unique (user_id, date)
);

create table if not exists quizzes (
    id uuid primary key,
    student_id uuid not null references users(id),
    title text not null,
    topic_id text not null,
    questions jsonb not null,
    time_limit_minutes integer not null,
    created_at timestamptz not null default now()
);

create table if not exists quiz_attempts (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references users(id),
    quiz_id uuid not null references quizzes(id),
    score integer not null,
    total integer not null,
    percentage float not null,
    answers jsonb not null default '[]'::jsonb,
    topic_breakdown jsonb not null default '[]'::jsonb,
    submitted_at timestamptz not null default now()
);

create table if not exists revision_items (
    id uuid primary key,
    user_id uuid not null references users(id),
    topic text not null,
    subject text not null,
    question text not null default '',
    due_date date not null,
    interval integer not null default 0,
    repetitions integer not null default 0,
    ease_factor float not null default 2.5
);

create table if not exists mentor_chats (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references users(id),
    message text not null,
    response text not null,
    created_at timestamptz not null default now()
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
create index if not exists idx_diagnostic_results_user on diagnostic_results(user_id);
create index if not exists idx_roadmap_days_user on roadmap_days(user_id);
create index if not exists idx_quiz_attempts_user on quiz_attempts(user_id);
create index if not exists idx_revision_items_user_due on revision_items(user_id, due_date);
