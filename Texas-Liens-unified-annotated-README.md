Summary: Annotated Unified Texas Liens Scraper

- Purpose: Iterates input CSV rows, determines a county-specific driver, parses case style to derive defendant search variations, queries the county site via a driver, and writes enriched CSV output.

Key Components (learning hooks):
- Connect: imports and driver registry — these are the external boundaries and interfaces to county systems.
- Memory: regex constants, CSV headers, and mapping keys — these are immutable data and lookups used across the program.
- Listen: `readCSV` reads input rows from disk (I/O boundary).
- Run > Plan: `parseName`, `normalizeCounty`, and `findDriver` decide how to search and if rows should be skipped or routed to manual queue.
- Run > Execute: `driver.search` calls happen inside the main loop with retry/backoff logic; `enrichRow` prepares CSV rows for writing.
- Render: progress logging and CSV output files.

Quick tips to learn from the annotated file:
- Start at `parseName` — it's the most domain-specific logic (cleaning noise and producing variations).
- Follow a single row through `main()` to see how Plan and Execute phases work together: normalize county → find driver → parse name → attempt searches → enrich/write results.
- Investigate the `drivers/` folder to see how each driver implements `canHandle`, `search`, and `cleanup` (real I/O lives there).

Next steps I can do for you:
- Add more granular, line-by-line ICS labels where you'd like deeper explanations.
- Write small unit tests for `parseName` and `normalizeCounty`.
- Run a quick Node syntax check or attempt a dry-run with a small test CSV.

Files created:
- Texas-Liens-unified copy.annotated.js — annotated script
- Texas-Liens-unified-annotated-README.md — this summary

Tell me which next step you'd like (tests, deeper annotations, or a dry-run).