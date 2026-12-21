// Classify only named builds. A platform alone is insufficient evidence of CPU support.
export function releaseBuilds(assets, repo, version) {
  const builds = [];
  for (const asset of assets || []) {
    const url = asset.browser_download_url || asset.url;
    const { name, size } = asset;
    if (!name || !Number.isSafeInteger(size) || size <= 0 ||
        !/^[\w.+-]+$/.test(name) || !/^[\w.+-]+$/.test(version) ||
        url !== `https://github.com/${repo}/releases/download/${version}/${name}` ||
        /remote-server|atuin-server|apiferry-server|sccache-dist|debug|symbols|checksums|source|uninstall|\.sig\b|\.sha\d+|android|ios|freebsd/i.test(name)) continue;
    const format = name.match(/\.(tar\.gz|tar\.xz|tar\.zst|zip|exe|msi|dmg|pkg|deb|rpm|appimage)$/i)?.[1];
    if (!format) continue;
    const os = /windows|win32|win64|\.(exe|msi)$/i.test(name) ? 'Windows'
      : /darwin|macos|osx|\.dmg$/i.test(name) ? 'macOS'
      : /linux|\.(deb|rpm|appimage)$/i.test(name) ? 'Linux' : null;
    const arm = /(?:^|[-_.])(aarch64|arm64)(?:[-_.]|$)/i.test(name);
    const intel = /(?:^|[-_.])(x86_64|x86-64|amd64|x64|win64)(?:[-_.]|$)/i.test(name);
    if (!os || intel === arm) continue;
    const cpu = os === 'macOS' ? (arm ? 'Apple Silicon' : 'Intel') : (arm ? 'ARM64' : 'x64');
    builds.push({ name, url, os, cpu, size, format });
  }
  return builds;
}
