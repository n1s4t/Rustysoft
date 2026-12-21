# Rustyard reference analysis

Reviewed December 18, 2026 using rendered page text and the upstream GitHub repository. Direct retrieval initially failed. Search-indexed access then returned the live route content. Counts varied between retrieved snapshots and were excluded from RustySoft.

| Feature | Observed behavior and evidence |
| --- | --- |
| Homepage | The [homepage](https://rustyard.store/) opens with a replacement-oriented hero, followed by popular swaps, the application count, category controls, and a software list. |
| Navigation | The [homepage](https://rustyard.store/) links to Apps, Replace, About, the GitHub project, and Get Rustyard. |
| Software cards | The [homepage](https://rustyard.store/) exposes linked titles, short descriptions, replacement names, GitHub stars, and some icon or initial indicators. Some rows include project status labels. |
| Categories and filters | The [homepage](https://rustyard.store/) renders All, data, development, productivity, server, social, system, and terminal buttons. Interactive combination rules and URL persistence were unverified. |
| Search | The [homepage](https://rustyard.store/) has a text field prompting for software to replace. The repository describes a WebAssembly site-search crate. Matching behavior, debounce, and keyboard shortcuts were unverified. |
| Sorting and pagination | No sort or pagination controls appeared in the rendered [homepage](https://rustyard.store/) text. Default ordering logic, any progressive loading, and client-only controls were unverified. |
| Details and compatibility | The [Zed detail page](https://rustyard.store/apps/zed/) includes description, related apps, website, source, version, stars, code-language share, last activity, platforms, and package manager names. |
| Downloads and GitHub | The [Zed detail page](https://rustyard.store/apps/zed/) links to platform- and architecture-specific GitHub downloads and to the official repository. Conditional device detection and download execution were unverified. The [Get Rustyard page](https://rustyard.store/get/) offers the desktop app separately. |
| Alternatives | The [alternatives index](https://rustyard.store/alternatives/) maps existing software to possible replacements. The [Zed detail page](https://rustyard.store/apps/zed/) labels its VS Code comparison as partial and describes extension ecosystem differences. |
| Empty and loading states | Empty-search copy appears in the retrieved [homepage](https://rustyard.store/) output. Its trigger, initial render timing, and loading-state behavior were unverified. |
| Footer | The [homepage](https://rustyard.store/) and [About page](https://rustyard.store/about/) expose project credits, contribution links, and links for AI agents. |
| Mobile, themes, accessibility | Responsive layout, theme controls, color contrast, keyboard focus order, and screen reader behavior were unverified through the rendered text. The extracted pages expose headings, buttons, and link labels. |

## Repository

The [upstream repository](https://github.com/rustyardorg/rustyard) is MIT-licensed. The [workspace manifest](https://raw.githubusercontent.com/rustyardorg/rustyard/main/Cargo.toml) lists Rust core, desktop/CLI, API, site search and project tooling crates. The repository README identifies Iced for native UI, WebAssembly for site search, a Cloudflare Worker for the remote API, and TOML manifests compiled into registry data. The Worker is excluded from the root Cargo workspace. The published homepage and repository were inspected independently. Exact deployed commit and asset parity were unverified.

RustySoft uses original branding and its own layout. Its catalog was checked against upstream software projects.
