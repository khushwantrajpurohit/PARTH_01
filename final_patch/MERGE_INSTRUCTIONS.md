# EduOS Patch Package — What This Is and How to Apply It

This package contains real, working code that fixes the issues identified in the project audit
and adds the previously-missing pieces. Every file here is meant to **replace or add to** the
matching path in your actual project (`backend/app/...`). Copy each file over the corresponding
one in your real project folder.

---

## What's in this package

### New files (add these — they don't exist in your project yet)
- `app/data/gate_cse_syllabus.py` — real GATE CSE subjects/topics/weightage (correcting the
  earlier mistake where I'd invented "Software Engineering" as a separate subject — it isn't one).
- `app/data/supplementary_questions.py` — 28 original questions covering Algorithms, Databases,
  and Compiler Design (the 3 subjects your dataset doesn't cover yet).
- `app/data/diagnostic_bank.py` — 22 real, gradable GATE CSE MCQs (with options + correct answer)
  used by the diagnostic test. Your main dataset has no answer key, so the diagnostic test needs
  this small separate gradable set.
- `scripts/supabase_schema.sql` — run this once in the Supabase SQL editor before anything else.
- `scripts/load_dataset.py` — loads your CSV + the supplementary questions into Supabase (or
  memory_db if Supabase isn't configured) and embeds everything into Pinecone for RAG.
- `app/schemas/pyq.py`, `app/services/pyq.py`, `app/routers/pyq.py` — the missing PYQ practice
  feature (self-assessed, since there's no answer key — see the file for why that's the right
  call, not a shortcut).
- `app/schemas/study.py`, `app/services/study.py`, `app/routers/study.py` — the missing study page
  backend, including the RAG "related real questions" feature.
- `app/routers/settings.py` — the missing settings endpoint (reuses your existing onboarding
  service, just adds a real GET).
- `notebooks/08_question_classifier.ipynb` — trains a real subject/difficulty classifier on your
  2,400-question dataset. This is your strongest genuine ML deliverable — see Section 7 inside it.

### Modified files (replace your existing file with this version)
- `app/database.py` — adds `syllabus_topics`, `pyq_questions`, `pyq_attempts`, and `mastery`
  storage to `MemoryDB` (these didn't exist before, so nothing to seed/persist without this).
- `app/services/diagnostic.py` — now uses the real GATE CSE MCQ bank instead of JEE/NEET content.
- `app/services/roadmap.py` — now builds the day-wise plan from real syllabus data instead of a
  hardcoded Physics/Chemistry/Maths/Biology rotation.
- `app/services/progress.py` — replaces every hardcoded number (streak, weak topics, subject
  breakdown, readiness score) with values actually computed from real attempts/mastery data.
- `app/services/revision.py` — seed revision items now come from the real diagnostic bank.
- `app/services/quiz.py` — the LLM-unavailable fallback question bank is now GATE CSE content, and
  `update_mastery` is now correctly scoped per student and keyed by topic (see below).
- `app/orchestrators/ml_orchestrator.py` — the single most important fix: mastery tracking was a
  single BKT instance shared by your entire server, mixing every student's data together. It's
  now loaded/saved per-student on every call.
- `app/orchestrators/llm_orchestrator.py` — RAG retrieval (`self.pinecone`) was built but never
  actually called anywhere. It's now called before every generation (quiz questions, weakness
  explanations, mentor chat) and exposed directly for the study page's related-questions feature.
- `app/main.py` — registers the 3 new routers (pyq, study, settings).

---

## How to apply this (step by step)

1. **Back up your current project** (or just make sure it's committed to git first).
2. Copy every file from this package into the matching path in your real project, overwriting
   where a file already exists.
3. Run the SQL in `scripts/supabase_schema.sql` in your Supabase project's SQL editor.
4. Run the loader:
   ```
   cd backend
   python scripts/load_dataset.py --csv ../questions-classified.csv
   ```
   (If your `PINECONE_API_KEY` is real, this also embeds all ~2,428 questions into Pinecone. If
   you want to skip that step for a first quick test, add `--skip-embed`.)
5. Restart your backend and confirm:
   - `GET /diagnostic/questions` returns real GATE CSE MCQs, not physics/chemistry ones.
   - `GET /roadmap` returns a plan built from real subjects.
   - `GET /study/topics` and `GET /pyq/topics` both return data (these are brand new endpoints).
6. Get a real key into `MISTRAL_API_KEY` or `GROK_API_KEY` in `.env` — until then, quiz generation
   and mentor chat will keep using the fallback paths (which are now at least real GATE content,
   not fake physics questions, but not LLM-generated or RAG-grounded until a key is live).
7. Run `notebooks/08_question_classifier.ipynb` top to bottom once `pandas`, `scikit-learn`,
   `matplotlib`, and `seaborn` are installed (`pip install -r requirements.txt` should cover this —
   add them if they're missing).

## What's still on you (can't be done without your credentials/accounts)
- Actually getting a live Mistral or Grok API key.
- Confirming your Supabase project's URL/keys are correct and the schema applied cleanly.
- Running the loader script and watching it succeed against your real Supabase/Pinecone project.
- Testing the full signup → diagnostic → roadmap → study → quiz → PYQ → progress loop live.

## One known pre-existing quirk, not touched by this patch
`app/vector_store.py`'s `PineconeVectorStore.search()` embeds queries as a hardcoded all-zero
vector (a real bug — it would return meaningless results if ever called), but it's dead code
right now: nothing in the app actually calls it (the working retrieval path is
`app/llm/retrievers.py`'s `PineconeRetriever`, used by `llm_orchestrator.py`). Safe to leave alone,
worth deleting later to avoid confusion, not urgent.
