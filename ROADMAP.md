# Roadmap

The site is one static registry of browser-local tools, grouped for three audiences: software engineers (Dev), analysts and data scientists (Data), and ML researchers (AI / ML). Nothing in this list needs a backend. A tool is in the product only after it has a registry entry, a page, and tests for its pure logic.

The MVP already ships the first batch, including a CSV viewer and SQL over a local CSV. These are the next tools, not promises of a date.

## Dev (14)

1. Cron explainer — parse an expression and list the next run times.
2. YAML ↔ JSON converter.
3. Number base converter — binary, octal, decimal, hex.
4. HTML escape and unescape.
5. URL and query-string parser — break a URL into parts and edit the query.
6. JSONPath — query a local JSON document.
7. Markdown preview — render in the tab, with raw HTML escaped.
8. chmod calculator — symbolic and octal permissions.
9. Semver checker — compare versions and test a range.
10. `.env` parser — turn a local env file into JSON.
11. String escape toolbox — JavaScript, JSON, and SQL string literals.
12. ULID generator.
13. Line sorter — sort, unique, reverse, and shuffle lines.
14. JWT builder — sign locally with a secret the user types, still without verification theater on the decoder.

## Data (12)

1. Parquet viewer — local file, via a WASM reader loaded only on that page.
2. JSON tree — collapse and search a local document.
3. NDJSON viewer.
4. CSV join — two local files, one key.
5. CSV diff — row-level comparison of two local tables.
6. Descriptive statistics — quantiles, variance, and a histogram for a numeric column.
7. Chart builder — bar, line, and scatter from the open table.
8. Pivot table on a local CSV.
9. SQL formatter.
10. Delimiter converter — comma, tab, semicolon, pipe.
11. Correlation matrix for numeric columns.
12. XLSX viewer for a local workbook, one sheet at a time.

## AI / ML (12)

1. Training-memory estimator — weights, gradients, and Adam states, labeled as an estimate.
2. Quantization comparison — the same model across FP16, FP8, INT8, and INT4.
3. Roofline throughput sketch — tokens per second from memory bandwidth, as an estimate.
4. RAG chunk splitter — split pasted text by the token heuristic, with overlap.
5. Context-window fit — does this prompt fit a window the user types in.
6. LoRA parameter calculator — rank, target modules, trainable count.
7. Embedding cost estimator — tokens times a price the user edits.
8. Sampling visualizer — temperature and top-p against a small hand-entered distribution.
9. Prompt template builder — system, user, and assistant turns, copied as text.
10. Vector cosine similarity — two pasted vectors.
11. KV cache versus context — a small table of the current VRAM formula across lengths.
12. Batch-size finder — largest batch that fits a GPU size the user picks.

That is 38 tools. SQL on CSV and the CSV viewer are already in the MVP, so they are not repeated here. Parquet and a fuller SQL workspace stay on this list until a host can serve the WASM binary itself.
