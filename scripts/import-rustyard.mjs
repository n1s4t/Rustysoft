import { readFile, writeFile, rename } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const endpoint = 'https://rustyard.store/api/v1/apps.json';
const aliases = new Map([
  ['ryanduguid/accounting-review-pipeline', 'ryanduguid/MonthEndgame'],
  ['moonrepo/proto', 'titon/proto'],
  ['ncholis/oxcage', 'oxcorp-id/oxcage'],
  ['ncholis/oxmap-mcp', 'oxcorp-id/oxmap-mcp'],
  ['ncholis/oxsweep', 'oxcorp-id/oxsweep'],
  ['grapedjuice/ytm-rs', 'grapedjuice/aeri'],
  ['salihefetosunbayraktar/twinkle-rs', 'SalihEfeTosunBayraktar/RustyTwinkles']
]);
const unique = list => [...new Set(list)];
const strings = list => unique((list || []).filter(value => typeof value === 'string').map(value => value.trim()).filter(Boolean));

export function missingApps(remote, existing) {
  const seen = new Set(existing.map(row => row.repo.toLowerCase()));
  const slugs = new Set(existing.map(row => row.id));
  const additions = [];
  for (const item of remote.items) {
    const match = /^https:\/\/github\.com\/([\w.-]+\/[\w.-]+)\/?$/i.exec(item.repository);
    if (!match) throw new Error('Review repository for ' + item.id);
    const raw = match[1].replace(/\.git$/i, '');
    const repo = aliases.get(raw.toLowerCase()) || raw;
    if (seen.has(repo.toLowerCase())) continue;
    if (!/^[a-z0-9]+(?:[-_][a-z0-9]+)*$/.test(item.id) || slugs.has(item.id)) throw new Error('Review ID ' + item.id);
    const category = item.category || 'utilities';
    if (!/^[a-z]+(?:-[a-z]+)*$/.test(category) || !item.description?.trim()) throw new Error('Review metadata for ' + item.id);
    const kind = item.kind !== 'application' ? item.kind :
      item.gui === true ? 'Desktop' :
      category === 'terminal' || /\b(?:CLI|TUI|terminal|command.line)\b/i.test(item.description) ? 'Terminal' : 'application';
    additions.push({
      id: item.id, name: item.name || item.id, repo,
      description: item.description.trim(), category,
      platforms: strings(item.platforms).filter(os => ['windows', 'macos', 'linux'].includes(os)),
      replaces: strings((item.replaces || []).map(value => typeof value === 'string' ? value : value?.name)),
      license: item.license || null,
      stars: Number.isSafeInteger(item.stars) && item.stars >= 0 ? item.stars : null,
      latestVersion: item.latest_version || null, releasedAt: item.released_at || null,
      kind, rustPercent: item.rust_percent ?? null,
      features: item.features || [], keywords: strings(item.keywords),
      ...(item.unofficial ? { unofficial: item.unofficial } : {}),
      ...(item.advisories?.length ? { reportedAdvisories: true } : {}),
      source: 'https://rustyard.store/apps/' + item.id + '/',
      retrievedAt: remote.generated_at
    });
    seen.add(repo.toLowerCase());
    slugs.add(item.id);
  }
  return additions;
}

async function run() {
  const args = process.argv.slice(2);
  const file = args.find(arg => !arg.startsWith('--'));
  const json = async path => JSON.parse(await readFile(path, 'utf8'));
  const remote = file ? await json(file) : await fetch(endpoint, { signal: AbortSignal.timeout(30000) }).then(response => {
    if (!response.ok) throw new Error('Rustyard returned ' + response.status);
    return response.json();
  });
  const registry = await json('catalog/registry.json');
  const target = 'catalog/custom.json';
  const custom = await json(target);
  const additions = missingApps(remote, [...registry.items, ...custom]);
  console.log(remote.items.length + ' source records, ' + additions.length + ' missing projects.');
  if (!args.includes('--write') || !additions.length) return;
  const temp = target + '.' + process.pid + '.tmp';
  await writeFile(temp, JSON.stringify([...custom, ...additions], null, 2) + '\n');
  await rename(temp, target);
  console.log('Appended ' + additions.length + ' listings.');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await run();
