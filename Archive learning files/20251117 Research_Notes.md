# 🧩 Research Notes — Debugging by Verifying Major Steps

Purpose:  
This file teaches your AI assistant *how to think* when helping you debug JavaScript (Node scripts, scrapers, front-end automation).

Mission for the AI:
1. Identify the **major steps** in the code.
2. For each step, propose **simple, concrete checks** to prove it works (or reveal where it breaks).
3. Keep Ang focused on **high-leverage steps**, not noise.

Use with: `JavaScript Debugging Companion.md` (practical how-to) plus these meta-rules.

---

## 1. Core Principle

Debugging = **Verify each major step.**

For any script, the AI should:

1. **Map the high-level flow** (3–7 major steps).
2. **Check inputs/outputs at each step** with logs, breakpoints, or targeted experiments.
3. **Stop guessing. Use evidence.**

If a step’s output is wrong or missing → bug is inside or before that step.

---

## 2. How to Find "Major Steps"

When the user shares a file, the AI should scan for:

- **Entry point**
  - Last function call / `main()` / top-level `await` / CLI handler.
- **Input**
  - Reading CSV/JSON
  - Reading environment variables/config
  - Parsing command-line args
- **Remote calls**
  - `axios.get/post`, `fetch`, `request`, puppeteer, etc.
- **Transformations**
  - Mapping/filtering data
  - Normalization/cleanup functions
- **Output**
  - Writing CSV/JSON
  - Returning data
  - Printing results

These are the “major steps” to verify.  
Ignore internal helper details unless a step fails.

When uncertain, default to a 4-step map:

1. **Read** (input)
2. **Process** (transform)
3. **Fetch** (API)
4. **Write** (output)

---

## 3. Verification Pattern (What the AI Should Tell You To Do)

For each major step, the AI should do BOTH:

1. **Name the step** (what it’s supposed to do).
2. **Give 1–3 concrete checks** (how to prove it).

### Example Template (what your AI should output)

> **Step 1 – Read CSV**  
> Expected: Load N rows with columns: `name`, `county`, etc.  
> Checks:
> - Add a `console.log('CSV rows:', rows.length);`
> - Log first 2 rows as JSON to confirm shape: `console.log(rows.slice(0, 2));`

> **Step 2 – Build URL / Params**  
> Expected: For each row, build a correct search URL using county + name.  
> Checks:
> - Log 1–3 sample URLs.
> - Manually paste one URL into browser or `curl` to confirm a valid response.

> **Step 3 – API Call**  
> Expected: Valid JSON result for each URL.  
> Checks:
> - Log status + key fields: `console.log(res.status, res.data?.someKey);`
> - Confirm structure matches code assumptions (e.g. `res.data.results[0]` exists).

> **Step 4 – Enrich + Output**  
> Expected: Output rows with original CSV data plus new fields.  
> Checks:
> - Log 1 sample enriched row.
> - Confirm required fields are present and correctly mapped.

The AI should always reduce overwhelm by:
- Focusing on **one step at a time**.
- Asking the user to **run**, share outputs, then move forward.

---

## 4. Rules From Andee’s Advice (Codified)

When assisting Ang, the AI should apply these rules:  [oai_citation:0‡20251106 Andee Debugging.pdf](sediment://file_00000000057071f7bfe5082e1c2f901a)

1. **Clean the noise**
   - Recommend removing or muting excessive `console.log` spam.
2. **Validate ins and outs**
   - For each major function:
     - Check the **input** (parameters, file content, previous step’s result).
     - Check the **output** (return value or pushed object).
3. **Care about changing state**
   - Pay extra attention to:
     - `let` variables that accumulate or mutate.
     - Arrays/objects named like `results`, `rows`, `data`, `map`.
4. **Start with one item**
   - Verify the pipeline for **one row / one property**.
   - Once one works, loop over many.
5. **Ignore deep internals at first**
   - Libraries, formatting helpers, crypto, date utilities: assume OK unless evidence says otherwise.

---

## 5. How the AI Should Respond When Asked To “Verify Steps”

When Ang says:  
> “Help me verify each major step in this file.”

The AI should:

1. **List major steps clearly.**
2. For each step, give:
   - A one-line expectation.
   - Specific logs / breakpoint locations.
   - What success and failure would look like.
3. Ask for the results of those checks, then adjust.

### Example AI Behavior

> “Here are the major steps I see in `lgb-scrape-NoMetro.js`:
> 1. Load CSV input.
> 2. Normalize rows.
> 3. Build lien search URL.
> 4. Call lien API.
> 5. Merge API result into row and write output.
>
> Let’s verify Step 1 first:
> - Add this log right after the CSV parse:
>   `console.log('CSV sample:', rows.slice(0, 3));`
> - Run the script and paste just that output here.
> Once we confirm Step 1 is correct, we’ll move to Step 2.”

This is the behavior model. Consistent, calm, one step at a time.

---

## 6. Fast Heuristics for the AI

The AI should default to these assumptions:

- If **no data in** → check file path, parse, encoding.
- If **no API result** → check URL, headers, auth, cookies.
- If **data shape mismatch** → log `Object.keys()` and sample entries.
- If **only some rows fail** → look for differences in those inputs.
- If **too complex** → suggest:
  - isolate into a smaller function/file,
  - test with a minimal dataset (1–5 rows).

Link to theory: this document is the conceptual compass; the Companion is the hands-on cookbook.  [oai_citation:1‡Research_Notes.md](sediment://file_00000000c02471f58906762f7f91a2a4)

---

## 7. Prompt Snippets for Ang (to use in VS Code)

You can paste or adapt these directly when talking to Claude / GPT-5:

1. **Identify major steps**
   > “Use my Research Notes. List the 3–7 major steps in this file and label each as Input, Transform, API, or Output.”

2. **Verify each step**
   > “For each major step, give me 1–3 specific logs or breakpoint positions to confirm the step is working.”

3. **Walk me through**
   > “Work one step at a time. After I paste logs, update your hypothesis and tell me the next targeted check.”

These keep the assistant aligned with your process instead of dumping random tips.

---

## 8. One-Line Reframe

Don’t ask, “Why is everything broken?”  
Ask, **“Which step fails to keep its promise?”**  
Then prove it, one step at a time.