-- Run this in your Supabase SQL editor to create the missing tables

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

create index if not exists idx_diagnostic_results_user on diagnostic_results(user_id);
create index if not exists idx_roadmap_days_user on roadmap_days(user_id);
create index if not exists idx_quiz_attempts_user on quiz_attempts(user_id);
create index if not exists idx_revision_items_user_due on revision_items(user_id, due_date);
