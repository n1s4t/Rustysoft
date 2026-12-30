[![RustySoft — Rust software directory, app finder and software alternatives for Windows, macOS and Linux](docs/rustysoft-banner.png)](https://rustysoft.vercel.app/)

# RustySoft — Rust Software Directory & App Alternatives

**Discover Rust applications, open-source software alternatives, developer tools and command-line utilities for Windows, macOS and Linux.**

RustySoft is a searchable catalog of 700+ Rust-powered projects, designed to help you find software that fits your workflow. Compare applications by platform, features, license and GitHub activity, then follow publisher download links or copy available installation commands.

[**Explore the Rust software catalog**](https://rustysoft.vercel.app/explore) · [Compare app alternatives](https://rustysoft.vercel.app/alternatives) · [Install RustySoft for Windows](https://rustysoft.vercel.app/install) · [Suggest a Rust project](https://github.com/n1s4t/Rustysoft/issues/new?template=tool.yml)

## What is RustySoft?

Whether you're looking for a Rust alternative to VS Code, a faster command-line search tool, a replacement for an existing terminal utility, or a new open-source application, RustySoft brings discovery and installation information together in one directory.

- **Search Rust apps and alternatives:** Find projects by software name, purpose, feature or familiar application.
- **Compare software:** Explore supported operating systems, categories, licenses and available features.
- **Find official downloads:** Go directly to project websites, GitHub releases and installation guides.
- **Copy installation commands:** Use available WinGet, Scoop, Homebrew, Cargo and Linux package manager commands.
- **Discover new projects:** Browse recently released and popular tools, with GitHub activity and stars where available.
- **Save your favorites:** Keep a shortlist locally in your browser without creating an account.
- **Use the catalog in your own tools:** Access the public JSON search index and full software catalog.

## Browse Rust software by category

| Category | What you can discover |
| --- | --- |
| [Developer tools](https://rustysoft.vercel.app/categories/developer-tools) | Programming utilities, build tools and development workflows |
| [Code editors](https://rustysoft.vercel.app/categories/editors) | Text editors, IDE alternatives and coding environments |
| [Terminal and CLI tools](https://rustysoft.vercel.app/categories/terminal) | Command-line applications and terminal productivity |
| [Shell tools](https://rustysoft.vercel.app/categories/shell-tools) | Shell utilities, prompts, navigation and automation |
| [Terminal emulators](https://rustysoft.vercel.app/categories/terminals) | Terminal applications and command-line environments |
| [Search and file utilities](https://rustysoft.vercel.app/categories/search-files) | File finding, text search and filesystem tools |
| [System utilities](https://rustysoft.vercel.app/categories/system) | System monitoring, desktop utilities and OS tools |
| [Productivity apps](https://rustysoft.vercel.app/categories/productivity) | Everyday workflow and document tools |
| [Remote access](https://rustysoft.vercel.app/categories/remote-access) | Remote desktop and other connectivity tools |
| [Server software](https://rustysoft.vercel.app/categories/server) | Infrastructure, servers and self-hosted applications |

[View all software categories](https://rustysoft.vercel.app/categories)

### Find apps for your operating system

[Windows Rust apps](https://rustysoft.vercel.app/explore?platform=Windows) · [macOS Rust apps](https://rustysoft.vercel.app/explore?platform=macOS) · [Linux Rust apps](https://rustysoft.vercel.app/explore?platform=Linux)

## Popular Rust alternatives to everyday software

Use these examples to discover projects with similar purposes. Features, compatibility and performance vary by application.

| Existing software or command | Rust alternative | Purpose |
| --- | --- | --- |
| Visual Studio Code | [Zed](https://rustysoft.vercel.app/software/zed) | Collaborative code editing |
| Vim | [Helix](https://rustysoft.vercel.app/software/helix) | Modal text editing |
| TeamViewer | [RustDesk](https://rustysoft.vercel.app/software/rustdesk) | Remote desktop |
| Postman | [Yaak](https://rustysoft.vercel.app/software/yaak) | API testing |
| LaTeX | [Typst](https://rustysoft.vercel.app/software/typst) | Document typesetting |
| grep | [ripgrep](https://rustysoft.vercel.app/software/ripgrep) | Fast recursive text search |
| find | [fd](https://rustysoft.vercel.app/software/fd) | File and directory search |
| cat | [bat](https://rustysoft.vercel.app/software/bat) | Terminal file viewing |
| ls | [eza](https://rustysoft.vercel.app/software/eza) | Directory listings |
| pip / Poetry | [uv](https://rustysoft.vercel.app/software/uv) | Python project and package management |
| Flake8 / Black | [Ruff](https://rustysoft.vercel.app/software/ruff) | Python linting and formatting |
| Bash / Zsh | [Nushell](https://rustysoft.vercel.app/software/nushell) | Structured shell pipelines |

[Compare more software alternatives](https://rustysoft.vercel.app/alternatives)

## Install Rust apps on Windows

RustySoft provides a lightweight PowerShell command-line companion for supported WinGet packages.

**[Windows installation guide and direct download](https://rustysoft.vercel.app/install)** · [Browse supported packages](https://rustysoft.vercel.app/install#supported-apps) · [Review the installer script](https://rustysoft.vercel.app/install.ps1)

### Quick installation

After reviewing the installer source, run this command in PowerShell on Windows:

```powershell
irm https://rustysoft.vercel.app/install.ps1 | iex
```

The companion installs in your user profile, adds a launcher to your user PATH, and checks the downloaded companion against its published SHA-256 digest. A digest is not a digital signature. The bootstrap does not change PowerShell execution policy. Compatible PowerShell policy and Microsoft WinGet are required for package operations.

### Discover, install and manage supported apps

```powershell
rustysoft help
rustysoft search ripgrep
rustysoft info ripgrep
rustysoft install ripgrep
rustysoft update ripgrep
rustysoft uninstall ripgrep
```

Package operations display the exact WinGet package and ask for confirmation. Some third-party applications may need administrator permission or license acceptance.

Use `rustysoft self-uninstall` to remove the RustySoft companion. For macOS, Linux or Windows apps without companion support, use the package manager commands and publisher instructions on individual software pages.

## How to use the software catalog

1. [Search for an app](https://rustysoft.vercel.app/explore) by name, use case or an existing program.
2. Filter by category, platform, license or feature; sort by GitHub stars or recent releases.
3. Open an application to view its features, download information and available installation commands.
4. Bookmark software in your browser and revisit it from [Saved apps](https://rustysoft.vercel.app/saved).

**Keyboard shortcuts:** Press `/`, `Ctrl+K` or `Cmd+K` to focus search. On the homepage, navigate suggestions with the arrow keys and press Enter to open the selected app.

## Public Rust software catalog API

Use the read-only JSON endpoints to build your own tools, scripts and integrations.

| Endpoint | Data |
| --- | --- |
| [Search index — /api/search.json](https://rustysoft.vercel.app/api/search.json) | Searchable app records |
| [Full software catalog — /api/catalog.json](https://rustysoft.vercel.app/api/catalog.json) | Applications and categories |

Each software record includes a slug that identifies its page at `https://rustysoft.vercel.app/software/{slug}`.

```sh
curl https://rustysoft.vercel.app/api/catalog.json
```

## Contribute to RustySoft

Help grow and improve the Rust software ecosystem. Contributions are welcome from developers, maintainers and people who enjoy discovering useful tools.

- [Suggest a Rust application](https://github.com/n1s4t/Rustysoft/issues/new?template=tool.yml) that is missing from the catalog.
- [Report a broken link or inaccurate listing](https://github.com/n1s4t/Rustysoft/issues/new).
- Improve project descriptions, platform information, categories and installation instructions.
- [Browse open issues](https://github.com/n1s4t/Rustysoft/issues) or [submit a pull request](https://github.com/n1s4t/Rustysoft/pulls).

Include the project's official repository and evidence for the requested changes. Verify platform support, package identifiers and license information against publisher sources. Read [AGENTS.md](AGENTS.md) for the catalog format and contribution checks.

### Add software with the local catalog manager

After setting up the development environment below:

1. Run `npm run admin` and open [the local manager](http://127.0.0.1:3001/).
2. Paste the official GitHub repository URL and import its details.
3. Review the name, description, category, confirmed platforms and alternative software.
4. Build locally, preview the listing and run the catalog tests.
5. Review the diff to `catalog/custom.json` and submit the change for review.

The manager adds a catalog entry and upstream links. No binary upload is required.

## Run RustySoft locally

The website uses Node.js 24, a static site build, JavaScript, CSS and SQLite catalog processing. An optional Rust server can serve the generated website.

**Requirements:** Node.js 24, npm and Git.

```sh
git clone https://github.com/n1s4t/Rustysoft.git
cd Rustysoft
npm ci
npm run dev
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000).

| Command | Purpose |
| --- | --- |
| `npm run build` | Generate the website and JSON catalog into `dist/` |
| `npm start` | Serve the generated website locally |
| `npm run admin` | Open the local catalog manager |
| `npm test` | Run catalog, data and search tests |
| `npm run test:browser` | Run browser tests against the local website |
| `npm run start:rust` | Serve the built website using the optional Rust server (Rust toolchain required) |

Run browser tests in a second terminal while the site is running. The tests use Microsoft Edge by default; set `BROWSER_PATH` for another Chromium executable. The site is deployed through Vercel from reviewed changes on `main`.

## Frequently asked questions

### Is RustySoft a package manager?

RustySoft is primarily a software discovery directory. Its optional Windows companion uses WinGet for supported packages. It links to publisher releases and guides for other apps.

### Does RustySoft host application downloads?

No. Software downloads are provided by their respective publishers and package repositories. RustySoft does not host or independently verify third-party binaries. Review release notes, license terms, source authenticity and system requirements before installing.

### Is RustySoft only for developers?

No. It lists desktop applications, productivity utilities, system tools, command-line programs and developer software. Availability varies by operating system.

### Are all Rust applications faster than their alternatives?

Performance depends on the application, workload and system. Rust offers native-code performance and memory-safety features, but each project's real-world behavior should be evaluated independently.

### How often is the catalog updated?

The [catalog stats workflow](https://github.com/n1s4t/Rustysoft/actions/workflows/catalog-stats.yml) runs daily, checking repository activity, stars and stable releases in batches. Individual records may retain earlier data if a source becomes unavailable. Check the publisher repository for the latest release.

## Links

- **Official website:** [rustysoft.vercel.app](https://rustysoft.vercel.app/)
- **GitHub repository:** [n1s4t/Rustysoft](https://github.com/n1s4t/Rustysoft)
- **Software catalog:** [Explore Rust apps](https://rustysoft.vercel.app/explore)
- **Windows installer:** [Download RustySoft](https://rustysoft.vercel.app/install)
- **More public projects:** [n1s4t's GitHub repositories](https://github.com/n1s4t?tab=repositories)

If RustySoft helps you discover a useful app, consider starring the repository, sharing it with someone who would benefit, or contributing a missing project.
