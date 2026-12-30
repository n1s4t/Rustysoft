[![RustySoft — discover Rust apps and software alternatives](docs/rustysoft-banner.png)](https://rustysoft.vercel.app/)

# RustySoft · Rust apps and software alternatives

Find Rust-powered desktop apps, developer tools, and command-line utilities for **Windows, macOS, and Linux**. Search for a program you already use, compare alternatives, and go straight to the project's official installation instructions.

**[Explore 765 apps](https://rustysoft.vercel.app/explore)** · [Browse categories](https://rustysoft.vercel.app/categories) · [Compare alternatives](https://rustysoft.vercel.app/alternatives) · [Saved apps](https://rustysoft.vercel.app/saved) · **[Suggest a tool](https://github.com/n1s4t/Rustysoft/issues/new?template=tool.yml)**

## RustySoft for Windows

[Installation instructions and direct download](https://rustysoft.vercel.app/install). Review [the installer](https://rustysoft.vercel.app/install.ps1) before running:

```powershell
irm https://rustysoft.vercel.app/install.ps1 | iex
```

The PowerShell companion uses WinGet for supported packages. Run `rustysoft help` for commands. It does not change execution policy or silently install third-party software.

## What do you use today?

| I use… | I want to… | Try this Rust app |
| --- | --- | --- |
| [VS Code](https://rustysoft.vercel.app/explore?q=vscode) | Edit code and collaborate in real time | [Zed](https://rustysoft.vercel.app/software/zed) |
| [TeamViewer](https://rustysoft.vercel.app/explore?q=TeamViewer) | Access another computer remotely | [RustDesk](https://rustysoft.vercel.app/software/rustdesk) |
| [Postman](https://rustysoft.vercel.app/explore?q=Postman) | Send requests and test APIs | [Yaak](https://rustysoft.vercel.app/software/yaak) |
| [LaTeX](https://rustysoft.vercel.app/explore?q=LaTeX) | Typeset papers and technical documents | [Typst](https://rustysoft.vercel.app/software/typst) |

Select a familiar program to see matching alternatives, or open a Rust app to check its features and supported platforms.

## Find your next tool

**Browse by platform**　[🪟 Windows](https://rustysoft.vercel.app/explore?platform=Windows) · [🍎 macOS](https://rustysoft.vercel.app/explore?platform=macOS) · [🐧 Linux](https://rustysoft.vercel.app/explore?platform=Linux)

1. **Search** by app name, feature, or task. Try [remote desktop](https://rustysoft.vercel.app/explore?q=remote+desktop) or [code editor](https://rustysoft.vercel.app/explore?q=code+editor). Search handles small typos.
2. **Narrow the results** by category, platform, license, or feature. Sort by GitHub stars or recent updates, then copy the URL to share your filters.
3. **Save a shortlist** with the bookmark button. Saved apps stay in your current browser profile, sync across its tabs, and disappear if you clear site data.

> [!TIP]
> Press <kbd>/</kbd>, <kbd>Ctrl</kbd> + <kbd>K</kbd>, or <kbd>⌘</kbd> + <kbd>K</kbd> to focus search. On the homepage, use <kbd>↑</kbd> and <kbd>↓</kbd> to select a suggestion, then press <kbd>Enter</kbd> to open it.

## How current are GitHub stars?

The header checks the RustySoft repository on page load and caches a successful count for 15 minutes in the current tab. [Refresh catalog stats](https://github.com/n1s4t/Rustysoft/actions/workflows/catalog-stats.yml) is scheduled daily at 04:17 UTC. It checks public repository stars, push dates, and stable releases in batches. Unavailable repositories keep their last known data. Changes go through a build and tests before publication. Open the upstream repository for live counts.

## Before you install

RustySoft links to official project websites, repositories, and downloads. The directory doesn't host or proxy app binaries. Listings may be incomplete or out of date, so check the project's current release, license, and system requirements. RustySoft doesn't independently verify upstream checksums.

## Add a Rust tool

| Who | Start here | Result |
| --- | --- | --- |
| Anyone with GitHub | [Suggest a tool](https://github.com/n1s4t/Rustysoft/issues/new?template=tool.yml) with its official repository URL | A public issue for review |
| Maintainer | Run `npm run admin` after [local setup](#run-rustysoft-locally) | A local listing ready to preview |
| AI assistant | Read [AGENTS.md](AGENTS.md) and the [catalog guide](https://rustysoft.vercel.app/llms.txt) | A proposed catalog change |

### Import from GitHub

1. Run `npm run admin` and open the [local manager](http://127.0.0.1:3001/).
2. Paste the official GitHub repository URL and select **Import**.
3. Review the name, description, and category. Select confirmed platforms and add search terms or alternatives if relevant.
4. Select **Build locally**. With `npm start` running in another terminal, open the preview link.
5. Run `npm test` and review `git diff -- catalog/custom.json`. Merge the reviewed change into `main` to publish through Vercel.

The manager runs on your computer. It adds a directory entry with upstream links. No installer upload is needed.

### Read the catalog as JSON

- [Search index](https://rustysoft.vercel.app/api/search.json) returns an array of searchable app records.
- [Full catalog](https://rustysoft.vercel.app/api/catalog.json) returns an object with `apps` and `categories`.

Both files are public and read-only. Use the app's `slug` to link to `/software/{slug}`.

## Run RustySoft locally

Use **Node.js 24** and npm.

```sh
git clone https://github.com/n1s4t/Rustysoft.git
cd Rustysoft
npm ci
npm run dev
```

Open [localhost on port 3000](http://127.0.0.1:3000/). The development command builds the catalog and starts the local server.

<details>
<summary>Build and test commands</summary>

| Command | What it does |
| --- | --- |
| `npm run build` | Generate the static site and search index in `dist/`. |
| `npm test` | Check catalog data, search ranking, and sync behavior. |
| `npm run test:browser` | Test navigation, search, bookmarks, and responsive layouts against the running local site. |

Run browser tests in a second terminal. They use Microsoft Edge by default. Set `BROWSER_PATH` to a Chromium-based browser executable to use another installation.

</details>

## Help improve a listing

[Report a broken link or incorrect listing](https://github.com/n1s4t/Rustysoft/issues/new). Include the RustySoft page, what needs correcting, and a link to the official source if you have one.

