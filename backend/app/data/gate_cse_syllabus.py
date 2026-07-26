"""
GATE CSE syllabus reference data.

Subject names for the first 8 entries are spelled EXACTLY as they appear in
`questions-classified.csv` so that syllabus_topics rows line up with
pyq_questions rows without any string-matching guesswork. The last 3 subjects
(Algorithms, Databases, Compiler Design) are not covered by the dataset yet —
see app/data/supplementary_questions.py for a small hand-written starter set
for those, and plan to grow them with real PYQs over time.

Weightage is approximate (out of 100 GATE CSE marks) and can be refined later;
General Aptitude is a fixed 15 marks on every GATE paper, which is why it's
pinned rather than estimated.
"""

# NOTE: spelling matches the dataset's `subject` column exactly for the first
# 8 entries. Do not "fix" the grammar (e.g. "Operating System" not "Systems")
# or joins against pyq_questions will silently stop matching.
SUBJECT_WEIGHTAGE: dict[str, float] = {
    "Computer Networks": 8,
    "Operating System": 9,
    "Mathematics": 12,
    "General Aptitude": 15,
    "Programming and Data Structure": 9,
    "Computer Organization and Architecture": 9,
    "Digital Logic": 7,
    "Theory of Computation": 7,
    # Gap subjects -- no PYQs from the dataset yet, small manual starter set only.
    "Algorithms": 9,
    "Databases": 8,
    "Compiler Design": 4,
}

# A sensible day-wise study order: foundations before applied subjects, with
# General Aptitude spread throughout rather than left until the end.
SUBJECT_ROTATION = [
    "Programming and Data Structure",
    "Digital Logic",
    "Mathematics",
    "Computer Organization and Architecture",
    "Theory of Computation",
    "Algorithms",
    "General Aptitude",
    "Operating System",
    "Databases",
    "Computer Networks",
    "Compiler Design",
]

# Minimal topic fallback ONLY for the 3 gap subjects (used by
# supplementary_questions.py). Topics for the other 8 subjects should be read
# from the `topic` column of the loaded dataset, not hardcoded here -- the
# dataset already has better, more granular topic labels than anything we'd
# write by hand.
GAP_SUBJECT_TOPICS: dict[str, list[str]] = {
    "Algorithms": [
        "Asymptotic Analysis", "Divide and Conquer", "Greedy Algorithms",
        "Dynamic Programming", "Graph Algorithms", "NP-Completeness",
    ],
    "Databases": [
        "ER Model", "Relational Algebra", "SQL", "Normalization",
        "Transactions & Concurrency", "Indexing (B/B+ Trees)",
    ],
    "Compiler Design": [
        "Lexical Analysis", "Parsing", "Syntax-Directed Translation",
        "Code Optimization", "Code Generation",
    ],
}
