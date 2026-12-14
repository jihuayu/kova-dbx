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


## Independent CI and real upstream TCK probe (2026-12-14)
Tested commit `8443e00392ca6b9c94c7619a2e0e1f49c08f5004`, [run 49238483530](https://github.com/jihuayu/kova-dbx/actions/runs/49238483530). Reference SQLite job 151479001098 passed; ledger peaks 65520 / 65520 / 61560 bytes for 10k narrow / 100k narrow / 10k wide, and signed i64/text-decimal/blob/NULL, rollback and interrupt/reuse checks passed. Ledger is not native RSS.
Pinned data SHA `3b09e16f893e8a0bf833a36eb55e64bc993ba412` with released Kova 0.4.5 archive `653c414a1d4a8be86c23b54a2267e6487ed235d5445146e99efe1446e47ecb94`: `./bin/tck validate` verified 107 scenarios. The actual `./bin/tck run --scenario sqlite.memory_crud_and_sentinel.01 --runner both` (job 151479001599) failed at compilation, before a database/differential result: `error[E0800]: unknown annotation @io` in TCK and x.sql/x.columnar files. TCK reported 0 passed, 1 infrastructure failure, exit 2. Do not interpret as a failing SQLite behavior test. Do not remove @io to force an older compiler to work. Resolve compatible compiler/data artifact first. PG, true stream/slow-consumer, cancellation/transaction and resource gates remain open.
