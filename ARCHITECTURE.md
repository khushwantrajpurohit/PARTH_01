# Parth — Architecture & Implementation Guide

> **Version:** 2.0.0  
> **Stack:** Next.js 14 App Router + FastAPI + Supabase (PostgreSQL)  
> **Frontend:** React 18, TypeScript, TailwindCSS, Framer Motion  
> **Backend:** Python 3.9, FastAPI, Pydantic v1  
> **AI:** LangGraph (LLM orchestrator), scikit-learn (ML orchestrator), Pinecone (vector store)

---

## Table of Contents

1. [Project Structure](#1-project-structure)
2. [Design System](#2-design-system)
3. [Frontend Architecture](#3-frontend-architecture)
   - 3.1 [Layout System](#31-layout-system)
   - 3.2 [Routing & Pages](#32-routing--pages)
   - 3.3 [API Client & Mock Layer](#33-api-client--mock-layer)
   - 3.4 [Premium Components](#34-premium-components)
   - 3.5 [Shared Components](#35-shared-components)
4. [Backend Architecture](#4-backend-architecture)
   - 4.1 [Routers (API Endpoints)](#41-routers-api-endpoints)
   - 4.2 [Services (Business Logic)](#42-services-business-logic)
   - 4.3 [ML Engine](#43-ml-engine)
   - 4.4 [LLM Orchestrator (LangGraph)](#44-llm-orchestrator-langgraph)
   - 4.5 [RAG Pipeline](#45-rag-pipeline)
   - 4.6 [Vector Store](#46-vector-store)
   - 4.7 [Database Schema (Supabase)](#47-database-schema-supabase)
5. [Complete API Reference](#5-complete-api-reference)
6. [Pages & Their Backend Dependencies](#6-pages--their-backend-dependencies)
7. [SQL & Data Seeding](#7-sql--data-seeding)
8. [Build & Deployment](#8-build--deployment)

---

## 1. Project Structure

```
project101/
├── frontend/                          # Next.js 14 App Router
│   ├── src/
│   │   ├── app/                       # Pages (App Router)
│   │   │   ├── layout.tsx             # Root layout (AuthProvider, Google OAuth)
│   │   │   ├── globals.css            # Tailwind + premium utility classes
│   │   │   ├── page.tsx               # Landing page (public)
│   │   │   ├── login/                 # Login page
│   │   │   ├── signup/                # Signup page
│   │   │   ├── onboarding/            # 7-step premium onboarding wizard
│   │   │   ├── diagnostic-test/       # Premium diagnostic test flow
│   │   │   ├── dashboard/             # Command center dashboard
│   │   │   ├── roadmap/               # 24-week premium timeline
│   │   │   ├── study/                 # Subject browser
│   │   │   │   └── [topicId]/         # Topic detail + quiz generation
│   │   │   ├── quiz/                  # Quiz listing
│   │   │   │   ├── [quizId]/          # Quiz in-progress
│   │   │   │   └── [quizId]/result/   # Quiz result
│   │   │   ├── pyq/                   # PYQ (previous year questions) browser
│   │   │   │   └── [topicId]/         # PYQ self-assessment
│   │   │   ├── progress/              # Executive analytics dashboard
│   │   │   ├── revision/              # Spaced repetition review
│   │   │   ├── ai-lab/                # AI chat (full-height layout)
│   │   │   ├── gate-test/             # Full GATE mock test (standalone)
│   │   │   ├── exam-summary/          # Readiness score summary
│   │   │   └── settings/              # Account & preferences
│   │   ├── components/
│   │   │   ├── premium/               # Reusable premium widgets
│   │   │   │   ├── AnimatedCounter.tsx
│   │   │   │   ├── MasteryRing.tsx
│   │   │   │   ├── Sparkline.tsx
│   │   │   │   ├── Heatmap.tsx
│   │   │   │   ├── AICopilot.tsx
│   │   │   │   └── Checkbox.tsx
│   │   │   └── shared/                # Shared utilities
│   │   │       ├── NavShell.tsx       # Sidebar + header shell
│   │   │       ├── AppLayout.tsx      # Global spacing wrapper
│   │   │       ├── QuestionRenderer.tsx
│   │   │       ├── ErrorToast.tsx
│   │   │       ├── LoadingSkeleton.tsx
│   │   │       └── index.ts
│   │   ├── context/AuthContext.tsx     # Auth state management
│   │   ├── lib/api.ts                 # API client + mock responses
│   │   └── types/api.ts               # All TypeScript interfaces
│   ├── tailwind.config.js             # Design tokens
│   └── package.json
│
├── backend/                           # FastAPI backend
│   ├── app/
│   │   ├── main.py                    # App initialization + router registration
│   │   ├── config.py                  # Settings (env vars)
│   │   ├── database.py                # Supabase client
│   │   ├── cache.py                   # In-memory cache
│   │   ├── graph_db.py                # Neo4j graph client
│   │   ├── vector_store.py            # Pinecone client
│   │   ├── middleware.py              # CORS setup
│   │   ├── gate_cse_syllabus.py       # GATE syllabus data
│   │   ├── diagnostic_bank.py         # 22 diagnostic MCQs
│   │   ├── supplementary_questions.py # Additional question bank
│   │   ├── routers/                   # API route handlers
│   │   ├── services/                  # Business logic
│   │   ├── schemas/                   # Pydantic models
│   │   ├── ml/                        # ML models (BKT, IRT, SM-2, Rank)
│   │   ├── llm/                       # LangGraph LLM graph
│   │   ├── rag/                       # RAG pipeline
│   │   └── orchestrators/             # Dual-orchestrator coordination
│   └── scripts/                       # SQL & utility scripts
└── ARCHITECTURE.md                    # This document
```

---

## 2. Design System

### Color Palette

| Token | Value | Usage |
|---|---|---|
| `bg-surface` | `#FAFAFB` | Page background |
| `bg-card` | `#FFFFFF` | Card background |
| `card-border` | `rgba(0,0,0,0.06)` | Borders |
| `primary-500` | `#4F46E5` | Primary actions |
| `accent-500` | `#22C55E` | Success / correct |
| `neutral-900` | `#111827` | Primary text |
| `neutral-400` | `#9CA3AF` | Secondary text |

### Typography

| Token | Size | Weight | Tracking |
|---|---|---|---|
| `text-display` | 64px | 600 | -0.03em |
| `text-h1` | 36px | 600 | -0.02em |
| `text-h2` | 28px | 600 | -0.015em |
| `text-h3` | 22px | 600 | -0.01em |
| `text-base` | 16px | 400 | 0em |
| Font family: `Inter Variable`, system-ui fallback

### Spacing Scale (Vertical Rhythm)

All page layouts follow this scale:
```
 8px  → gap-2
16px  → gap-4 / mb-4
24px  → space-y-6 / mb-6 / gap-6
32px  → space-y-8
48px  → space-y-12
64px  → space-y-16
```

### Layout Specs

| Element | Measurement |
|---|---|
| Max content width | `1600px` |
| Horizontal gutter | `px-6` (24px) |
| Nav → first content | `pt-6` (24px) via `AppLayout` |
| Section → section | `space-y-6` (24px) |
| Card padding | `p-5` (20px) |
| Card border radius | `rounded-2xl` (12px) |
| NavShell header height | `h-14` (56px) |

---

## 3. Frontend Architecture

### 3.1 Layout System

Two layout components work together:

**`NavShell`** (`src/components/shared/NavShell.tsx`)
- Fixed sidebar (72rem) with nav items
- Sticky header bar (h-14) with streak badge
- Mobile overlay sidebar with backdrop blur
- Active route indicator with `layoutId` animation
- User profile section + sign-out at sidebar bottom

**`AppLayout`** (`src/components/shared/AppLayout.tsx`)
```
max-w-[1600px] mx-auto px-6 pt-6 pb-12
```
- Optional `sidebar` prop for right-hand panels
- Every NavShell-wrapped page uses this instead of custom spacing

### 3.2 Routing & Pages

| Route | Page | Auth | Shell | Layout |
|---|---|---|---|---|
| `/` | Landing page | No | None | Full-width |
| `/login` | Login | No | None | Centered |
| `/signup` | Signup | No | None | Centered |
| `/onboarding` | 7-step wizard | Yes | None | Fullscreen |
| `/diagnostic-test` | Diagnostic MCQs | Yes | None | Fullscreen |
| `/dashboard` | Command center | Yes | NavShell | AppLayout |
| `/roadmap` | 24-week timeline | Yes | NavShell | AppLayout |
| `/study` | Subject browser | Yes | NavShell | AppLayout |
| `/study/[topicId]` | Topic detail | Yes | NavShell | AppLayout |
| `/quiz` | Quiz listing | Yes | NavShell | AppLayout |
| `/quiz/[quizId]` | Quiz in-progress | Yes | None | Standalone |
| `/quiz/[quizId]/result` | Quiz result | Yes | None | Standalone |
| `/pyq` | PYQ browser | Yes | NavShell | AppLayout |
| `/pyq/[topicId]` | PYQ practice | Yes | NavShell | AppLayout |
| `/progress` | Analytics | Yes | NavShell | AppLayout |
| `/revision` | Spaced repetition | Yes | NavShell | AppLayout |
| `/ai-lab` | AI chat | Yes | NavShell | AppLayout (fill) |
| `/gate-test` | Mock test | Yes | None | Standalone |
| `/exam-summary` | Readiness report | Yes | None | Standalone |
| `/settings` | Preferences | Yes | NavShell | AppLayout |

### 3.3 API Client & Mock Layer

**`src/lib/api.ts`** — thin wrapper around `fetch`:
- Auto-attaches `Authorization: Bearer <token>` from `localStorage`
- Falls back to `MOCK_RESPONSES` when backend is unreachable
- Mock layer preserves auth/signup/onboarding state across page reloads
- Covers: login, signup, auth/me, onboarding, dashboard, diagnostic/questions

```typescript
// Usage
api.get<T>('/endpoint')
api.post<T>('/endpoint', { body })
api.put<T>('/endpoint', { body })
```

### 3.4 Premium Components

#### `AnimatedCounter.tsx`
- Spring-animated number counter from 0 → target
- Supports suffix (`%`, `h`, `/35h`)
- Uses `useInView` to trigger only when visible

#### `MasteryRing.tsx` / `MiniRing.tsx`
- SVG circular progress ring with `strokeDasharray` animation
- `MasteryRing` (80px) includes center label
- `MiniRing` (36px) for inline subject display
- Gradient color based on percentage range

#### `Sparkline.tsx`
- Tiny SVG line chart (no dependencies)
- Configurable `height`/`width`
- Smooth bezier curve with fade-in

#### `Heatmap.tsx`
- GitHub-style activity heatmap grid
- 12 weeks × 7 days
- Color intensity based on study hours
- Month labels on left, day labels on top

#### `AICopilot.tsx`
- Floating bottom-right circular avatar
- Unread dot notification
- Slides up a chat panel on click
- Backend integration with `/api/chat` endpoint

#### `Checkbox.tsx`
- Animated custom checkbox with Framer Motion
- Scale + checkmark path animation
- Used in task lists and revision items

### 3.5 Shared Components

| Component | Purpose |
|---|---|
| `QuestionRenderer` | Renders MCQ with option cards, keyboard shortcuts, correct/incorrect state |
| `ErrorToast` | Dismissible error banner with slide-down animation |
| `CardSkeleton` | Loading placeholder with pulse animation |
| `PageSkeleton` | Full-page loading skeleton |
| `LoadingScreen` | Centered spinner + message overlay |

---

## 4. Backend Architecture

### 4.1 Routers (API Endpoints)

All routers are registered in `main.py` under `/api` prefix.

#### Auth (`/api/auth`)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/signup` | Create account (name, email, password) |
| POST | `/api/auth/login` | Login, returns JWT + user |
| GET | `/api/auth/me` | Get current user profile |
| GET | `/api/auth/google` | Google OAuth login URL |
| POST | `/api/auth/google/callback` | Google OAuth callback |

#### Onboarding (`/api/onboarding`)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/onboarding` | Submit exam, target_rank, exam_date, hours_per_day |

#### Diagnostic (`/api/diagnostic`)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/diagnostic/questions` | Get 22 graded MCQs |
| POST | `/api/diagnostic/submit` | Submit answers, returns score + subject breakdown |

#### Dashboard (`/api/dashboard`)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/dashboard` | Dashboard summary stats |

#### Roadmap (`/api/roadmap`)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/roadmap` | Full 24-week roadmap |
| GET | `/api/roadmap/today` | Today's plan (topics, times) |

#### Quiz (`/api/quiz`)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/quiz/{id}` | Get quiz by ID (with questions) |
| POST | `/api/quiz/{id}/submit` | Submit answers, returns score + breakdown |
| POST | `/api/quiz/generate` | Generate AI quiz for a topic |

#### Progress (`/api/progress`)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/progress/summary` | Aggregate stats (hours, streak, weak topics) |
| GET | `/api/progress/exam-summary` | Readiness score, strong/weak areas, recommendations |

#### Revision (`/api/revision`)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/revision` | Due items from SM-2 spaced repetition |
| POST | `/api/revision/{id}/review` | Submit review (correct/incorrect) |

#### PYQ (`/api/pyq`)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/pyq/{topic}` | Get PYQ questions for topic |
| POST | `/api/pyq/{id}/attempt` | Self-assess answer (correct/incorrect) |

#### Study (`/api/study`)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/study/{topic}` | Topic detail + related questions |

#### AI Lab (`/api/ai-lab`)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/chat` | Chat with AI tutor (uses LangGraph) |

#### GATE Test (`/api/gate-test`)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/gate-test/generate` | Generate mock test (configurable difficulty mix) |
| POST | `/api/gate-test/submit` | Submit test answers, returns full review |

#### Mentor (`/api/mentor`)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/mentor/chat` | Mentor AI chat |
| POST | `/api/mentor/feedback` | Submit feedback on suggestions |

#### RAG (`/api/rag`)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/rag/query` | RAG-based question answering |
| GET | `/api/rag/status` | RAG pipeline health |

#### Settings (`/api/settings`)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/settings` | Get user settings |
| PUT | `/api/settings` | Update user settings |

### 4.2 Services (Business Logic)

| Service | File | Responsibility |
|---|---|---|
| `auth.py` | `/services/auth.py` | JWT creation/verification, password hashing |
| `google_auth.py` | `/services/google_auth.py` | Google OAuth token exchange |
| `onboarding.py` | `/services/onboarding.py` | Save preferences, generate initial roadmap |
| `diagnostic.py` | `/services/diagnostic.py` | Serve 22 MCQs, grade submissions |
| `roadmap.py` | `/services/roadmap.py` | 24-week plan generation, today's tasks |
| `quiz.py` | `/services/quiz.py` | Quiz CRUD, auto-grading, topic breakdown |
| `progress.py` | `/services/progress.py` | Aggregate stats, readiness prediction |
| `revision.py` | `/services/revision.py` | SM-2 spaced repetition scheduler |
| `pyq.py` | `/services/pyq.py` | PYQ serving, self-assessment storage |
| `study.py` | `/services/study.py` | Topic detail, related questions |
| `ai_lab.py` | `/services/ai_lab.py` | Chat orchestration with LLM graph |
| `gate_test.py` | `/services/gate_test.py` | Test generation, grading, review |
| `mentor.py` | `/services/mentor.py` | Mentor chat logic |

### 4.3 ML Engine

| Model | File | Algorithm | Purpose |
|---|---|---|---|
| BKT | `ml/bkt.py` | Bayesian Knowledge Tracing | Per-topic mastery probability |
| IRT | `ml/irt.py` | Item Response Theory (2PL) | Question difficulty & discrimination |
| SM-2 | `ml/sm2.py` | SuperMemo SM-2 | Spaced repetition intervals |
| Bandit | `ml/bandit.py` | Thompson Sampling | Adaptive question selection |
| Rank | `ml/rank_predictor.py` | Gradient Boosting | GATE rank prediction |
| Dropout | `ml/dropout.py` | Survival Analysis | Dropout risk prediction |
| Feature Store | `ml/feature_store.py` | Feature engineering | Computes 50+ student features |
| Registry | `ml/model_registry.py` | Model lifecycle | Save/load/version models |

### 4.4 LLM Orchestrator (LangGraph)

**File:** `app/llm/graph.py`

State graph with nodes:
```
router → conditional split
  ├→ retrievers (TF-IDF + vector search)
  ├→ prompts (context assembly)
  └→ response generation
```

| Node | File |
|---|---|
| Router | `llm/router.py` |
| Prompts | `llm/prompts.py` |
| Retriever (TF-IDF) | `llm/tfidf_retriever.py` |
| Retriever (Vector) | `llm/retrievers.py` |
| Nodes | `llm/nodes.py` |

### 4.5 RAG Pipeline

**Files:** `app/rag/pipeline.py`, `app/rag/retrievers.py`, `app/rag/schemas.py`

- Hybrid retrieval: dense (Pinecone) + sparse (TF-IDF)
- Re-ranking with cross-encoder
- Context window assembly with prompts

### 4.6 Vector Store

- **Provider:** Pinecone
- **Index:** `eduos-rag` (384 dim, cosine)
- **Embedding model:** `all-MiniLM-L6-v2` (384d)
- Embedded and indexed 2,400+ PYQ questions

### 4.7 Database Schema (Supabase)

**Key tables:**

| Table | Purpose | Key Columns |
|---|---|---|
| `users` | User accounts | id, name, email, password_hash, onboarding_complete |
| `user_preferences` | Onboarding settings | exam, target_rank, exam_date, hours_per_day |
| `diagnostic_questions` | 22 graded MCQs | id, question, options[], correct_answer, subject, topic |
| `diagnostic_attempts` | User diagnostic results | user_id, score, breakdown, attempted_at |
| `pyq_questions` | 2,400 PYQs | id, subject, topic, difficulty, question_text |
| `pyq_attempts` | Self-assessed PYQ attempts | user_id, question_id, correct |
| `quiz_attempts` | Quiz submissions | user_id, quiz_id, score, answers[] |
| `revision_items` | SM-2 spaced repetition | user_id, topic, due_date, interval, ease_factor |
| `study_sessions` | Study time tracking | user_id, topic, duration_minutes, date |
| `roadmap_days` | 24-week plan | user_id, day_number, date, topics[] |
| `student_mastery` | BKT mastery probabilities | user_id, topic, mastery_prob, last_updated |

---

## 5. Complete API Reference

### Auth

```http
POST /api/auth/signup
Content-Type: application/json

{
  "name": "string",
  "email": "string",
  "password": "string"
}

Response 200:
{
  "access_token": "string",
  "user": { "id": "string", "name": "string", "email": "string", ... }
}
```

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "string",
  "password": "string"
}

Response 200: { "access_token": "string", "user": User }
```

```http
GET /api/auth/me
Authorization: Bearer <token>

Response 200: { "id": "string", "name": "string", ... }
```

### Onboarding

```http
POST /api/onboarding
Authorization: Bearer <token>
Content-Type: application/json

{
  "exam": "GATE CSE",
  "target_rank": 500,
  "exam_date": "2027-02-15",
  "hours_per_day": 6
}

Response 200: { "success": true, "message": "Onboarding complete" }
```

### Diagnostic

```http
GET /api/diagnostic/questions
Authorization: Bearer <token>

Response 200: {
  "questions": [
    { "id": "d1", "question": "...", "options": ["A","B","C","D"], "subject": "DS", "topic": "Trees" },
    // ... 22 questions
  ]
}
```

```http
POST /api/diagnostic/submit
Authorization: Bearer <token>
Content-Type: application/json

{
  "answers": [{ "question_id": "d1", "answer": 0 }]
}

Response 200: {
  "score": 16,
  "total": 22,
  "percentage": 72.7,
  "subject_breakdown": [{ "subject": "DS", "score": 4, "total": 5 }]
}
```

### Dashboard

```http
GET /api/dashboard
Authorization: Bearer <token>

Response 200: { "message": "...", "stats": { "total_study_hours": 0, ... } }
```

### Roadmap

```http
GET /api/roadmap
Authorization: Bearer <token>

Response 200: { "roadmap": [RoadmapDay] }
```

```http
GET /api/roadmap/today
Authorization: Bearer <token>

Response 200: {
  "plan": {
    "date": "2026-07-26",
    "topics": [TodayTopic],
    "total_study_time": 180,
    "completed": false
  }
}
```

### Quiz

```http
GET /api/quiz/{id}
Authorization: Bearer <token>

Response 200: { "id": "string", "title": "string", "questions": [QuizQuestion], "time_limit_minutes": 20 }
```

```http
POST /api/quiz/{id}/submit
Authorization: Bearer <token>
Content-Type: application/json

{
  "answers": [{ "question_id": "string", "answer": 0 }]
}

Response 200: {
  "quiz_id": "string",
  "score": 8,
  "total": 10,
  "percentage": 80,
  "questions": [QuizQuestion],
  "answers": [{ "question_id": "...", "user_answer": 0, "correct_answer": 2, "is_correct": false }],
  "topic_breakdown": [{ "topic": "Trees", "score": 3, "total": 4 }]
}
```

```http
POST /api/quiz/generate
Authorization: Bearer <token>
Content-Type: application/json

{
  "topic": "Binary Search Trees",
  "subject": "Data Structures",
  "num_questions": 5,
  "difficulty": "medium"
}

Response 200: { "id": "string" }
```

### Progress

```http
GET /api/progress/summary
Authorization: Bearer <token>

Response 200: {
  "total_study_hours": 120,
  "total_quizzes_taken": 45,
  "average_quiz_score": 72,
  "current_streak": 5,
  "longest_streak": 12,
  "weak_topics": [{ "topic": "DP", "score": 0.45 }],
  "score_trend": [{ "date": "...", "score": 70 }],
  "subject_breakdown": [{ "subject": "DS", "percentage": 85, "hours": 30 }],
  "streak_history": [{ "date": "...", "completed": true }]
}
```

```http
GET /api/progress/exam-summary
Authorization: Bearer <token>

Response 200: {
  "exam": "GATE CSE",
  "exam_date": "2027-02-15",
  "days_remaining": 204,
  "total_study_hours": 120,
  "topics_covered": 45,
  "total_topics": 79,
  "coverage_percentage": 57,
  "average_quiz_score": 72,
  "readiness_score": 65,
  "weak_areas": ["Dynamic Programming", "Compiler Design"],
  "strong_areas": ["Data Structures", "Digital Logic"],
  "recommendations": ["Focus on DP", "Increase daily hours to 6"]
}
```

### Revision

```http
GET /api/revision
Authorization: Bearer <token>

Response 200: {
  "items": [{ "id": "...", "topic": "BST", "question": "...", "due_date": "...", "interval": 3, ... }]
}
```

```http
POST /api/revision/{id}/review
Authorization: Bearer <token>
Content-Type: application/json

{ "correct": true }

Response 200: { "success": true, "next_review": "2026-08-02" }
```

### PYQ

```http
GET /api/pyq/{topic}
Authorization: Bearer <token>

Response 200: {
  "questions": [{ "id": "...", "subject": "DS", "topic": "Trees", "difficulty": "medium", "question_text": "..." }]
}
```

```http
POST /api/pyq/{id}/attempt
Authorization: Bearer <token>
Content-Type: application/json

{ "self_marked_correct": true }

Response 200: { "success": true, "updated_mastery": 0.75 }
```

### Study

```http
GET /api/study/{topic}
Authorization: Bearer <token>

Response 200: {
  "subject": "Data Structures",
  "topic": "Binary Search Trees",
  "weightage": 8,
  "mastery": 0.65,
  "explanation": "...",
  "related_questions": [{ "id": "...", "question_text": "...", "difficulty": "medium" }]
}
```

### AI Lab (Chat)

```http
POST /api/chat
Authorization: Bearer <token>
Content-Type: application/json

{
  "message": "Explain B-tree insertion",
  "stream": false
}

Response 200: { "response": "...", "message": "..." }
```

### GATE Test

```http
POST /api/gate-test/generate
Authorization: Bearer <token>
Content-Type: application/json

{
  "num_questions": 25,
  "easy_percent": 30,
  "medium_percent": 40,
  "hard_percent": 30,
  "subjects": ["Data Structures", "Algorithms"]
}

Response 200: {
  "test_id": "string",
  "questions": [GateTestQuestion],
  "total_questions": 25,
  "difficulty_breakdown": { "easy": 8, "medium": 10, "hard": 7 }
}
```

```http
POST /api/gate-test/submit
Authorization: Bearer <token>
Content-Type: application/json

{
  "test_id": "string",
  "answers": [{ "question_id": "string", "selected_option": 0 }]
}

Response 200: {
  "test_id": "string",
  "score": 18,
  "total": 25,
  "percentage": 72,
  "correct_count": 18,
  "incorrect_count": 5,
  "unanswered_count": 2,
  "subject_breakdown": { "DS": { "correct": 8, "total": 10, "percentage": 80 } },
  "difficulty_breakdown": { "easy": { "correct": 7, "total": 8, "percentage": 87.5 } },
  "questions": [GateTestResultQuestion]
}
```

### Settings

```http
GET /api/settings
Authorization: Bearer <token>
Response 200: { "exam": "GATE CSE", "target_rank": 500, ... }
```

```http
PUT /api/settings
Authorization: Bearer <token>
Content-Type: application/json

{ "hours_per_day": 7 }
Response 200: { "success": true }
```

### RAG

```http
POST /api/rag/query
Authorization: Bearer <token>
Content-Type: application/json

{
  "question": "What is a B-tree?",
  "top_k": 5
}

Response 200: { "answer": "...", "sources": [...] }
```

```http
GET /api/rag/status
Authorization: Bearer <token>
Response 200: { "status": "healthy", "index_size": 2400, "last_indexed": "..." }
```

### Health

```http
GET /health
Response 200: { "status": "healthy", "version": "2.0.0", "service": "Parth" }
```

---

## 6. Pages & Their Backend Dependencies

| Page | API Calls | Data Displayed |
|---|---|---|
| `/dashboard` | `GET /roadmap/today`, `GET /progress/summary` | Greeting, stats, today's tasks, heatmap, upcoming, focus areas, weekly trend |
| `/roadmap` | `GET /roadmap` (static data in frontend) | 24-week phases, week scrubber, phase progress, AI recommendation |
| `/progress` | `GET /progress/summary` (static mock data) | Mastery ring, subject bars, trend chart, AI insights, subject cards |
| `/study` | None (static subject list) | Subject cards with search |
| `/study/[topicId]` | `GET /study/{topic}`, `POST /quiz/generate` | Topic detail, explanation, related questions, generate quiz button |
| `/quiz` | None (static quiz list) | Quiz cards, quick practice CTA |
| `/quiz/[quizId]` | `GET /quiz/{id}`, `POST /quiz/{id}/submit` | Question navigation, timer, answer selection, submit |
| `/quiz/[quizId]/result` | None (reads sessionStorage) | Score, correct/incorrect breakdown, question review, topic breakdown |
| `/pyq` | None (static list) | PYQ cards with subject/year filter |
| `/pyq/[topicId]` | `GET /pyq/{topic}`, `POST /pyq/{id}/attempt` | Question display, self-assessment buttons, prev/next |
| `/revision` | None (static revision items) | Due items, stat cards |
| `/ai-lab` | `POST /chat` | Chat messages, input, suggestion chips |
| `/gate-test` | `POST /gate-test/generate`, `POST /gate-test/submit` | Config sliders, question display, result with full review |
| `/exam-summary` | `GET /progress/exam-summary` | Readiness score, stat cards, strong/weak areas, recommendations |
| `/settings` | None (static) | Settings sections with chevron navigation |
| `/onboarding` | `POST /onboarding` | 7-step wizard (exam, target, date, hours → finish) |
| `/diagnostic-test` | `GET /diagnostic/questions`, `POST /diagnostic/submit` | Question cards, progress, AI coach, result report |

---

## 7. SQL & Data Seeding

### Diagnostic Questions

**File:** `backend/scripts/insert_diagnostic_questions.sql`

Creates `diagnostic_questions` table and inserts 22 hand-written MCQs covering:
- Data Structures (5)
- Algorithms (4)
- Operating Systems (3)
- DBMS (3)
- Computer Networks (3)
- Theory of Computation (2)
- Compiler Design (2)

Each question has: `id`, `question`, `options[4]`, `correct_answer` (0-indexed), `subject`, `topic`.

### PYQ Questions

**File:** `backend/scripts/insert_pyq_questions.sql` (generated by `csv_to_sql.py`)

2,400 rows from `questions-classified.csv` covering 12 subjects, each with `subject`, `topic`, `difficulty`, `question_text`.

### Supabase Schema

**File:** `backend/scripts/supabase_schema.sql`

Defines all tables with constraints and indexes.

---

## 8. Build & Deployment

### Frontend

```bash
cd frontend
npm install
npm run dev        # Development (port 3000)
npm run build      # Production build
npm start          # Production server
```

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload  # Development (port 8000)
```

### Required Environment Variables

**Frontend (`.env.local`):**
```
NEXT_PUBLIC_API_URL=http://localhost:8000/api
NEXT_PUBLIC_GOOGLE_CLIENT_ID=
```

**Backend (`.env`):**
```
SUPABASE_URL=
SUPABASE_SERVICE_KEY=
JWT_SECRET=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
PINECONE_API_KEY=
OPENAI_API_KEY=
NEO4J_URI=
NEO4J_USER=
NEO4J_PASSWORD=
```

### Build Output

```
npx next build
✓ Compiled successfully
✓ Linting and checking validity of types
✓ Generating static pages (19/19)

First Load JS shared by all: 87.3 kB
```

---

*Generated for Parth v2.0.0 — Dual-Orchestrator Architecture*
