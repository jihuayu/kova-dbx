# DBX-47 — SQLite reference receipt
Date: 2026-12-14. Linux x86_64; Python 3.13.5, SQLite 3.46.1. Tested Git blob: 36a0935cc19560b916d80eeb1f4352fa27a5297e.
Command: `python3 research/data-profile/sqlite_reference.py`
Observed exit: 0.
```
rows=10000 width=32 first_batch=1638 ledger_peak=65520 python_peak=264335
rows=100000 width=32 first_batch=1638 ledger_peak=65520 python_peak=173447
rows=10000 width=4096 first_batch=15 ledger_peak=61560 python_peak=66892
PASS SQLite 3.46.1: exact signed i64/text decimal/blob/NULL, rollback, interrupt, connection reusable
```
Ledger tracks application payload bytes; Python tracemalloc peak is not SQLite native memory or process RSS. Cursor is consumed incrementally; no production slow-consumer queue, spill or lease is proven. Decimal is preserved as text, not evidence of native decimal arithmetic.
Decision: partial reference evidence. Not run: Kova/data driver, PostgreSQL, 1m rows, real concurrent cancellation/cleanup and unknown commit, TLS/SSH, actual RSS/backpressure, SQL differential suite.
