import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { root, seed } from '../src/catalog.mjs';
import { releaseBuilds } from '../public/assets.js';
import builds from '../catalog/builds.json' with { type: 'json' };
import refreshData from '../catalog/github-refresh.json' with { type: 'json' };

// Only persist numeric counts, activity dates and public release metadata.
export function statsFor(repo, row, previous = {}) {
  if (!row || row.isPrivate || row.nameWithOwner?.toLowerCase() !== repo.toLowerCase() ||
      !Number.isSafeInteger(row.stargazerCount) || row.stargazerCount < 0) return null;
  const data = { stars: row.stargazerCount };
  if (Number.isFinite(Date.parse(row.pushedAt))) data.pushedAt = row.pushedAt;
  const release = row.latestRelease;
  if (previous.release) data.release = previous.release;
  if (release && !release.isDraft && !release.isPrerelease &&
      Number.isFinite(Date.parse(release.publishedAt)) && /^[\w.+-]{1,100}$/.test(release.tagName) &&
      release.url === 'https://github.com/' + row.nameWithOwner + '/releases/tag/' + release.tagName) {
    data.release = { tag: release.tagName, date: release.publishedAt, url: release.url };
    if (release.releaseAssets?.nodes) {
      const files = release.releaseAssets.nodes.filter(Boolean);
      data.release.files = releaseBuilds(files, repo, release.tagName).map(({ name, size, url }) => ({ name, size, url }));
    }
  }
  return data;
}

async function refresh() {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error('GITHUB_TOKEN is required for a catalog refresh');
  const file = new URL('catalog/stats.json', root);
  const previous = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
  const next = {};
  let updated = 0;
  for (let offset = 0; offset < seed.length; offset += 20) {
    const batch = seed.slice(offset, offset + 20);
    const fields = batch.map(({ repo, slug }, i) => {
      const [owner, name] = repo.split('/');
      const files = builds[slug] || refreshData.entries[slug]?.release?.assets?.length
        ? 'releaseAssets(first: 60) { nodes { name size url: downloadUrl } }' : '';
      return `r${i}:repository(owner:${JSON.stringify(owner)},name:${JSON.stringify(name)}) {
        nameWithOwner isPrivate stargazerCount pushedAt
        latestRelease { tagName publishedAt url isDraft isPrerelease ${files} }
      }`;
    });
    const response = await fetch('https://api.github.com/graphql', {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(45000),
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: 'query { ' + fields.join('\n') + ' }' })
    });
    if (!response.ok) throw new Error('GitHub HTTP ' + response.status);
    const { data, errors } = await response.json();
    if (!data) throw new Error(errors?.[0]?.message || 'Missing GitHub response');
    batch.forEach(({ repo }, i) => {
      const stats = statsFor(repo, data['r' + i], previous[repo]);
      if (stats) updated++;
      else console.warn('Keeping prior data for ' + repo);
      if (stats || previous[repo]) next[repo] = stats || previous[repo];
    });
  }
  console.log(`Refreshed ${updated} of ${seed.length} repositories`);
  if (updated < seed.length * 0.9) throw new Error('Too many missing repositories. Keeping existing snapshot.');
  writeFileSync(file, JSON.stringify(next, null, 2) + '\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await refresh();
