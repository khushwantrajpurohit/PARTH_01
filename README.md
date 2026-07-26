<div align="center">
  <h1>⚡ Parth</h1>
  <p><b>Your Personal Learning Operating System — AI-Powered Exam Preparation</b></p>
  <p>
    <img src="https://img.shields.io/badge/Python-3.9+-blue?style=flat-square" />
    <img src="https://img.shields.io/badge/FastAPI-0.115-green?style=flat-square" />
    <img src="https://img.shields.io/badge/Next.js-14-black?style=flat-square" />
    <img src="https://img.shields.io/badge/LangGraph-0.4-purple?style=flat-square" />
    <img src="https://img.shields.io/badge/tests-24%2F24%20passing-brightgreen?style=flat-square" />
  </p>
</div>

---

Parth is an AI-powered exam preparation platform built around a **dual-orchestrator architecture** — a predictive ML brain and a generative LLM brain — working together through a RAG pipeline to deliver hyper-personalized study plans, adaptive quizzes, rank prediction, spaced repetition, and an AI mentor.

> Built for GATE CSE. Extendable to JEE, NEET, UPSC, CAT, and beyond.

---

## ✨ What it does

| Feature | How it works |
|---|---|
| **Adaptive Quiz** | IRT selects optimal difficulty per question; BKT updates mastery after each attempt |
| **AI Mentor Chat** | LangGraph + Mistral/Grok with RAG-grounded context from Pinecone or TF-IDF |
| **Rank Prediction** | XGBoost with quantile confidence intervals — a range, not a fake exact number |
| **Spaced Repetition** | SM-2 algorithm schedules exactly when each topic needs review |
| **Smart Roadmap** | 30-day personalized plan generated from diagnostic results and mastery scores |
| **RAG Pipeline** | Unified retriever: Pinecone → TF-IDF → HelixDB fallback chain with live latency metrics |
| **Dropout Risk** | Logistic classifier detects disengagement early and flags it |

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Next.js 14 Frontend                      │
│  Dashboard · Quiz · Roadmap · Mentor · PYQ · GATE Test       │
└────────────────────────┬────────────────────────────────────┘
                         │ REST / JSON
┌────────────────────────▼────────────────────────────────────┐
│                    FastAPI Backend                           │
│  JWT Auth · Supabase · Redis · In-memory fallback           │
├──────────────────────┬──────────────────────────────────────┤
│   Brain 1 — ML       │   Brain 2 — LLM + RAG               │
│                      │                                      │
│  BKT  (mastery)      │  LangGraph graph                    │
│  IRT  (difficulty)   │  Mistral  ──┐  structured           │
│  XGBoost (rank)      │  Grok    ──┘  conversational        │
│  SM-2 (revision)     │                                      │
│  LinUCB (bandit)     │  RAG Pipeline                       │
│  Dropout classifier  │    Pinecone (dense)                 │
│                      │    TF-IDF  (sparse, always on)      │
│                      │    HelixDB (graph)                  │
└──────────────────────┴──────────────────────────────────────┘
```

**Data flywheel:**
```
ML Brain  ──►  mastery scores, weak topics, rank prediction
                        │
                        ▼
LLM + RAG ──►  explanations, roadmap narrative, mentor chat
                        │
                        ▼
