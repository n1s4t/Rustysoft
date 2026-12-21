import profiles from '../catalog/profiles.json' with { type: 'json' };
import assets from '../catalog/builds.json' with { type: 'json' };
import { releaseBuilds } from '../public/assets.js';
import { safeURL } from './catalog.mjs';

const managers = {
  winget: ['WinGet', 'winget install -e --id'],
  scoop: ['Scoop', 'scoop install'],
  homebrew: ['Homebrew', 'brew install'],
  'homebrew-cask': ['Homebrew', 'brew install --cask'],
  apt: ['APT', 'sudo apt install'],
  dnf: ['DNF', 'sudo dnf install'],
  pacman: ['pacman', 'sudo pacman -S'],
  'cargo-binstall': ['cargo-binstall', 'cargo binstall'],
  cargo: ['Cargo', 'cargo install'],
  flatpak: ['Flatpak', 'flatpak install flathub']
};

export function enrich(app) {
  const info = profiles[app.slug] || {};
  const entry = assets[app.slug];
  if (info.website && app.website === app.source) app.website = safeURL(info.website).href;
  if (info.guide) app.guide = safeURL(info.guide).href;
  if (!app.releaseUrl && info.releasePage) {
    const url = safeURL(info.releasePage);
    if (!url.href.startsWith(app.source + '/releases/tag/')) throw new Error('Release source mismatch');
    app.releaseUrl = url.href;
    app.version = url.pathname.split('/').pop();
  }
  app.license ||= info.license;
  app.kind = info.type || app.catalogKind;
  app.relations = info.relations || {};
  app.rust = info.rust ?? app.catalogRustPercent;
  app.stable = app.version || app.registryVersion || app.catalogVersion;
  app.releaseDate = app.publishedAt || (app.stable === info.release ? info.date : null)
    || (app.stable === app.registryVersion ? app.registryDate : null)
    || app.catalogReleaseDate;
  app.activity = app.updatedAt || info.updated || entry?.activity;
  const files = app.releaseAssets || (entry && entry.version === app.stable ? entry.files : []);
  app.builds = releaseBuilds(files, app.repo, app.stable).filter(build => app.platforms.includes(build.os));
  if (app.slug === 'atuin' && entry?.version === 'v18.28.0' && app.stable === '18.29.0' && !app.builds.length) {
    app.previousVersion = entry.version;
    app.builds = releaseBuilds(entry.files, app.repo, entry.version);
  }
  if (app.slug === 'atuin') app.packages['cargo-binstall'] = 'atuin';
  app.installers = [];
  for (const [key, [name, prefix]] of Object.entries(managers)) {
    const identifier = app.packages[key];
    if (!identifier || !/^[a-zA-Z0-9][\w.+@/-]*$/.test(identifier)) continue;
    const override = key === 'winget' ? app.commands.Windows : key.startsWith('homebrew') ? app.commands.macOS : null;
    const command = override || `${prefix} ${identifier}${key === 'cargo' ? ' --locked' : ''}`;
    app.installers.push({ name, command });
  }
  if (!app.installers.length && app.catalogInstall) {
    app.installers.push({ name: 'Project install', command: app.catalogInstall });
  }
}
