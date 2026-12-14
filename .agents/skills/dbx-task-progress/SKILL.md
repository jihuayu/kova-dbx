---
name: dbx-task-progress
description: Progress a Kova DBX issue or lane from its actual Linear status through research, design, modeling, implementation, verification, review and delivery. Use when asked to continue DBX development, coordinate subagents, resume a blocked issue, review a candidate or plan the next work.
---

# DBX task progression

## Purpose and authority

Ship usable database workbench capabilities while testing the Kova semantic skeleton-driven development method (KSD). A research result may be negative. Do not optimize issue counts, test pass rates or token costs at the expense of actual correctness.

This skill is executor-independent: a human, an external agent or Swarm can use it. It does not authorize spending, dispatch, repository changes, scope expansion, merging or deployment beyond the current request and project policy. Never claim independent agents or background execution unless they really ran.

Read the latest accepted Linear project/issue contract and status, then the repository's AGENTS.md, docs/WORKFLOW.md, config/workflow.json and config/lanes.json. Prefer accepted, versioned artifacts over stale comments. If the issue or evidence contradicts an accepted contract, identify the conflict rather than silently picking the convenient version. These files describe the pilot; automation is disabled until the adapter and trusted receipts are verified.

## 1. Recover current facts before doing work

- Resolve issue ID, current native status, workflow tag, lane, risk, repository, accountable owner and any actor/delegate reservation. Read its original requirements, latest approved changes, dependency relations, existing PR and actual Git head/base.
- Reuse the existing issue, branch, candidate, tests and evidence. Do not open a duplicate PR, replace valid work or retry an already-passed step just because a session restarted.
- Check the required artifact at each dependency edge: contract-ready, implementation-ready, lane-ready or release-ready. A status alone is not a dependency receipt. Check the required revision, target and consumer baseline.
- Check real toolchain, dependency and SDK revisions/digests, CI logs and capability. Use the actual available Kova query/inspection tooling and pinned source; never invent language features, annotations or SDK imports.
- Classify the next safe action: research, design, modeling, implementation, verification, review, integration, reconciliation or an external decision. Record any missing admission facts. Read-only investigation can proceed within authorization; a write requires accepted scope and a valid exclusive execution reservation (lease/fence for Swarm, or explicit human/external ownership).

If the user asks to continue a project or lane rather than one issue, inspect the active issues and dependency frontier. Select the smallest useful next batch by milestone-critical risk, shared contract dependencies, readiness, available resources and verification cost. Prefer unblocking common infrastructure and validating a vertical slice over adding low-value backlog. Do not bulk-mark issues Ready.

## 2. Build a minimal task packet

Use one issue as a logical delivery unit; do not create an issue for every function, agent or test. For nontrivial parallel work, hand each subagent a packet with:

```yaml
issue_id: DBX-<number>
issue_revision: <accepted revision or snapshot digest>
profile: fast | standard | full
kind: code | research | design | acceptance
current_state: <native issue status>
repository: jihuayu/kova-dbx
lane: <lane id>
feature_ref: feature/DBX-<number>
target_ref: <verified lane ref>
base_sha: <actual commit>
contract_revision: <frozen or accepted revision>
policy_revision: <actual version/hash>
objective: <observable outcome>
non_goals: <explicit exclusions>
write_scope: <allowed paths or symbols; shared contracts separately owned>
dependencies: <required artifacts and gate types>
acceptance: <independent oracle, commands, negative cases and budgets>
owner: <accountable identity>
execution_role: <actual human or agent role>
handoff: <candidate/evidence refs and remaining obligation>
```

This is a human-readable packet template, not the validator's exact JSON input schema. Fill actual values, not placeholders. Small tasks may use a shorter equivalent brief. For fast tasks, reuse existing contracts and verification policy; if a task changes public semantics, shared types, effects or high-risk architecture, escalate the profile and obtain approval rather than squeezing it into fast.

## 3. Follow the issue workflow

Linear native status is the shared development stage; workflow selects the path; actor/assignee/delegate and leases select who executes. Never substitute a phase label for the native status.

| Profile | Default code path after Ready |
| --- | --- |
| fast | Implementation -> Verification -> In Review |
| standard | Design -> Implementation -> Verification -> In Review |
| full | Research -> Design -> Modeling -> Implementation -> Verification -> In Review |

