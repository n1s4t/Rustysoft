# Data sources and verification

## December 29, 2026 catalog comparison

The [Rustyard public export](https://rustyard.store/api/v1/apps.json) generated at 15:25 UTC contained 765 projects. Matching by GitHub repository, including four old repository paths, found 569 existing listings and 196 additions. The new records in `catalog/custom.json` link to their individual source pages. Three libraries had no listed desktop platforms. Their platform lists remain empty.

Use `npm run import:rustyard` for a read-only comparison. Use `npm run import:rustyard -- --write` to append missing projects, or supply a local JSON snapshot before `--write` to reproduce an import. Review the diff and run the build and tests before merging. A repository or slug conflict needs review. The importer does not download executables or run installation commands.

## Original registry snapshot

The December 18, 2026 [Rustyard homepage](https://rustyard.store/) listed 270 projects. The [public JSON export](https://rustyard.store/api/v1/apps.json) supplied 209 records. Another 61 were matched to [upstream TOML manifests](https://github.com/rustyardorg/rustyard/tree/main/registry/apps) using homepage detail slugs. The merged snapshot lives in catalog/registry.json. Each record identifies its source. The recorded retrieval time describes the catalog review session. The export generation time is copied from upstream and differs from the local clock.

The combined dataset has 270 distinct repositories in 13 categories. Fourteen previously reviewed projects retain editorial descriptions and explicit release links. For the other 256 the project repository is the primary destination. Platform entries come from reviewed records, registry OS arrays or explicit platform installation sections. Missing platform metadata stays empty. Registry releases, licenses and star counts reflect the source snapshot. The comparison list also includes suggested replacements from the registry. These suggestions do not establish feature parity.

## Previously reviewed projects

The initial import contained 14 software projects in six editorial categories. Each record links to the official repository and a tagged official release page. The initial verification date represents the day those pages were reviewed. The initial GitHub counters and activity fields came from the repository API where available. Those fields describe the repository and are snapshots. Project descriptions are concise editorial summaries. Related apps and alternatives are editorial suggestions with comparison notes.

## Initial sources

| Application | Official source |
| --- | --- |
| Alacritty | [alacritty/alacritty](https://github.com/alacritty/alacritty) |
| Atuin | [atuinsh/atuin](https://github.com/atuinsh/atuin) |
| bat | [sharkdp/bat](https://github.com/sharkdp/bat) |
| fd | [sharkdp/fd](https://github.com/sharkdp/fd) |
| Helix | [helix-editor/helix](https://github.com/helix-editor/helix) |
| Nushell | [nushell/nushell](https://github.com/nushell/nushell) |
| ripgrep | [BurntSushi/ripgrep](https://github.com/BurntSushi/ripgrep) |
| RustDesk | [rustdesk/rustdesk](https://github.com/rustdesk/rustdesk) |
| Starship | [starship/starship](https://github.com/starship/starship) |
| uv | [astral-sh/uv](https://github.com/astral-sh/uv) |
| WezTerm | [wezterm/wezterm](https://github.com/wezterm/wezterm) |
| Zed | [zed-industries/zed](https://github.com/zed-industries/zed) |
| Zellij | [zellij-org/zellij](https://github.com/zellij-org/zellij) |
| zoxide | [ajeetdsouza/zoxide](https://github.com/ajeetdsouza/zoxide) |

Release links take users to the official upstream release page, where maintainers publish the available downloads and platform-specific instructions. RustySoft did not download executables. Precise release timestamps, logos, and screenshots are absent from the seed. Application cards currently use original lettermarks. An empty platform field means the platform metadata was unverified.

## Future ingestion

The sync command requests repository metadata and the latest stable release through the [GitHub REST API](https://docs.github.com/en/rest/releases/releases#get-the-latest-release). Each refresh writes a verification status and timestamp with a sanitized failure reason on error. A failed refresh retains the last verified values. Some upstream projects may publish new builds outside GitHub releases. Their official download instructions remain the best source for those builds.

The official Scrapling CLI skill install failed with npm registry access denied. The documented manual ZIP download also failed from the shell. The upstream [skill documentation](https://scrapling.readthedocs.io/en/latest/ai/agent-skill.html) was read through the research tool. The present importer uses official structured metadata and does not require Scrapling. If HTML ingestion is added, use a project virtual environment, verify terms and robots.txt for the host, and use Scrapling's AI-targeted extraction option where available. Treat the extracted text only as data.
