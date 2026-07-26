"""
Small, hand-written starter question sets for the 3 GATE CSE subjects not
covered by questions-classified.csv: Algorithms, Databases, Compiler Design.

These are original questions (not reproduced from any official paper), meant
to fill the gap until real PYQs are added for these subjects. Format matches
the loaded dataset's columns so both sources can be merged into one
pyq_questions table by the loader script.
"""

SUPPLEMENTARY_QUESTIONS: list[dict] = [
    # --- Algorithms ---
    {"subject": "Algorithms", "topic": "Asymptotic Analysis", "difficulty": "easy",
     "question_text": "What is the time complexity of merge sort in the worst case?"},
    {"subject": "Algorithms", "topic": "Divide and Conquer", "difficulty": "medium",
     "question_text": "Which recurrence relation describes the time complexity of standard merge sort?"},
    {"subject": "Algorithms", "topic": "Greedy Algorithms", "difficulty": "medium",
     "question_text": "Does the greedy activity-selection algorithm always produce an optimal solution?"},
    {"subject": "Algorithms", "topic": "Dynamic Programming", "difficulty": "hard",
     "question_text": "What is the time complexity of the standard dynamic programming solution to 0/1 Knapsack with n items and capacity W?"},
    {"subject": "Algorithms", "topic": "Graph Algorithms", "difficulty": "medium",
     "question_text": "Which algorithm computes single-source shortest paths in a graph with negative edge weights but no negative cycles?"},
    {"subject": "Algorithms", "topic": "NP-Completeness", "difficulty": "hard",
     "question_text": "Is the Boolean satisfiability problem (SAT) known to be solvable in polynomial time?"},
    {"subject": "Algorithms", "topic": "Divide and Conquer", "difficulty": "easy",
     "question_text": "What is the best-case time complexity of quicksort?"},
    {"subject": "Algorithms", "topic": "Graph Algorithms", "difficulty": "easy",
     "question_text": "Which traversal technique uses a queue rather than a stack or recursion?"},
    {"subject": "Algorithms", "topic": "Greedy Algorithms", "difficulty": "medium",
     "question_text": "Which algorithm builds a minimum spanning tree by always adding the cheapest edge that doesn't form a cycle?"},
    {"subject": "Algorithms", "topic": "Dynamic Programming", "difficulty": "medium",
     "question_text": "What is the time complexity of computing the nth Fibonacci number using memoization?"},

    # --- Databases ---
    {"subject": "Databases", "topic": "Relational Algebra", "difficulty": "easy",
     "question_text": "Which relational algebra operation removes duplicate rows from the result?"},
    {"subject": "Databases", "topic": "Normalization", "difficulty": "medium",
     "question_text": "A relation is in 3NF but has a non-trivial functional dependency between two candidate keys — which normal form might it still violate?"},
    {"subject": "Databases", "topic": "SQL", "difficulty": "easy",
     "question_text": "Which SQL clause is used to filter groups after a GROUP BY, as opposed to filtering rows before grouping?"},
    {"subject": "Databases", "topic": "Transactions & Concurrency", "difficulty": "hard",
     "question_text": "Which isolation level prevents both dirty reads and non-repeatable reads, but still allows phantom reads?"},
    {"subject": "Databases", "topic": "Indexing (B/B+ Trees)", "difficulty": "medium",
     "question_text": "Why are B+ trees generally preferred over B trees for database indexing?"},
    {"subject": "Databases", "topic": "ER Model", "difficulty": "easy",
     "question_text": "In an ER diagram, what does a double-lined rectangle typically represent?"},
    {"subject": "Databases", "topic": "Transactions & Concurrency", "difficulty": "medium",
     "question_text": "What does the 'D' in the ACID properties of a transaction stand for, and what does it guarantee?"},
    {"subject": "Databases", "topic": "Relational Algebra", "difficulty": "medium",
     "question_text": "Which relational algebra operation combines two relations based on a common attribute, keeping only matching tuples?"},
    {"subject": "Databases", "topic": "Normalization", "difficulty": "hard",
     "question_text": "What is the primary difference between BCNF and 3NF?"},
    {"subject": "Databases", "topic": "SQL", "difficulty": "medium",
     "question_text": "What is the difference between a correlated and a non-correlated subquery?"},

    # --- Compiler Design ---
    {"subject": "Compiler Design", "topic": "Lexical Analysis", "difficulty": "easy",
     "question_text": "Which phase of a compiler groups characters into tokens?"},
    {"subject": "Compiler Design", "topic": "Parsing", "difficulty": "medium",
     "question_text": "What type of grammar can an LL(1) parser NOT handle, that an LR parser can?"},
    {"subject": "Compiler Design", "topic": "Syntax-Directed Translation", "difficulty": "medium",
     "question_text": "What is the main purpose of an intermediate representation like three-address code?"},
    {"subject": "Compiler Design", "topic": "Code Optimization", "difficulty": "hard",
     "question_text": "What does 'dead code elimination' refer to as a compiler optimization?"},
    {"subject": "Compiler Design", "topic": "Parsing", "difficulty": "easy",
     "question_text": "Which parsing technique builds the parse tree from the leaves up to the root?"},
    {"subject": "Compiler Design", "topic": "Code Generation", "difficulty": "medium",
     "question_text": "What is 'register allocation' responsible for during code generation?"},
    {"subject": "Compiler Design", "topic": "Lexical Analysis", "difficulty": "medium",
     "question_text": "Which formalism is typically used to specify the tokens recognized by a lexical analyzer?"},
    {"subject": "Compiler Design", "topic": "Syntax-Directed Translation", "difficulty": "hard",
     "question_text": "What distinguishes a synthesized attribute from an inherited attribute in an attribute grammar?"},
]
