# RustySoft production-readiness audit

**Audit date:** 2026-12-21  
**Health score:** 91/100  
**Deployment status:** Ready for a Vercel preview deployment after setting `SITE_URL` to the real production origin.

## Scope

- 596 generated routes inspected: public pages, 569 software pages, 14 category pages, APIs, SEO files, and an invalid route.
- 569 catalog records structurally validated.
- Every generated `/software/<slug>` page now uses the shared upgraded detail template.
- Homepage, explore/catalog, alternatives, agents, saved, categories, detail pages, legal pages, and 404 behavior exercised.
- Responsive checks run at 1920, 1440, 1280, 1024, 768, 390, and 320 pixels.

## Completed fixes

- Rebuilt the homepage as a compact catalog-first interface with `The catalog, filtered your way.` hierarchy.
- Added instant search across names, replacement software, descriptions, tags, and catalog keywords.
- Added platform segmentation, dynamic category counts, feature filtering, suggested/name/stars/recent sorting, clear state, URL persistence, and browser back/forward restoration.
- Increased the initial result batch to 24 and retained load-more behavior.
- Fixed 320px overflow caused by the platform selector.
- Added official download provenance messaging and release links on detail pages; RustySoft does not proxy binaries.
- Upgraded every software page with Overview, Download and install, Replaces, Features, Download sources, App details, and Support and FAQ sections. Optional sections stay hidden when no sourced data exists.
- Added grouped official build cards, exact release-asset tables, OS/architecture labels where classification is known, and explicit non-verification wording for upstream digests.
- Added GitHub avatar fallbacks and lettermark fallbacks for missing/broken logos.
- Added canonical, description, Open Graph, theme-color, `robots.txt`, and optional generated `sitemap.xml` support.
- Added the missing `playwright-core` dev dependency so clean installs can run browser tests.
- Kept CSP, `nosniff`, referrer, permissions, and API cache headers in Vercel configuration.

## Verification

| Check | Result |
|---|---|
| `npm run build` | Pass — 569 apps, 14 categories |
| `npm test` | Pass — 7/7 |
| `npm run test:browser` | Pass — 10/10 |
| Clean `npm ci --ignore-scripts` | Pass |
| `npm audit --omit=dev` | 0 vulnerabilities |
| Rust server compile | Pass |
| Representative GitHub refresh | Pass — frame-rust, alacritty, and alter-zero |
| Full refresh attempt | 15 repositories refreshed; 1 reached rate limit; 553 remain queued |
| Invalid software route | 404 |
| Security headers | Present |
| Responsive overflow | Pass at all seven target widths |
| Local performance equivalent | DCL ~42ms, load ~47ms, 12 resources, ~52KB transfer |

## Data audit findings

The catalog schema and generated links are valid and unique. All checked repository and website links use HTTPS. The data audit did **not** invent missing metadata or download URLs.

Some records still require live upstream verification before being described as complete: 35 lack a license, 46 lack platform metadata, 495 lack a static release URL, 478 lack verified build records, 122 lack installers, and 461 lack recent activity metadata. These are data-quality follow-ups, not fabricated values. Many projects use the GitHub avatar or a lettermark because an official logo asset was not available in the source data.

## Remaining limitations

1. A curated SEO-specific skill was not available in the installed skill catalog; SEO was implemented directly in the generator and verified in the output.
2. Lighthouse is not installed in this environment, so the reported timing is a local Playwright equivalent, not a Lighthouse score.
3. Set `SITE_URL=https://your-real-domain.example` in Vercel to enable correct canonical URLs and sitemap locations. The placeholder `https://rustysoft.example` was used only for local generation checks.
4. The 569 records were structurally audited. The resumable GitHub refresh completed 15 unique repositories in this run; `anora` was the first rate-limited entry, and the remaining 553 catalog repositories remain queued for a token-authenticated continuation.
5. Vercel deployment itself was not triggered from this environment.

## Deployment

Vercel can host the current site as a static Node build:

```text
Build command: npm run build
Output directory: dist
Environment variable: SITE_URL=https://your-domain.example
```

The optional Rust server is suitable for local/self-hosted use, but Vercel should use the generated `dist` output for this project.

## Resumable refresh

Run `GITHUB_TOKEN=... npm run refresh:github -- --limit=569` (or use `node scripts/refresh-github.mjs --limit=569` on Windows). Results are cached in `catalog/.github-cache/` and state is written to `catalog/github-refresh.json`; rerunning resumes from the cached state and preserves last-known-good values when a request fails.

## Modified areas

- `src/views.mjs`, `src/build.mjs`, `src/serve.mjs`
- `public/client.js`, `public/search.js`, `public/studio.css`
- `tests/browser.test.mjs`
- `package.json`, `package-lock.json`, `vercel.json`, `README.md`
- `rust/src/main.rs`, `rust/Cargo.toml`
- `scripts/import-rustyard.mjs`, `catalog/custom.json`
- `scripts/refresh-github.mjs`, `catalog/github-refresh.json`, `catalog/.github-cache/`