ML Brain  ◄──  new quiz attempts, chat outcomes  (retrains)
```

---

## 📂 Project Structure

```
project101/
├── backend/
│   ├── app/
│   │   ├── main.py                 # FastAPI entry point + router wiring
│   │   ├── config.py               # Settings (pydantic-settings)
│   │   ├── database.py             # Supabase client + MemoryDB fallback
│   │   ├── cache.py                # Redis + in-memory cache
│   │   ├── dependencies.py         # JWT auth dependency
│   │   ├── middleware.py           # CORS
│   │   ├── vector_store.py         # Pinecone compat shim (deprecated → use rag/)
│   │   ├── graph_db.py             # HelixDB async client
│   │   │
│   │   ├── rag/                    # ← RAG module (new)
│   │   │   ├── __init__.py         # Singletons: unified_retriever, rag_pipeline
│   │   │   ├── retrievers.py       # UnifiedRetriever: Pinecone→TF-IDF→HelixDB
│   │   │   ├── pipeline.py         # RAGPipeline: retrieve→augment→generate
│   │   │   └── schemas.py          # Pydantic models for /api/rag/* endpoints
│   │   │
│   │   ├── ml/                     # Brain 1 — ML models
│   │   │   ├── bkt.py              # Bayesian Knowledge Tracing
│   │   │   ├── irt.py              # Item Response Theory (2PL)
│   │   │   ├── rank_predictor.py   # XGBoost rank + quantile confidence
│   │   │   ├── sm2.py              # SuperMemo SM-2 spaced repetition
│   │   │   ├── bandit.py           # LinUCB contextual bandit
│   │   │   ├── dropout.py          # Dropout risk classifier
│   │   │   ├── feature_store.py    # Feature aggregation
│   │   │   └── model_registry.py   # Model versioning / save / load
│   │   │
│   │   ├── llm/                    # Brain 2 — LLM orchestration
│   │   │   ├── graph.py            # LangGraph StateGraph definition
│   │   │   ├── nodes.py            # router → retrieve → inject_ml → generate → validate
│   │   │   ├── router.py           # Mistral (structured) / Grok (chat) with fallback
│   │   │   ├── retrievers.py       # PineconeRetriever, HelixDBRetriever
│   │   │   ├── tfidf_retriever.py  # Local TF-IDF retriever (no API key needed)
│   │   │   └── prompts.py          # Prompt templates
│   │   │
│   │   ├── orchestrators/
│   │   │   ├── ml_orchestrator.py  # Brain 1 coordinator (process-wide singleton)
│   │   │   ├── llm_orchestrator.py # Brain 2 coordinator
│   │   │   └── handoff.py          # Brain 1 → Brain 2 handoff protocol
│   │   │
│   │   ├── routers/                # FastAPI route handlers
│   │   │   ├── auth.py             # signup, login, me
│   │   │   ├── dashboard.py
│   │   │   ├── diagnostic.py
│   │   │   ├── quiz.py
│   │   │   ├── roadmap.py
│   │   │   ├── mentor.py
│   │   │   ├── revision.py
│   │   │   ├── progress.py
│   │   │   ├── study.py
│   │   │   ├── pyq.py
│   │   │   ├── gate_test.py
│   │   │   ├── ai_lab.py
│   │   │   ├── settings.py
│   │   │   └── rag.py              # ← /api/rag/* endpoints (new)
│   │   │
│   │   ├── services/               # Business logic
│   │   ├── schemas/                # Pydantic request/response models
│   │   └── data/                   # GATE CSE syllabus, diagnostic bank, PYQ seed
│   │
│   ├── notebooks/                  # Jupyter notebooks for each ML model
│   │   ├── 01_bkt_model.ipynb
│   │   ├── 02_irt_model.ipynb
│   │   ├── 03_rank_predictor.ipynb
│   │   ├── 04_sm2_spaced_repetition.ipynb
│   │   ├── 05_bandit_recommendation.ipynb
│   │   ├── 06_dropout_prediction.ipynb
│   │   ├── 07_feature_engineering.ipynb
│   │   └── 08_question_classifier.ipynb
│   │
│   ├── scripts/
│   │   ├── load_dataset.py         # Loads CSV → Pinecone + Supabase + TF-IDF
│   │   ├── supabase_schema.sql     # Full DB schema for Supabase
│   │   ├── insert_pyq_questions.sql
│   │   └── insert_diagnostic_questions.sql
│   │
│   ├── models/                     # Saved model artifacts (.pkl)
│   ├── tests/                      # Pytest suite (24 tests, all passing)
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/
│   └── src/
│       ├── app/                    # Next.js App Router pages
│       │   ├── login/
│       │   ├── signup/
│       │   ├── onboarding/
│       │   ├── diagnostic-test/
│       │   ├── dashboard/
│       │   ├── study/
│       │   ├── quiz/
│       │   ├── roadmap/
│       │   ├── revision/
│       │   ├── progress/
│       │   ├── pyq/
│       │   ├── gate-test/
│       │   ├── ai-lab/
│       │   └── settings/
│       │
│       ├── components/
│       │   ├── shared/
│       │   │   ├── NavShell.tsx    # Icon-rail sidebar (60px→220px on hover)
│       │   │   ├── AppLayout.tsx   # Full-width content wrapper
│       │   │   └── RAGLatency.tsx  # Live RAG latency indicator in sidebar
│       │   └── premium/            # AnimatedCounter, MasteryRing, Heatmap, Sparkline, AICopilot
│       │
│       ├── context/AuthContext.tsx
│       ├── lib/                    # api client, auth helpers
│       └── types/
│
├── ARCHITECTURE.md                 # Deep-dive system design doc
├── RESEARCH_PROJECT.md
└── README.md                       # ← you are here
```

---

## 🚀 Quick Start

### Prerequisites
- Python 3.9+
- Node.js 18+
- Redis (optional — falls back to in-memory)

### 1. Backend

```bash
cd backend

