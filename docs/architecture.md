# Architecture

## Stack

RustySoft uses Node.js 24, standard JavaScript modules, semantic HTML, CSS, and SQLite through Node's built-in `node:sqlite`. Vercel serves prebuilt files. This architecture fits a public read-only catalog with a separate write job. The Windows sandbox could not fetch Next.js or its dependencies. A Rust API and PostgreSQL would introduce a second deployed process and a managed database, so they were deferred until the catalog needs runtime writes or server-side search across a much larger dataset.

## Components

| Path | Responsibility |
| --- | --- |
| `catalog/seed.json` | Curated seed data with one official source and release URL per application |
| `src/catalog.mjs` | Normalized schema, validation, idempotent imports, and queries |
| `src/sync.mjs` | Opt-in GitHub REST refresh, validation, stale-record handling, and snapshot export |
| `src/build.mjs` | Imports catalog data, renders routes, and emits public JSON |
| `src/views.mjs` | Accessible HTML templates with escaped data |
| `public/` | Styles, browser-side filtering and visual assets |
| `src/serve.mjs` | Loopback preview server with the same baseline headers as Vercel |
| `tests/` | Catalog, security, synchronization, and browser checks |

Public outputs include the catalog at `/api/catalog.json` and a deployment smoke check at `/api/health.json`. Vercel can cache and serve the immutable deployment as static assets. Explore pre-renders nine cards and imports the search and card modules alongside a compact search index. Additional cards are constructed on demand. Category pages provide access to the complete static catalog if search data fails to load. Interactive loading is represented through `aria-busy`. The current UI has no separate skeleton component.

The build uses a fresh in-memory database populated from catalog/registry.json and catalog/seed.json. The sync job keeps its history in .work/catalog.sqlite and exports updates for the next build.

## Persistence and operations

SQLite separates applications, categories, platforms, tags and joins, alternatives, GitHub metadata, releases, data sources, verification history, and job history. The initial schema is created with guarded statements and foreign keys. Unique slug and case-insensitive repository indexes prevent duplicate identity. Seed import and per-record upstream updates run in transactions. Future schema changes should use versioned migrations, verified against a backup of the existing database.

Successful refreshes replace only GitHub-backed values after validating origin, repository identity, and the release payload. Failed checks preserve the previous release and metadata and record a sanitized error. The job makes serial requests, retries transient failures with capped exponential backoff, stops on rate limits, and stops after three consecutive failures. Platform and license assertions are curated and require human review before changing. The job snapshot can be reviewed before a build publishes it.

For deployments, monitor `/api/health.json` and a known details route. Alert on sync job failures and report stale listings to the maintainer. Restore by redeploying the last good Vercel deployment or rebuilding from the last verified Git revision. Back up the local SQLite file if historical verification records are important.
