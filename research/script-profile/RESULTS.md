# DBX-50 — host budget reference receipt
Date: 2026-12-14. Linux x86_64; Node v22.16.0. Tested Git blob: 2e071eca0f4222d19d491c85d92f82f3b281955b.
Command: `node research/script-profile/reference.mjs`
Observed exit: 0.
```
PASS reference host ledger: separate fuel/call/byte counters, denied capability, duplicate and wrong-generation completion, disable and late cleanup
```
A deterministic host-policy model. Fuel is explicitly charged by the fixture; this does not meter actual VM instructions, heap allocations, blocking host calls, regex or Promise work. No untrusted JS was sandboxed. The byte counter represents outstanding reservation, the call/fuel counters are cumulative.
Decision: partial reference evidence. Not run: x.script.ts runtime, JS/TS language profile, actual VM interruption, host async/cancel, heap and CPU limits, infinite loops/regex/Promise stress, engine comparison.


## Real pinned x.script runtime CI (2026-12-14)
Tested candidate `717a07685bd1d89c2dd2784e5da7d33c614c80eb`, [run 49238500094](https://github.com/jihuayu/kova-dbx/actions/runs/49238500094). Node host ledger independently reproduced PASS (job 151479056184).
Actual script repository SHA `55727360bf1764fdb1a4c4311e495ada52b3829a`, released Kova 0.4.5 archive `653c414a1d4a8be86c23b54a2267e6487ed235d5445146e99efe1446e47ecb94`, job 151479055793:
- `kova run tests/fixtures/x_script_security_stress.kova`: PASS. The pinned upstream fixture exercises fuel exhaustion, recursion, allocations, regexp/microtask work, recovery, generational external handles and realm isolation. Output: live_bytes_delta == 0; live_handles_delta == 0; x.script security stress PASS.
- `kova run examples/rule_engine_host/main.kova`: PASS. Existing example exercises concurrent evaluation, capabilities, hot reload, syntax/runaway recovery and leak accounting. Output: live_bytes_delta == 0; live_handles_delta == 0; rule_engine_host PASS.
Decision: continue x.script.ts as the first engine candidate, now supported by real executable upstream evidence on this baseline. This is not a DBX plugin implementation or full JS/TS compatibility claim. DBX-specific independent plugin fixtures, precise host async I/O/cancellation and actual wall time/CPU/heap accounting, manifest/permissions and cross-target measurements remain open. No QuickJS fallback selection without comparable evidence.
