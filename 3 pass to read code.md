Reading a file = asking 3 questions

IMPORTS  — "What does this file need?"
  ├── How it runs      → node: prefix, config, .env
  ├── What it knows    → ../db/, ../models/, ../types/
  └── Who it calls     → utils/logger, axios, stripe, queues

EXPORTS  — "What does this file give?"
  ├── Actions          → export async function / export default class
  ├── Data shapes      → export type / export interface
  └── Shared tools     → export const (small helper)





  
Purpose = External Input → Computation → External Output


1. Label Boundary crossing (External Input / Output):
- Imports
- Outside Imports

2. Computation
- Orchstrator
- Label Inside of Orcastrator—

 


Index:
0. Purpose
1. What enters? (list external input types)

2. What transformations happen? (list main computation chunks)

3. What exits? (list write/tell/control outputs)

Then compress into one sentence:

This file reads [external input], transforms via [computation], then outputs via [write/tell/control].

1. Label boundaries: 
-External Input
	1.	Data Read
	•	DB read
	•	FS read
	•	Network fetch
	2.	Runtime Environment Read
	•	process.env
	•	process.argv
	•	new Date()
	•	Math.random()

These feel different when debugging.

Data read = domain dependency
Runtime read = environment dependency

-External Output

You already have the best intuitive breakdown:
	•	Write
	•	Tell
	•	Runtime Control


⸻

STEP 2 — Find Orchestrator

Orchestrator typically:
	•	Is exported
	•	Is async
	•	Calls multiple helpers
	•	Contains both external input and external output
	•	Looks like a narrative of steps

This gives you the execution spine.

⸻

STEP 3 — Inside Orchestrator

Label:
	•	External Input
	•	Computation
	•	Write Output
	•	Tell Output
	•	Control Output

Now you can literally draw arrows through the function.

⸻

STEP 4 — Scan Module Scope

Detect state ownership.

Const/Let=

See Below


⸻

STEP 5 — Classify Helpers

IO? → boundary crossing
No IO? → computation only




------


2️⃣ Examples of Each State Ownership Pattern

Now let’s lock these in clearly.

⸻

🔹 Singleton Instance

A single shared instance created once and reused.

// module scope
const db = new Database('app.db');

export function getDb() {
  return db;
}

This file owns the DB connection.

Delete file → DB system collapses.

⸻

🔹 Connection Object

A long-lived external resource handle.

let connection = null;

export function connect() {
  connection = createConnection();
}

export function query(sql) {
  return connection.exec(sql);
}

Module owns connection lifecycle.

⸻

🔹 Long-Lived Container

In-memory reference shared across calls.

const cache = {};
const users = [];
const sessions = new Map();

These persist for the lifetime of the module.

They are references.
They are mutable.
They are shared state.

⸻

🔹 Module-Level Mutation

A mutable variable outside functions.

let count = 0;

export function increment() {
  count++;
}

That file owns count.

⸻

🔥 Why This Matters

If a file contains any of those,
it owns memory or resources.

If not,
it is stateless and purely operational.

That is architectural classification.

⸻

🔒 Now Lock-In Example You Gave

You said:

DB reading — grouping with logs — write JSON report.

One-sentence purpose:

This file reads records from the database, groups them by category, logs progress, and writes a JSON report to disk.

Now structure it in your model:

External Input:
	•	DB read

Computation:
	•	Grouping (summary)
	•	Possibly filtering

External Output:
	•	Write (JSON file)
	•	Tell (log)

That’s the entire flow.

⸻

🔥 Now Important Refinement

Purpose is always:

External Input → Computation → External Output

If there is no External Output,
it is either:
	•	Pure computation layer
	•	Or state owner layer

If there is no External Input,
it might be:
	•	Transformer
	•	Or constant config module

Now quick instinct check:

If a file only contains:

export function escapeHtml(str) {
  return str.replace(...)
}

Does it have:

A) External Input
B) External Output
C) State Ownership
D) None of the above

Answer with one letter.
