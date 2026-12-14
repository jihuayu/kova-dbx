# DBX-46 — reference experiment receipt
Date: 2026-12-14. Scope: Node.js reference, not Kova bindings. Target: Linux x86_64; Node v22.16.0.
Tested Git blob: dfa7eff4ec572ba7f5ea4672430aba3e5581cbee.
Command: `node research/rpc-binding/reference.mjs`
Observed exit: 0. Output:
```
PASS deterministic generation, exact i64 direct/HTTP parity, overflow, version, permission, unknown method, invalid encoding, body budget
```
Actual loopback HTTP request versus direct invocation of one core. JSON i64 string representation preserves values beyond JS's safe integer range. Determinism covers the tested method ordering, not a general Service IR compiler. The principal header is a fixture, not authentication.
Decision: partial reference evidence; Kova adoption remains inconclusive. Not run: Kova host generator, Kova direct call trace, actual browser Fetch/AbortSignal, cancellation and duplicate submission, allocation/latency measurements and full schema compatibility. A bounded reference fixture does not establish production transport security.
