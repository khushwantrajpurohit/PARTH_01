"""
Gradable MCQ bank for the diagnostic test.

The main 2,400-question dataset (questions-classified.csv) has no options or
answer key, so it can't be auto-graded -- that's fine for PYQ self-assessment
practice, but the diagnostic test needs real multiple-choice questions with a
known correct answer to compute an initial per-subject score. This is a small,
original, hand-written set covering all 11 GATE CSE subjects (roughly 2 per
subject) for exactly that purpose.

Grow this over time -- 2 per subject is enough to bootstrap onboarding, not a
permanent ceiling. `correct` is the 0-indexed position in `options`.
"""

DIAGNOSTIC_QUESTIONS: list[dict] = [
    {"id": "d01", "subject": "Programming and Data Structure", "topic": "Stacks",
     "question": "Which data structure naturally implements function call recursion?",
     "options": ["Stack", "Queue", "Priority Queue", "Hash Table"], "correct": 0},
    {"id": "d02", "subject": "Programming and Data Structure", "topic": "Trees",
     "question": "In a binary search tree, an in-order traversal visits nodes in which order?",
     "options": ["Sorted (ascending)", "Sorted (descending)", "Level order", "Random"], "correct": 0},

    {"id": "d03", "subject": "Algorithms", "topic": "Asymptotic Analysis",
     "question": "What is the worst-case time complexity of binary search on a sorted array?",
     "options": ["O(log n)", "O(n)", "O(n log n)", "O(1)"], "correct": 0},
    {"id": "d04", "subject": "Algorithms", "topic": "Dynamic Programming",
     "question": "Dynamic programming gives an efficiency benefit mainly when a problem has which property?",
     "options": ["Overlapping subproblems", "No repeated subproblems", "Randomized subproblems", "Single subproblem"], "correct": 0},

    {"id": "d05", "subject": "Operating System", "topic": "Process Scheduling",
     "question": "Which CPU scheduling algorithm can cause starvation of long processes?",
     "options": ["Shortest Job First", "First Come First Serve", "Round Robin", "None of these"], "correct": 0},
    {"id": "d06", "subject": "Operating System", "topic": "Deadlock",
     "question": "Which of these is NOT one of the four necessary conditions for deadlock?",
     "options": ["Preemption allowed", "Mutual exclusion", "Hold and wait", "Circular wait"], "correct": 0},

    {"id": "d07", "subject": "Databases", "topic": "Normalization",
     "question": "A relation in 2NF but not 3NF has what kind of dependency present?",
     "options": ["Transitive dependency", "Partial dependency", "Multivalued dependency", "No dependency"], "correct": 0},
    {"id": "d08", "subject": "Databases", "topic": "SQL",
     "question": "Which SQL clause filters groups after a GROUP BY, rather than filtering rows before grouping?",
     "options": ["HAVING", "WHERE", "ORDER BY", "DISTINCT"], "correct": 0},

    {"id": "d09", "subject": "Computer Networks", "topic": "Network Layer / IP / Routing",
     "question": "Which OSI layer is primarily responsible for routing packets between networks?",
     "options": ["Network Layer", "Data Link Layer", "Transport Layer", "Session Layer"], "correct": 0},
    {"id": "d10", "subject": "Computer Networks", "topic": "Transport Layer / TCP-UDP",
     "question": "TCP's sliding window is primarily a mechanism for what?",
     "options": ["Flow control", "Routing", "Encryption", "Addressing"], "correct": 0},

    {"id": "d11", "subject": "Theory of Computation", "topic": "Regular Languages / DFA / NFA",
     "question": "Which of these languages can a DFA NOT recognize?",
     "options": ["{a^n b^n : n >= 0}", "Strings ending in 'ab'", "Strings with an even number of 0s", "Strings containing no 'aa'"], "correct": 0},
    {"id": "d12", "subject": "Theory of Computation", "topic": "Turing Machines / Decidability",
     "question": "Which of the following problems is undecidable?",
     "options": ["The halting problem", "Whether a DFA accepts a given string", "Whether two regular expressions are equivalent", "Whether a CFG derivation is valid"], "correct": 0},

    {"id": "d13", "subject": "Computer Organization and Architecture", "topic": "Memory Organization",
     "question": "Which memory type is fastest but smallest in a typical hierarchy?",
     "options": ["CPU Registers", "L1 Cache", "RAM", "Disk"], "correct": 0},
    {"id": "d14", "subject": "Computer Organization and Architecture", "topic": "Pipelining",
     "question": "A data hazard in an instruction pipeline occurs when?",
     "options": ["An instruction depends on the result of a prior unfinished instruction", "Two instructions use the same opcode", "The pipeline has too many stages", "The clock speed is too high"], "correct": 0},

    {"id": "d15", "subject": "Digital Logic", "topic": "Boolean Algebra / K-Map",
     "question": "What is the simplified Boolean form of A + A'B?",
     "options": ["A + B", "A", "B", "A'B"], "correct": 0},
    {"id": "d16", "subject": "Digital Logic", "topic": "Number Systems / Codes",
     "question": "Which code represents successive values with only a single bit change between them?",
     "options": ["Gray code", "BCD", "ASCII", "Excess-3"], "correct": 0},

    {"id": "d17", "subject": "Mathematics", "topic": "Probability",
     "question": "For two independent events A and B, what is P(A and B)?",
     "options": ["P(A) * P(B)", "P(A) + P(B)", "P(A) - P(B)", "P(A) / P(B)"], "correct": 0},
    {"id": "d18", "subject": "Mathematics", "topic": "Graph Theory",
     "question": "A connected, acyclic graph (a tree) with n vertices has how many edges?",
     "options": ["n - 1", "n", "n + 1", "2n"], "correct": 0},

    {"id": "d19", "subject": "General Aptitude", "topic": "Quantitative Aptitude",
     "question": "If a train travels 60 km in 45 minutes, what is its speed in km/h?",
     "options": ["80 km/h", "60 km/h", "45 km/h", "90 km/h"], "correct": 0},
    {"id": "d20", "subject": "General Aptitude", "topic": "Logical Reasoning",
     "question": "In the series 2, 6, 12, 20, 30, ... what is the next number?",
     "options": ["42", "36", "40", "44"], "correct": 0},

    {"id": "d21", "subject": "Compiler Design", "topic": "Lexical Analysis",
     "question": "Which compiler phase groups characters into tokens?",
     "options": ["Lexical Analysis", "Syntax Analysis", "Semantic Analysis", "Code Generation"], "correct": 0},
    {"id": "d22", "subject": "Compiler Design", "topic": "Parsing",
     "question": "Which parsing approach builds the parse tree from the leaves up to the root?",
     "options": ["Bottom-up parsing", "Top-down parsing", "Recursive descent parsing", "Predictive parsing"], "correct": 0},
]
