# RustySoft

RustySoft is a software directory with applications from Rustyard across categories, platform and license filters, software alternatives, and official release links. It builds a static website that Vercel can serve directly.

The checked-in catalog now contains 568 applications across 14 categories. Imported Rustyard records include repository, homepage, release, license, platform, Rust percentage, feature, keyword, and install metadata when available.

Use the bookmark button on a card or app page to save it. Open Saved to search, filter, or remove bookmarks. The list persists across tabs in the same browser profile and site. Clearing browser site data removes the list.

## Start on Windows

Install [Node.js 24](https://nodejs.org/) using the official distribution. From PowerShell, run these commands inside the project folder.

```powershell
npm.cmd run dev
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000). The development command builds an in-memory SQLite catalog, generates the static site, and starts the localhost server. Run it again after source changes. For another port, set `$env:PORT` before starting it.

### Rust server

The site is a static build, so Vercel serves it directly. If you want to run the generated site with Rust locally or on a VM, build first and run:

```powershell
npm.cmd run build
npm.cmd run start:rust
```

The dependency-free server in `rust/` handles clean URLs, static assets, security headers, `GET`/`HEAD`, and 404s. Vercel should continue using `npm run build` and `dist`; this is more reliable than deploying a long-running Rust server to Vercel.

```powershell
npm.cmd test
npm.cmd run build
```

To refresh the full Rustyard catalog locally, download the current `apps.json` export to `%TEMP%\rustyard-apps.json`, then run:

```powershell
npm.cmd run import:rustyard
npm.cmd run build
```

To run the browser suite, keep the server running and execute the following in a second terminal. Microsoft Edge is the default. Set `BROWSER_PATH` to choose another supported Chromium browser.

```powershell
npm.cmd install --no-save --package-lock=false playwright-core@1.64.1
npm.cmd run test:browser
```

## Deploy to Vercel

1. Extract the project ZIP. Import a Git repository containing these files into Vercel, or use Vercel's CLI from the extracted folder.
2. Set the project root to the directory containing `package.json` and `vercel.json`. Use the Other framework preset and Node.js 24.x. The checked-in configuration runs `npm run build` and publishes `dist`.
3. Create a Preview Deployment. Verify `/api/health.json`, `/explore`, `/software/zed`, and an unknown software URL. Check the response headers and confirm the unknown route returns 404.
4. Promote the preview after verifying those routes and reviewing the latest catalog changes.

The default build runs without secrets or an external database. The source ZIP includes everything required to build. See [Vercel project configuration](https://vercel.com/docs/project-configuration) and [supported Node.js versions](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions).

Set `SITE_URL` in the deployment environment to the final HTTPS origin, for example `https://your-domain.example`. The build then emits canonical URLs, Open Graph metadata, and `sitemap.xml`; `robots.txt` is emitted in every build.

## Refresh metadata

Copy `.env.example` to `.env` if you want to configure refreshes. Set `RUSTYSOFT_SYNC=1` to enable the refresh command. `GITHUB_TOKEN` is optional and read only by the maintenance process. Keep it in a local secret store or the scheduler's secret settings.

```powershell
npm.cmd run sync
npm.cmd run build
```

Review changes in `catalog/updates.json` and commit the snapshot to publish it with the next build. To schedule refreshes, configure Windows Task Scheduler or CI to run the sync command with the project as its working directory. Configure the scheduler to run one job at a time. A nonzero exit indicates that at least one upstream check failed. Review the job logs and the snapshot before publishing.

For operations, keep the source and verified snapshot in Git. Back up `.work/catalog.sqlite` separately if you need job and release history. Use SQLite's backup facilities or stop the local writer before copying the database. See [architecture](docs/architecture.md), [reference analysis](docs/reference-analysis.md), [data sources](docs/data-sources.md), and [quality report](docs/quality-report.md).
