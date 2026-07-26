# Parth: Evidence-Grounded Adaptive Learning for GATE CSE

## Research problem

Students preparing for competitive exams have abundant material but lack a
defensible way to decide what to study next. Parth treats this as a learning
intelligence problem: infer the learner's knowledge state, retrieve relevant
evidence from a real question corpus, and adapt practice and study direction.

## What is genuinely implemented

| Layer | Implementation | Evidence |
|---|---|---|
| Supervised ML | TF-IDF (1–2 grams, 5,000 features) + class-balanced Logistic Regression | 90.0% held-out subject accuracy on 480 test questions |
| Retrieval | Local TF-IDF corpus retrieval over 2,428 classified/curated GATE CSE questions | Top-k evidence is shown to the user with topic, difficulty, and relevance |
| Knowledge tracing | Per-student Bayesian Knowledge Tracing state updated after diagnostic, quiz, and self-assessed PYQ attempts | Mastery is keyed by user and topic |
| Adaptive policy | Topic difficulty/weakness are fed into study, revision, and quiz flows | Weak topics and mastery become user-specific after attempts |
| Transparent OOD routing | Rules explicitly route Algorithms, Databases, and Compiler Design, which were not represented in the original 2,400-row classifier split | Avoids claiming the classifier learned labels it never saw |

## System flow

1. A student completes the 22-question GATE diagnostic.
2. Each response updates topic-level BKT mastery.
3. The study roadmap and quiz selection use the learner profile.
4. In **AI Knowledge Lab**, a query is classified, then grounded in retrieved
   questions from the corpus; the interface exposes model confidence and
   retrieved evidence rather than hiding the reasoning path.
5. Quiz/PYQ outcomes update mastery and influence future recommendations.

## Reproducibility

Dataset: `K:\merge\questions-classified.csv` (2,400 rows) plus 28 original
gap-subject questions.

```powershell
cd K:\merge\Parth\backend
.\.venv\Scripts\python.exe scripts\train_question_classifier.py --csv ..\..\questions-classified.csv
```

The trained artifact is stored in `backend/models/question_subject_classifier_v1.pkl`.

## Honest scope

The local Knowledge Lab is intentionally self-contained: it does not require a
paid LLM or cloud vector database. Pinecone/LLM integrations remain optional
enhancements; the project’s baseline RAG and ML evidence path works locally and
is the appropriate claim for a research demo.
