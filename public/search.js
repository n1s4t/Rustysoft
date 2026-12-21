export function searchCatalog(apps, { q = '', category = '', platform = '', license = '', sort = 'az' } = {}) {
  const terms = q.slice(0, 100).toLowerCase().trim().split(/\s+/).filter(Boolean);
  const byName = (a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' });
  const found = apps.filter(app => {
    if ((category && app.category !== category) || (platform && !app.platforms.includes(platform)) ||
        (license && app.license !== license)) return false;
    const names = [app.name, ...app.tags, ...(app.replaces || [])].join(' ').toLowerCase();
    const text = [names, app.description, app.categoryName, app.githubLanguage].join(' ').toLowerCase();
    const aliases = [app.name, ...app.tags, ...(app.replaces || [])].map(name => name.toLowerCase().replace(/[ .-]/g, ''));
    return terms.every(term => text.includes(term) || aliases.includes(term));
  });
  return found.sort((a, b) => {
    if (sort === 'stars') return ((b.stars ?? -1) - (a.stars ?? -1)) || byName(a, b);
    if (sort === 'recent') return (b.updatedAt || '').localeCompare(a.updatedAt || '') || byName(a, b);
    return byName(a, b);
  });
}
