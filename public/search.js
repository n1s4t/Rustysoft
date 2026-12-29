const normalize = value => String(value ?? '')
  .normalize('NFKD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, ' ')
  .trim();

const compact = value => normalize(value).replace(/\s/g, '');
const tokens = value => normalize(value).split(/\s+/).filter(Boolean);
const byName = (a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' });

function editDistance(left, right) {
  if (left === right) return 0;
  if (!left || !right) return Math.max(left.length, right.length);
  const row = Array.from({ length: right.length + 1 }, (_, index) => index);
  for (let i = 1; i <= left.length; i++) {
    let diagonal = row[0];
    row[0] = i;
    for (let j = 1; j <= right.length; j++) {
      const above = row[j];
      row[j] = left[i - 1] === right[j - 1]
        ? diagonal
        : Math.min(diagonal + 1, row[j] + 1, row[j - 1] + 1);
      diagonal = above;
    }
  }
  return row[right.length];
}

const indexByApp = new WeakMap();
function searchable(app) {
  if (indexByApp.has(app)) return indexByApp.get(app);
  const fields = {
    name: normalize(app.name),
    replacements: normalize((app.replaces || []).join(' ')),
    tags: normalize((app.tags || []).join(' ')),
    keywords: normalize((app.catalogKeywords || []).join(' ')),
    description: normalize(app.description),
    context: normalize([app.categoryName, app.githubLanguage, ...(app.platforms || []), app.license].join(' '))
  };
  const values = Object.values(fields);
  const index = { ...fields, joined: values.map(compact), words: [...new Set(values.flatMap(tokens))] };
  indexByApp.set(app, index);
  return index;
}

function scoreQuery(app, compactQuery, queryTokens) {
  const fields = searchable(app);
  if (!queryTokens.length) return 0;
  const nameCompact = compact(fields.name);
  let score = 0;
  for (const term of queryTokens) {
    const compactTerm = compact(term);
    const exactName = nameCompact === compactTerm;
    const nameMatch = fields.name.includes(term) || nameCompact.includes(compactTerm);
    const replacementMatch = fields.joined[1].includes(term);
    const compactFields = fields.joined.some(value => value.includes(term));
    if (!compactFields) {
      const tolerance = term.length >= 7 ? 2 : 1;
      if (term.length < 4 || !fields.words.some(word =>
        Math.abs(word.length - term.length) <= tolerance && editDistance(word, term) <= tolerance
      )) return -1;
      score += 10;
      continue;
    }
    if (exactName) score += 120;
    else if (nameMatch) score += 90;
    else if (replacementMatch) score += 72;
    else if (fields.tags.includes(term) || fields.keywords.includes(term)) score += 52;
    else if (fields.description.includes(term)) score += 32;
    else if (fields.context.includes(term)) score += 18;
    else score += 15;
  }
  if (nameCompact.startsWith(compactQuery)) score += 35;
  if (compactQuery.length >= 4 && nameCompact.includes(compactQuery)) score += 18;
  return score;
}

export function searchCatalog(apps, { q = '', kind = '', category = '', platform = '', license = '', feature = '', sort = 'suggested' } = {}) {
  const query = q.slice(0, 100).trim();
  const terms = tokens(query), joined = compact(query);
  const features = feature.toLowerCase();
  const ranked = apps.flatMap((app, index) => {
    if (kind && app.kind !== kind) return [];
    if (sort === 'releases' && (!app.stable || !Number.isFinite(Date.parse(app.releaseDate)))) return [];
    if ((category && app.category !== category) || (platform && !(app.platforms || []).includes(platform)) ||
        (license && app.license !== license)) return [];
    if (features && ![...(app.tags || []), ...(app.catalogKeywords || [])].some(tag => tag.toLowerCase() === features)) return [];
    const relevance = scoreQuery(app, joined, terms);
    if (query && relevance < 0) return [];
    return [{ app, relevance, index }];
  });
  ranked.sort((left, right) => {
    if (sort === 'releases') return Date.parse(right.app.releaseDate) - Date.parse(left.app.releaseDate) || byName(left.app, right.app);
    if (sort === 'stars') return ((right.app.stars ?? -1) - (left.app.stars ?? -1)) || byName(left.app, right.app);
    if (sort === 'recent') return (right.app.updatedAt || '').localeCompare(left.app.updatedAt || '') || byName(left.app, right.app);
    if (sort === 'az') return byName(left.app, right.app);
    if (query) return (right.relevance - left.relevance) || ((right.app.stars ?? -1) - (left.app.stars ?? -1)) || byName(left.app, right.app);
    return left.index - right.index;
  });
  return ranked.map(item => item.app);
}