Append In Lane -> Done for a lane delivery; direct delivery can go In Review -> Done only when the declared actual delivery evidence exists. Research-only, design-only and acceptance-only issues use the approved shortened path in workflow-policy.mjs: full research (Ready -> Research -> Verification -> In Review -> Done), standard/full design (Ready -> Design or Research -> Design -> In Review -> Done), acceptance (Ready -> Verification -> In Review -> Done). Research that produces a discarded prototype need not merge it; the reviewed research receipt is its deliverable. Do not shorten a code issue to evade a gate.

- Triage / Backlog: classify and select authorized work. Todo: selected but missing prerequisites. Ready: eligible for the first remaining action, not necessarily modeled or implemented.
- Research: write a falsifiable question, alternatives, exact baseline, test inputs and independent oracle before running. Reuse existing upstream suites. Record command, exit status, raw observations, limits and Adopt / Adopt with limits / Revise / Reject / Inconclusive. Source audit, reference model, real Kova execution and product integration are distinct evidence levels. A compiler/setup failure is infrastructure failure, not a database behavior failure. Do not turn Not Run into PASS.
- Design: settle semantics, error and state behavior, module boundaries, constraints, non-goals and trade-offs; obtain independent design acceptance. Avoid overdesign when a current contract is sufficient.
- Modeling: the qualified architecture author writes actual typed skeletons, interfaces, ownership/effect and invariants, independent oracle and allowed implementation scope. Freeze relevant contract/skeleton and validation closure by Git SHA/hash, and use .bmeta only when the real toolchain supports it. Treat proposed TypedHole, semantic patching and solver features as unavailable until tested. Use the thin Git-based fallback; do not make ordinary build/check depend on unshipped language features. Do not freeze unrelated private helpers.
- Implementation: refine the accepted skeleton in the allowed scope; preserve invariant, type, error and resource semantics. Add private helpers or local tests without weakening independent acceptance. Do not have low-cost implementers redesign architecture to make tests green.
- Verification: run the required real commands at the exact candidate and environment, including positive and negative tests and appropriate integration, property/differential, fault or formal checks. Select verification techniques by risk; a bounded check is not an unbounded proof. Test authors and reviewers must be independent as required; same-author CI is useful but not independent review.
- In Review: provide final candidate, scope/contract diff, checks and unresolved risks to an authorized independent reviewer. Verify the reviewer assessed that candidate. Green CI alone does not approve the PR.
- In Lane: verify actual landing to the specified lane and record landed SHA and valid post-merge evidence. Done: meet the issue's declared final delivery gate, not simply a completed attempt, merge or screenshot.

Stage exit evidence and actual path are defined by config/workflow.json and tools/workflow-policy.mjs. Reconcile any legacy In Progress explicitly. A worker must not silently alter the workflow profile or accepted contract.

## 4. Coordinate several subagents under a lane

The issue is the production unit; the lane is the integration unit; a milestone is the product acceptance unit.

| Lane | Responsibility |
| --- | --- |
| dbx-contract | Service contracts, build/code generation and common SDK |
| dbx-core | Connection/driver/transaction/result/security semantics |
| dbx-desktop | Native workbench, editor, data-grid and traditional UX |
| dbx-web | Headless remote server, HTTP bindings, browser client |
| dbx-agent | Application MCP, workspace, artifacts, change approval |
| dbx-plugin | Native C ABI, TS/JS runtime, contribution lifecycle |
| dbx-integration | Cross-lane integration, milestone acceptance and release |

A lane lead can be a human or agent. It coordinates shared decisions and multiple issue owners; it is not an unlimited write permission. Assign capable architects to modeling; choose cheaper models for bounded implementation only when the contract is sufficient. A single worker may handle several stages for a simple issue. Use subagents when their tasks have independent acceptance and safe write scopes, not merely to maximize worker count. Preserve budget for independent verification and integration.

For code, reuse or create one feature branch per issue/repository from its assigned lane. Create isolated candidate branches/worktrees per subagent, with disjoint write sets or an explicitly ordered shared edit. Serialize updates of the issue and lane refs; verify expected head before merging. Issue owner integrates subagent candidates; verified feature PRs target the assigned lane, lane PRs target lane/dbx-integration, then integration PR targets main/release after milestone gate. No direct pushes to protected targets, unauthorized merges, force-pushes or uncontrolled cross-lane merge cycles. Use frozen artifacts and a known shared base for early consumers. Do not merge runnable-incomplete skeletons into runnable lanes. Keep throwaway experiments in research branches; transfer reviewed contracts and receipts, not accidental production dependencies.

## 5. Verify task progress and write back facts

When the pilot validator is available at the current accepted revision:

```sh
node tools/workflow-policy.test.mjs
node tools/workflow-check.mjs /path/to/verified-transition-request.json
```

