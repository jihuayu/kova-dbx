# DBX-48 — application policy reference receipt
Date: 2026-12-14. Linux x86_64; Node v22.16.0. Tested Git blob: 811668625b0427a727f8bfb182edc240073ed3d5.
Command: `node research/mcp-policy/reference.mjs`
Observed exit: 0.
```
PASS application policy: owner, epoch, expiry, permission, approval separation, cancel request, result and handle limits
```
This tests a deterministic application-side policy model, not an MCP client, server, transport or security boundary. Principal and time are trusted fixture inputs. The fixed handle table has no reclamation; production must implement expiry and cleanup. Cancellation request is not cancellation completion or rollback.
Decision: partial reference evidence. Not run: Kova core and SDK, official modern/legacy profiles, real stdio/Streamable HTTP client, headers/Origin, auth and revocation races, audit/redaction, network cancellation, idempotency.


## Independent CI reproduction (2026-12-14)
Tested commit `7b5c27fab24ef6a255a24430b968438c772d7d5f`; [run 49238488513](https://github.com/jihuayu/kova-dbx/actions/runs/49238488513), job 151479017051 succeeded. The existing Node application-policy fixture was executed by CI and reproduced the PASS marker. This is a policy-model receipt only. Modern/legacy protocol transport, real external client, production identity, reclamation/revocation and Kova service integration remain unverified.
