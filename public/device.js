import { releaseBuilds } from './assets.js';

function detectPlatform(browser) {
  const agent = browser.userAgent;
  const platform = browser.userAgentData?.platform || browser.platform;
  if (/android/i.test(agent) || platform === 'Android') return 'Android';
  if (/iPhone|iPad|iPod/.test(agent) || platform === 'iOS' ||
      (/Mac/.test(platform) && browser.maxTouchPoints > 1)) return 'iOS';
  if (/CrOS|Windows Phone/i.test(agent)) return '';
  if (/Windows/i.test(agent) || /^Win/.test(platform)) return 'Windows';
  if (/Macintosh/.test(agent) || /^Mac/.test(platform)) return 'macOS';
  if (/Linux/.test(agent) || platform === 'Linux') return 'Linux';
  return '';
}

const panel = document.querySelector('#device');
const select = document.querySelector('#device-platform');
const download = document.querySelector('#device-download');
const downloadLabel = download.querySelector('.download-label');
const check = document.querySelector('#check-download');
const guide = document.querySelector('#device-guide');
const status = document.querySelector('#device-status');
const files = document.querySelector('.files');
const { id, project } = panel.dataset;
const detected = detectPlatform(navigator);
const available = [...select.options].some(option => option.value === detected);
const publisher = {
  zed: { Windows: 'https://zed.dev/download', macOS: 'https://zed.dev/download', Linux: 'https://zed.dev/download' },
  rustdesk: {
    Android: 'https://rustdesk.com/download',
    iOS: 'https://apps.apple.com/us/app/rustdesk-remote-desktop/id1581225015'
  }
};
let latest;
let pending = false;

function preferredBuild(links, os) {
  const cpu = os === 'macOS' ? 'Apple Silicon' : 'x64';
  const candidates = links.filter(link => link.dataset.cpu === cpu);
  const pool = candidates.length ? candidates : links;
  const installer = os === 'Windows' ? /\.msi$/i : os === 'macOS' ? /\.(dmg|pkg)$/i : /\.(appimage|deb|rpm)$/i;
  return pool.find(link => installer.test(link.href)) || pool[0];
}

function render() {
  const os = select.value;
  const device = detected ? `Detected ${detected}. ` : '';
  const listed = [...document.querySelectorAll('.binary, #direct-downloads a[data-os]')].filter(link => link.dataset.os === os);
  const build = preferredBuild(listed, os);
  const publisherUrl = publisher[id]?.[os];
  const url = publisherUrl || build?.href;
  for (const link of document.querySelectorAll('.binary')) link.classList.toggle('recommended', link.dataset.os === os);
  download.hidden = true;
  download.removeAttribute('href');
  download.removeAttribute('data-direct');
  check.hidden = true;
  guide.hidden = true;
  if (!os) {
    guide.hidden = false;
    status.textContent = device + (select.options.length === 1
      ? 'Check the project documentation for supported devices.'
      : 'Choose a listed platform to see its installation options.');
  } else if (url) {
    download.href = url;
    const isDirect = Boolean(build && !publisherUrl);
    download.toggleAttribute('data-direct', isDirect);
    downloadLabel.textContent = isDirect ? `Download ${os} ${build.dataset.cpu}` : `View downloads for ${os}`;
    download.hidden = false;
    status.textContent = device + (build && !publisherUrl ? 'This file comes directly from the publisher’s GitHub release. Other builds are listed below.' :
      os === 'iOS' ? 'Opens the App Store.' : 'Choose the build for your processor on the official download page.');
  } else if (latest) {
    guide.hidden = false;
    status.textContent = device + `No matching ${os} installer was identified in the latest release.`;
  } else {
    check.hidden = false;
    check.disabled = pending;
    check.textContent = pending ? 'Checking GitHub…' : `Find downloads for ${os}`;
    status.textContent = device + 'Checks the publisher’s latest GitHub release for a matching build.';
  }
}

download.addEventListener('click', event => {
  if (download.getAttribute('href') !== '#builds') return;
  event.preventDefault();
  files.open = true;
  files.querySelector('.recommended')?.focus();
});

check.addEventListener('click', async () => {
  pending = true;
  render();
  try {
    const response = await fetch(`https://api.github.com/repos/${project}/releases/latest`, {
      signal: AbortSignal.timeout(8000), redirect: 'error', referrerPolicy: 'no-referrer'
    });
    if (!response.ok) throw new Error('Release unavailable');
    const data = await response.json();
    const url = new URL(data.html_url);
    if (!url.href.startsWith(`https://github.com/${project}/releases/tag/`) ||
        data.draft !== false || data.prerelease !== false || !Array.isArray(data.assets)) {
      throw new Error('Invalid release');
    }
    latest = { html_url: url.href, assets: data.assets.filter(asset => typeof asset?.name === 'string') };
    const builds = releaseBuilds(latest.assets, project, data.tag_name);
    if (builds.length) {
      const list = document.createElement('div');
      list.className = 'binaries';
      for (const build of builds) {
        const link = document.createElement('a');
        link.className = 'binary';
        link.href = build.url;
        link.title = build.name;
        link.dataset.os = build.os;
        link.dataset.cpu = build.cpu;
        link.textContent = `${build.os} ${build.cpu} · ${build.format} · ${(build.size / 1048576).toFixed(1)} MiB`;
        list.append(link);
      }
      panel.after(list);
    }
    render();
    if (!download.hidden) download.focus();
  } catch {
    guide.hidden = false;
    status.textContent = 'Could not verify a download. See the project instructions or try again.';
  } finally {
    pending = false;
    check.disabled = false;
    check.textContent = 'Retry download check';
  }
});
select.value = available ? detected : '';
select.parentElement.hidden = select.options.length === 1;
select.addEventListener('change', render);
document.addEventListener('rustysoft:downloads-refreshed', render);
render();
panel.hidden = false;