The second command reads {goal, request, receipts}. Inspect tools/workflow-policy.mjs and config/workflow.json for the exact accepted schema and path. The validator structurally checks a supplied accepted snapshot and receipt bindings; it does not authenticate identities, read Git, verify signatures, reserve work or change Linear. Do not invent subject revisions, passed receipts or producer IDs to satisfy it. Obtain them from real trusted records. Missing executable or policy version is a compatibility gap, not permission to bypass a gate.

Every completed stage or bounded attempt records a concise receipt:

```yaml
issue: <ID>
stage: <current stage>
tested_candidate: <commit or immutable artifact>
base_sha: <actual commit>
contract_revision: <actual hash/revision>
policy_revision: <actual revision>
toolchain: <version/source SHA/archive and SDK digests>
environment: <target, DB/runtime versions and test setup>
checks: <command, expected property, observed output, exit code, log URL>
scope: <diff and affected contracts>
outcome: passed | failed | not_run | inconclusive
limits: <unproven properties/platforms>
review: <actual independent review reference or pending>
next_action: <bounded task/owner or dependency>
```

Record research decision separately. Store raw reproduction in research/<area>/RESULTS.md or the approved evidence location. Link the tested SHA and CI run, not just the newest PR head. Documentation-only updates may preserve earlier evidence only after checking unchanged subjects/closure. Send a short Linear comment with candidate/PR, evidence, limits, next action; use a real status transition only if the exit gate and authorization hold. Do not rewrite accepted requirements merely to record progress. Do not send secrets, customer data or private issue exports to a public repository.

## 6. Diagnose and recover rather than blindly retry

An implementation defect returns to Implementation; an inadequate skeleton/contract to Modeling; an incorrect technical choice to Design; a disproven premise to Research. If the target stage is not on the accepted path, seek a versioned escalation/replan. In Review findings reopen the owning stage; already landed changes need corrective change/revert and fresh acceptance, not a pretend unmerge. Invalidate affected evidence and preserve unaffected work.

First classify infrastructure, product/implementation, contract, policy, resource and external-dependency failures. Retry only with a new hypothesis or changed relevant input, within budget. For blocked work record missing artifact, exact failure, owner, required next action and affected issues; continue independent eligible work. Needs Human is for a genuine decision or exhausted authorized recovery, not ordinary dependency waits. Resume restores the saved stage and revalidates candidate, authority, policy and evidence before continuing. If no independent reviewer or compatible compiler is available, retain the candidate and truthful stage; do not simulate a review or mark Done.

## 7. DBX architecture and research guardrails

- Traditional DB client remains useful offline and without AI. Native desktop Client+Core share one process with typed direct calls; do not introduce application HTTP/IPC/serialization. Database TLS/SSH/network is valid. Remote/browser use generated HTTP bindings to the same headless Core; browser does not ship DB drivers, server secrets or native loader.
- Use versioned Service IR and ordinary typed functions first. Prefer existing Kova facilities and mod.kova/kova build; avoid speculative syntax and unsupported annotations. Shared App SDK/UI capabilities belong upstream; DB-specific semantics remain DBX/data. Consume public installed SDK; no private imports or duplicated upstream driver.
- Preserve exact values and row/byte/lease budgets end-to-end. Distinguish statement result, transaction commit, cancellation request, cleanup and unknown effect; never blindly replay unknown writes. Use stable row identity, typed edit intents and uniform authorization. Application MCP is not UI DevTools; external agent must not self-approve.
- Trusted native plugins share host failure domain. Use stable versioned C ABI, explicit allocation/ownership, generation and drain/join before unload; reject unavailable isolation when required. Prefer measured x.script.ts profile; no assumed Node/npm compatibility or unlimited host/VM work. Reference C/JS/Python success is not product proof.
- KSD is a research hypothesis, not a proven cost advantage. Record comparable first-pass correctness, independent hidden checks, cost per verified change including design/verification/rework, escalation, contract churn, cross-lane conflicts, integration latency and long-term maintenance. Fix baseline, model/tools, task, oracle and budget; keep negative results. Use current Linear KSD research decision rather than declaring the method mandatory everywhere.

## 8. End each execution with a useful handoff

Report only observed facts: issues and stages actually advanced, PRs/candidates and files, tests passed/failed/not run, actual landing, blockers and next eligible action. Distinguish proposal, reference experiment, executable Kova proof, production implementation and release. Never promise unattended ongoing work. If more tasks remain, leave a resumable packet and evidence, not a vague status update.