# Create virtualenv
python3 -m venv .venv
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Configure environment (all fields are optional — app runs without any API keys)
cp .env.example .env
# Edit .env — add SUPABASE_URL, MISTRAL_API_KEY, etc. if you have them

# Start
uvicorn app.main:app --reload --port 8000
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

### 3. Open

| URL | What |
|---|---|
| http://localhost:3000 | App |
| http://localhost:8000/docs | Interactive API docs (Swagger) |
| http://localhost:8000/health | Health check |

### 4. (Optional) Load the GATE PYQ dataset into Pinecone + Supabase

```bash
cd backend
python3 scripts/load_dataset.py
```

This embeds all PYQ questions via Mistral embeddings → Pinecone, seeds Supabase, and caches the TF-IDF index locally. Without this step the app still works — it uses the built-in seed questions instead.

---

## 🔌 API Reference

### Auth
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/signup` | — | Create account |
| POST | `/api/auth/login` | — | Sign in, returns JWT |
| GET | `/api/auth/me` | ✅ | Current user |

### Core
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/onboarding` | ✅ | Submit onboarding |
| GET | `/api/dashboard` | ✅ | Dashboard stats |
| GET | `/api/diagnostic/questions` | ✅ | Diagnostic questions |
| POST | `/api/diagnostic/submit` | ✅ | Submit answers, seeds BKT |
| GET | `/api/roadmap` | ✅ | 30-day roadmap |
| GET | `/api/roadmap/today` | ✅ | Today's plan |
| POST | `/api/quiz/generate` | ✅ | Generate adaptive quiz |
| POST | `/api/quiz/{id}/submit` | ✅ | Submit quiz answers |
| POST | `/api/mentor/chat` | ✅ | Chat with AI mentor |
| GET | `/api/revision/due` | ✅ | Due revision items (SM-2) |
| GET | `/api/progress/summary` | ✅ | Progress stats |
| GET | `/api/progress/exam-summary` | ✅ | Exam readiness score |
| POST | `/api/gate-test/generate` | ✅ | Full mock test |
| POST | `/api/gate-test/submit` | ✅ | Submit mock test |

