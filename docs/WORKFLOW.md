# Issue and lane workflow (pilot v0.1)

## Roles and ownership

The issue is the delivery unit; the lane is the integration unit; a milestone is a product acceptance unit. Humans and agents may replace each other without losing the issue branch or accepted evidence. A lane lead may coordinate multiple issue owners; issue owners may split isolated implementation work items. Assign exclusive write scopes, and serialize changes to shared refs. Ownership and execution leases are separate from the issue status.

## Profiles

All paths start with triage/planning and Ready when the first applicable action is admissible. Fast: Implementation → Verification → In Review. Standard adds Design. Full adds Research, Design and Modeling. Review is required before landing. The applicable final gate may be In Lane then Done, or direct Done after the declared final delivery. Research-only or design-only work can stop after its declared deliverable is independently accepted; it need not fabricate code or a PR. Escalate a profile when newly discovered risk requires stronger gates. Never use a downgrade to evade a required check.

## Gates

| Stage | Exit evidence |
| --- | --- |
| Research | Reproducible observations, decisions and unresolved assumptions |
| Design | Accepted semantics, scope, boundaries, design review |
| Modeling | Checkable skeleton, contract revision, write scope and independent oracle |
| Implementation | Candidate commit and scope/contract checks |
| Verification | Required checks bound to the candidate and environment |
| In Review | Independent review of the final candidate |
| In Lane | Actual landing evidence for the specified target |
| Done | The issue's declared acceptance and delivery evidence |

Needs Human preserves the previous stage, candidate, and decision request. Resume is a request to recover that stage after validating authority, baseline and evidence. Implementation failures return to Implementation; invalid contracts return to Modeling; architecture or assumption failures return to Design or Research. Preserve unaffected artifacts and revalidate affected receipts. Keep legacy In Progress during migration; no automatic dispatch is enabled by this repository.

## Git topology

An issue branch is created on first actual write from its assigned lane. Use feature/ISSUE-ID or the repository's accepted naming convention and record the mapping. Subagent candidates merge into the issue branch after scope and evidence checks. Feature PRs target their lane. Lane PRs target lane/dbx-integration; integration PRs target main after milestone acceptance. Use fixed contract artifacts or an accepted shared integration baseline for cross-lane dependencies. Do not indiscriminately merge lanes into each other. A skeleton with unimplemented behavior must not enter a runnable lane unless the baseline explicitly allows and checks that form.

## Receipts and dependencies

A dependency may require a frozen contract, a verified implementation, a landed lane artifact, or a released version. Check the actual artifact/revision, consumer baseline, target ref and evidence, not merely the producer's status. A receipt binds issue, repository, candidate and base commits, contract and policy revisions, toolchain, test commands/results, and applicable review and integration evidence. Missing and stale evidence are not passing evidence. Record evidence without private or sensitive material.

The JSON configuration describes the proposed rules; it does not enforce transitions in Linear or GitHub by itself. Use a compatible validator and repository protections before enabling automatic dispatch or merging. These files bootstrap engineering governance only; the Kova compiler and product remain unverified.
