# Kova DBX

A native database workbench built with Kova and Kova UI.

The project is in its research and architecture phase. The intended product supports traditional database workflows without an AI model, plus application MCP tools and native / JavaScript / TypeScript extensions.

## Architecture

- Native desktop: client and service core share one process. Typed application calls bind directly to service functions.
- Remote native and browser clients: the same service contract generates HTTP client and server bindings.
- Headless server: the service core runs independently of rendering and windowing.
- Database drivers and database-specific behavior remain outside Kova UI.
- Build definition: `mod.kova`, orchestrated by `kova build`. The exact compiler/SDK compatibility baseline must be established before claiming a buildable product.

## Development

The pilot uses issue-scoped feature branches and integration lanes. See `AGENTS.md`, `docs/WORKFLOW.md`, and `config/workflow.json` for the shared rules.

The initial research validates the toolchain, service bindings, database data flow, application MCP, native ABI and script runtime. A research result is not a production implementation or a release.

No product binaries, production ABI, benchmark results, or supported database/platform matrix are claimed at initialization.