### RAG
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/rag/status` | — | Source health + availability |
| POST | `/api/rag/search` | ✅ | Pure retrieval — returns ranked docs + per-source latency |
| POST | `/api/rag/ask` | ✅ | Full pipeline: retrieve → ML context → LLM answer |

---

## 🧠 ML Models

| Model | File | What it does |
|---|---|---|
| **BKT** | `ml/bkt.py` | Tracks per-topic mastery probability in real time |
| **IRT (2PL)** | `ml/irt.py` | Selects optimal question difficulty per student |
| **XGBoost** | `ml/rank_predictor.py` | Predicts exam rank with quantile confidence interval |
| **SM-2** | `ml/sm2.py` | Schedules reviews at exactly the right forgetting interval |
| **LinUCB** | `ml/bandit.py` | Contextual bandit for next-topic recommendation |
| **Logistic** | `ml/dropout.py` | Early dropout / disengagement risk classifier |

Each model has a training notebook in `backend/notebooks/`.

---

## 🔍 RAG System

The `backend/app/rag/` module is the single source of truth for all retrieval:

```
Query
  │
  ▼
UnifiedRetriever
  ├── 1. Pinecone      ← dense semantic search (Mistral embeddings)
  │                      records latency_ms["pinecone"]
  ├── 2. TF-IDF        ← local sparse search, always available, no API key
  │                      records latency_ms["tfidf"]
  └── 3. HelixDB       ← knowledge graph traversal for prerequisites
                         records latency_ms["helix"]
  │
  ▼
RAGPipeline.ask()
  ├── retrieve()        ← UnifiedRetriever (above)
  ├── _build_ml_context()  ← mastery scores + weak topics from ML orchestrator
  ├── _build_prompt()   ← [STUDENT CONTEXT] + [RETRIEVED CONTEXT] + [QUESTION]
  └── _generate()       ← Mistral → Grok fallback via ModelRouter
  │
  ▼
RAGResponse { answer, docs, source_used, latency: { retrieval_ms, llm_ms, total_ms } }
```

The **RAG latency widget** in the sidebar polls `/api/rag/status` every 30 s and shows a colour-coded pulsing dot: green `<300ms` · amber `300–800ms` · red `>800ms`.

---

## 🛠️ Tech Stack

### Backend
| | |
|---|---|
| API | FastAPI 0.115 |
| Database | Supabase (Postgres) + in-memory fallback |
| Vector DB | Pinecone |
| Graph DB | HelixDB |
| Cache | Redis + in-memory fallback |
| ML | BKT, IRT, XGBoost, SM-2, LinUCB, Logistic |
| LLM | Mistral (structured) + Grok (chat), dual fallback |
| Orchestration | LangChain + LangGraph |
| Auth | PyJWT (HS256) |

### Frontend
| | |
|---|---|
| Framework | Next.js 14 (App Router) |
| Styling | Tailwind CSS 3 |
| Animation | Framer Motion |
| Charts | Recharts |
| Icons | React Icons (Feather) |
| State | React Context |

---

## 🔒 Security

- JWT Bearer tokens on all protected endpoints (HS256, 72h expiry)
- SHA-256 + per-user salt password hashing
- CORS restricted to configured frontend origin
- All secrets in `.env`, never committed
- Supabase RLS ready (service key used server-side only)

---

## 🧪 Running Tests

```bash
cd backend
pytest tests/ -v
```

24 tests covering auth, onboarding, all core endpoints, quiz flow, RAG search, and RAG ask. All pass with the in-memory fallback — no API keys required to run the test suite.

---

## ⚙️ Environment Variables

Copy `backend/.env.example` to `backend/.env`. Every variable is optional — the app runs fully in memory without any of them.

```env
# Supabase (optional — falls back to in-memory DB)
SUPABASE_URL=
SUPABASE_SERVICE_KEY=
SUPABASE_ANON_KEY=

# JWT
JWT_SECRET=change-me-in-production

# Redis (optional — falls back to in-memory cache)
REDIS_URL=redis://localhost:6379/0

# Pinecone (optional — falls back to TF-IDF)
PINECONE_API_KEY=
PINECONE_INDEX_NAME=eduos-resources

# HelixDB (optional — graph features disabled without this)
HELIXDB_URL=
HELIXDB_API_KEY=

# LLM (optional — mentor/quiz generation returns template responses without these)
MISTRAL_API_KEY=
GROK_API_KEY=
```

---

<div align="center">
  <i>Built to help you master your exams — one personalized session at a time.</i>
</div>
