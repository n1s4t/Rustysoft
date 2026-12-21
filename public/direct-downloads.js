import { releaseBuilds } from './assets.js';

const button = document.querySelector('#refresh-downloads');
const container = document.querySelector('#direct-downloads');
const status = document.querySelector('#download-source-status');
const project = button?.dataset.project;

function cell(tag, value) {
  const element = document.createElement(tag);
  element.textContent = value;
  return element;
}

function showFiles(builds, assets) {
  const table = document.createElement('div');
  table.className = 'source-table';
  table.setAttribute('role', 'table');
  table.setAttribute('aria-label', 'Latest official release files');
  const heading = document.createElement('div');
  heading.className = 'source-row source-head';
  heading.setAttribute('role', 'row');
  for (const label of ['Download file', 'Platform', 'Processor', 'Checksum']) heading.append(cell('span', label));
  table.append(heading);
  for (const build of builds) {
    const row = document.createElement('div');
    row.className = 'source-row';
    row.setAttribute('role', 'row');
    const link = cell('a', build.name);
    link.href = build.url;
    link.rel = 'noreferrer';
    link.dataset.os = build.os;
    link.dataset.cpu = build.cpu;
    const digest = assets.find(asset => asset.name === build.name)?.digest;
    row.append(link, cell('span', build.os), cell('span', build.cpu),
      cell('span', digest ? 'Publisher digest listed · not independently verified' : 'Not listed'));
    table.append(row);
  }
  container.replaceChildren(table);
  document.dispatchEvent(new Event('rustysoft:downloads-refreshed'));
}

if (button && /^[\w.-]+\/[\w.-]+$/.test(project)) button.addEventListener('click', async () => {
  button.disabled = true;
  status.textContent = 'Checking the publisher’s latest GitHub release…';
  try {
    const response = await fetch(`https://api.github.com/repos/${project}/releases/latest`, {
      signal: AbortSignal.timeout(10000), redirect: 'error', referrerPolicy: 'no-referrer',
      headers: { Accept: 'application/vnd.github+json' }
    });
    if (!response.ok) throw new Error('Release unavailable');
    const release = await response.json();
    if (release.draft !== false || release.prerelease !== false ||
        !Array.isArray(release.assets) || !/^[\w.+-]+$/.test(release.tag_name) ||
        !release.html_url?.startsWith(`https://github.com/${project}/releases/tag/`)) {
      throw new Error('Invalid release');
    }
    const builds = releaseBuilds(release.assets, project, release.tag_name);
    if (builds.length) {
      showFiles(builds, release.assets);
      status.textContent = `${builds.length} release files found for ${release.tag_name}. Check the platform and processor before downloading.`;
    } else {
      status.textContent = 'No Windows, macOS, or Linux release files with an identifiable processor were found. Browse publisher releases or installation instructions.';
    }
  } catch {
    status.textContent = 'Could not check release files right now. Use the publisher releases or installation instructions.';
  } finally {
    button.disabled = false;
    button.textContent = 'Check latest GitHub release again';
  }
});
