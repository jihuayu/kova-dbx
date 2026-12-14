# Development contract

This repository is a research-stage Kova application. Humans, independent agents and automated schedulers follow the same workflow.

- Work on one issue-scoped feature branch per affected repository. A lane is the integration baseline for several issues; each subagent works in an isolated worktree or candidate branch with an explicit write scope.
- Read the accepted goal, dependencies, current contract revision and baseline before editing. Keep unrelated changes out of the candidate. Do not modify shared contracts, independent acceptance tests or resource limits to make a candidate pass.
- Follow the issue's workflow profile (fast, standard, full) and its native issue status. On a design or contract defect, return to the owning stage and invalidate affected evidence. Do not treat a label, a merge, or a completed worker as proof of delivery.
- Record exact source and toolchain revisions, commands, results, candidate commit, and limits. Report unrun checks as not run. Research prototypes are not production code.
- A lane lead coordinates issue owners, resolves shared decisions and admits verified feature PRs; no role grants unrestricted repository writes. Do not auto-claim or launch work from a label alone.
- Product code uses Kova and mod.kova / kova build. The toolchain baseline and independently consumable SDK must be demonstrated before a product build can be declared supported.
- Never commit secrets, connection strings, private database contents, or private issue exports.
- See docs/WORKFLOW.md and config/workflow.json. The rules are independent of any particular agent scheduler.

## Task progression skill

Use [.agents/skills/dbx-task-progress/SKILL.md](.agents/skills/dbx-task-progress/SKILL.md) when continuing an issue or lane, planning a wave, coordinating subagents, resuming interrupted work or reviewing delivery. Load it explicitly if your executor does not discover repository skills. It is a workflow guide, not authorization or an automatic dispatcher.
