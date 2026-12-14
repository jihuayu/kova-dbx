# DBX-50 — host budget reference receipt
Date: 2026-12-14. Linux x86_64; Node v22.16.0. Tested Git blob: 2e071eca0f4222d19d491c85d92f82f3b281955b.
Command: `node research/script-profile/reference.mjs`
Observed exit: 0.
```
PASS reference host ledger: separate fuel/call/byte counters, denied capability, duplicate and wrong-generation completion, disable and late cleanup
```
A deterministic host-policy model. Fuel is explicitly charged by the fixture; this does not meter actual VM instructions, heap allocations, blocking host calls, regex or Promise work. No untrusted JS was sandboxed. The byte counter represents outstanding reservation, the call/fuel counters are cumulative.
Decision: partial reference evidence. Not run: x.script.ts runtime, JS/TS language profile, actual VM interruption, host async/cancel, heap and CPU limits, infinite loops/regex/Promise stress, engine comparison.
