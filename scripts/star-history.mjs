import { writeFileSync, existsSync } from 'node:fs';

// Keep only the day an active star was added. Never persist user profiles.
const output = new URL('../catalog/star-history.json', import.meta.url);
async function update() {
  const repo = 'https://api.github.com/repos/n1s4t/Rustysoft';
  const headers = { Authorization: 'Bearer ' + process.env.GITHUB_TOKEN, Accept: 'application/vnd.github.star+json' };
  async function get(path) {
    const response = await fetch(repo + path, { headers, signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error('GitHub star history HTTP ' + response.status);
    return response.json();
  }
  const info = await get('');
  const days = {};
  let total = 0;
  for (let page = 1; page <= Math.ceil(info.stargazers_count / 100); page++) {
    const stars = await get('/stargazers?per_page=100&page=' + page);
    for (const { starred_at } of stars) {
      const day = new Date(starred_at).toISOString().slice(0, 10);
      days[day] = (days[day] || 0) + 1;
      total++;
    }
  }
  if (total !== info.stargazers_count) throw new Error('Star count changed while fetching history');
  const snapshot = { created: info.created_at.slice(0, 10), days, total };
  writeFileSync(output, JSON.stringify(snapshot, null, 2) + '\n');
  console.log('Aggregated ' + total + ' stars');
}

try {
  await update();
} catch (error) {
  if (!existsSync(output)) throw error;
  console.warn('Keeping previous star history.', error.message);
}
