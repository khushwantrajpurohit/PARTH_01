-- Run this in the Supabase SQL editor to create the diagnostic_questions table
-- and insert all 22 diagnostic questions across 11 GATE CSE subjects.

create table if not exists diagnostic_questions (
    id text primary key,
    subject text not null,
    topic text not null,
    question text not null,
    options jsonb not null,
    correct_answer integer not null
);

insert into diagnostic_questions (id, subject, topic, question, options, correct_answer) values
('d01', 'Programming and Data Structure', 'Stacks',
 'Which data structure naturally implements function call recursion?',
 '["Stack", "Queue", "Priority Queue", "Hash Table"]', 0),

('d02', 'Programming and Data Structure', 'Trees',
 'In a binary search tree, an in-order traversal visits nodes in which order?',
 '["Sorted (ascending)", "Sorted (descending)", "Level order", "Random"]', 0),

('d03', 'Algorithms', 'Asymptotic Analysis',
 'What is the worst-case time complexity of binary search on a sorted array?',
 '["O(log n)", "O(n)", "O(n log n)", "O(1)"]', 0),

('d04', 'Algorithms', 'Dynamic Programming',
 'Dynamic programming gives an efficiency benefit mainly when a problem has which property?',
 '["Overlapping subproblems", "No repeated subproblems", "Randomized subproblems", "Single subproblem"]', 0),

('d05', 'Operating System', 'Process Scheduling',
 'Which CPU scheduling algorithm can cause starvation of long processes?',
 '["Shortest Job First", "First Come First Serve", "Round Robin", "None of these"]', 0),

('d06', 'Operating System', 'Deadlock',
 'Which of these is NOT one of the four necessary conditions for deadlock?',
 '["Preemption allowed", "Mutual exclusion", "Hold and wait", "Circular wait"]', 0),

('d07', 'Databases', 'Normalization',
 'A relation in 2NF but not 3NF has what kind of dependency present?',
 '["Transitive dependency", "Partial dependency", "Multivalued dependency", "No dependency"]', 0),

('d08', 'Databases', 'SQL',
 'Which SQL clause filters groups after a GROUP BY, rather than filtering rows before grouping?',
 '["HAVING", "WHERE", "ORDER BY", "DISTINCT"]', 0),

('d09', 'Computer Networks', 'Network Layer / IP / Routing',
 'Which OSI layer is primarily responsible for routing packets between networks?',
 '["Network Layer", "Data Link Layer", "Transport Layer", "Session Layer"]', 0),

('d10', 'Computer Networks', 'Transport Layer / TCP-UDP',
 'TCP sliding window is primarily a mechanism for what?',
 '["Flow control", "Routing", "Encryption", "Addressing"]', 0),

('d11', 'Theory of Computation', 'Regular Languages / DFA / NFA',
 'Which of these languages can a DFA NOT recognize?',
 '["{a^n b^n : n >= 0}", "Strings ending in ab", "Strings with an even number of 0s", "Strings containing no aa"]', 0),

('d12', 'Theory of Computation', 'Turing Machines / Decidability',
 'Which of the following problems is undecidable?',
 '["The halting problem", "Whether a DFA accepts a given string", "Whether two regular expressions are equivalent", "Whether a CFG derivation is valid"]', 0),

('d13', 'Computer Organization and Architecture', 'Memory Organization',
 'Which memory type is fastest but smallest in a typical hierarchy?',
 '["CPU Registers", "L1 Cache", "RAM", "Disk"]', 0),

('d14', 'Computer Organization and Architecture', 'Pipelining',
 'A data hazard in an instruction pipeline occurs when?',
 '["An instruction depends on the result of a prior unfinished instruction", "Two instructions use the same opcode", "The pipeline has too many stages", "The clock speed is too high"]', 0),

('d15', 'Digital Logic', 'Boolean Algebra / K-Map',
 'What is the simplified Boolean form of A + A''B?',
 '["A + B", "A", "B", "A''B"]', 0),

('d16', 'Digital Logic', 'Number Systems / Codes',
 'Which code represents successive values with only a single bit change between them?',
 '["Gray code", "BCD", "ASCII", "Excess-3"]', 0),

('d17', 'Mathematics', 'Probability',
 'For two independent events A and B, what is P(A and B)?',
 '["P(A) * P(B)", "P(A) + P(B)", "P(A) - P(B)", "P(A) / P(B)"]', 0),

('d18', 'Mathematics', 'Graph Theory',
 'A connected, acyclic graph (a tree) with n vertices has how many edges?',
 '["n - 1", "n", "n + 1", "2n"]', 0),

('d19', 'General Aptitude', 'Quantitative Aptitude',
 'If a train travels 60 km in 45 minutes, what is its speed in km/h?',
 '["80 km/h", "60 km/h", "45 km/h", "90 km/h"]', 0),

('d20', 'General Aptitude', 'Logical Reasoning',
 'In the series 2, 6, 12, 20, 30, ... what is the next number?',
 '["42", "36", "40", "44"]', 0),

('d21', 'Compiler Design', 'Lexical Analysis',
 'Which compiler phase groups characters into tokens?',
 '["Lexical Analysis", "Syntax Analysis", "Semantic Analysis", "Code Generation"]', 0),

('d22', 'Compiler Design', 'Parsing',
 'Which parsing approach builds the parse tree from the leaves up to the root?',
 '["Bottom-up parsing", "Top-down parsing", "Recursive descent parsing", "Predictive parsing"]', 0)
on conflict (id) do nothing;
