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


## Kova 0.4.5 direct-binding experiment (2026-12-14)

Tested candidate commit `ed1b134fe867b4a24d05231b08a0394bf2f31d98`, [push CI run 49238042280](https://github.com/jihuayu/kova-dbx/actions/runs/49238042280), job 151477547947: success.

Pinned release archive SHA-256: `653c414a1d4a8be86c23b54a2267e6487ed235d5445146e99efe1446e47ecb94` (Linux x86_64), installed via setup-kova@2bf334b35569735509fa4dd5aec65193d5d4ee77. The closed two-method Service IR generates ordinary typed Kova wrappers which call the hand-written Core directly, assembled in one compilation unit. Two regenerations compared byte-for-byte. Method removal/ID change and unsupported input type were rejected in the fixture. Observed exact output:
```
DBX-46 deterministic generation and compatibility checks PASS
DBX-46 generated typed direct Kova PASS
PASS deterministic generation, exact i64 direct/HTTP parity, overflow, version, permission, unknown method, invalid encoding, body budget
```
Native Kova direct wrapper tests cover precise i64, checked overflow and denial. The HTTP test still runs the separate Node reference implementation; this is not a Kova HTTP handler calling the same Kova Core. The single compilation unit is not a proof of SDK packaging or host build graph integration.

Decision: direct generated-function approach is feasible on the tested released compiler, limited adoption for this fixture. Full DBX-46 remains Research. Next: actual Kova host artifact in mod.kova, common Native/HTTP Core, real HTTP codec/handler and TCK, cancellation, duplicate submission, and browser Fetch/Abort. No production SDK or M0 acceptance yet.
