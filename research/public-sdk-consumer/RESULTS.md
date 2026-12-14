# DBX-51 — preflight and source audit receipt
Date: 2026-12-14. Linux x86_64. Tested doctor Git blob: b7a009ba3a20b1fcc39cf4f4f9f8b6cbccc0b9c5.
Command: `python3 research/public-sdk-consumer/doctor.py`
Observed exit: 2 (Kova missing). kova=false; keel=false; cc GCC 14.2.0; node=v22.16.0; python3=3.13.5; sdk_compatibility=not_run.
Pinned source references and exact source blobs are recorded in source-lock.json. The UI mod.kova declares kova 0.4.5, whereas contracts/desktop-sdk-v1.json says tested_kova 0.5.0-breaking, compiler_revision c553379. Source files for x.app.scope/supervisor/handoff were read, but source presence is not evidence of an independently installable SDK export. The setup action lookup did not yield a usable verified installer.
Decision: blocked for real Kova compatibility, source-reference-only lock. Compiler binary and SDK artifact digest remain null; no real public consumer, native launch, headless build or browser closure test ran. Do not admit product build or mark DBX-1/DBX-6 complete on this evidence.
