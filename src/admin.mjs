import { createServer } from 'node:http';
import { readFile, writeFile, rename } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { seed, slugify } from './catalog.mjs';

const categories = [...new Set(seed.map(app => slugify(app.category)))].sort();

const root = new URL('../', import.meta.url);
const records = new URL('catalog/custom.json', root);
const token = randomBytes(24).toString('hex');
const origin = 'http://127.0.0.1:3001';
const drafts = new Map();
let busy = false;
const run = promisify(execFile);
const readJSON = async path => JSON.parse(await readFile(new URL(path, root), 'utf8'));
async function github(path) {
  const response = await fetch('https://api.github.com/' + path, {
    headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'RustySoft-local-admin', ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}) },
    redirect: 'error', signal: AbortSignal.timeout(15000)
  });
  if (!response.ok) throw new Error(`GitHub returned ${response.status}. Check the URL or try again later.`);
  return response.json();
}
createServer(async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
  const reply = (status, data) => { res.writeHead(status, {'Content-Type':'application/json'}); res.end(JSON.stringify(data)); };
  try {
    if (req.headers.host !== '127.0.0.1:3001') return reply(403,{error:'Use the local dashboard address.'});
    if (req.method === 'GET' && req.url === '/') {
      res.setHeader('Content-Type','text/html; charset=utf-8');
      const options = categories.map(category => `<option>${category}</option>`).join('');
      return res.end((await readFile(new URL('admin/index.html',root),'utf8')).replace('TOKEN_VALUE',token).replace('CATEGORY_OPTIONS', options));
    }
    if (req.method === 'GET' && ['/admin.js','/theme.js','/style.css','/studio.css'].includes(req.url)) {
      const path = req.url === '/admin.js' ? 'admin/admin.js' : 'public' + req.url;
      res.setHeader('Content-Type', req.url.endsWith('.js') ? 'text/javascript' : 'text/css');
      return res.end(await readFile(new URL(path,root)));
    }
    if (req.method !== 'POST') return reply(404,{error:'Not found'});
    if (req.headers.origin !== origin || req.headers['x-admin-token'] !== token) return reply(403,{error:'Refresh the dashboard and try again.'});
    let body = ''; for await (const chunk of req) { body += chunk; if (body.length > 12000) return reply(413,{error:'Request too large'}); }
    const input = JSON.parse(body);
    if (req.url === '/import') {
      const url = new URL(input.url);
      if (url.origin !== 'https://github.com' || url.username || url.password || !/^\/[\w.-]+\/[\w.-]+\/?$/.test(url.pathname)) throw new Error('Paste a GitHub repository URL, not a file or release link.');
      const repo = url.pathname.replace(/^\/|\/$/g,'').replace(/\.git$/,'');
      const info = await github(`repos/${repo}`);
      const all = [...(await readJSON('catalog/registry.json')).items,...await readJSON('catalog/custom.json')];
      if (all.some(item=>item.repo.toLowerCase()===info.full_name.toLowerCase())) throw new Error('This repository is already listed.');
      if (info.private) throw new Error('Only public repositories can be listed.');
      const id = slugify(info.full_name);
      const draft = { id, repo:info.full_name, name:info.name, description:info.description || '', category:'development', platforms:[], replaces:[], license:info.license?.spdx_id === 'NOASSERTION' ? null : info.license?.spdx_id || null, stars:info.stargazers_count, source:info.html_url, retrievedAt:new Date().toISOString() };
      drafts.set(id,draft);
      return reply(200,draft);
    }
    if (req.url === '/publish') {
      if (busy) return reply(409,{error:'A build is already running.'});
      const draft = drafts.get(input.id); if (!draft) throw new Error('Import the repository first.');
      const item = {...draft};
      for (const field of ['name','description','category']) {
        if (typeof input[field] !== 'string' || !input[field].trim() || input[field].length > 500) throw new Error(`Provide a valid ${field}.`);
        item[field] = input[field].trim();
      }
      if (!categories.includes(item.category)) throw new Error('Choose a catalog category.');
      for (const field of ['keywords', 'replaces']) {
        const values = (input[field] || '').split(',').map(value => value.trim()).filter(Boolean);
        if (values.some(value => value.length > 63)) throw new Error('Keep each search term or alternative under 64 characters.');
        item[field] = [...new Set(values)];
      }
      if (!Array.isArray(input.platforms) || input.platforms.some(p=>!['windows','macos','linux'].includes(p))) throw new Error('Invalid platform selection.');
      item.platforms = [...new Set(input.platforms)];
      busy = true;
      const previous = await readFile(records,'utf8');
      try {
        const list = JSON.parse(previous);
        if (list.some(x=>x.id===item.id || x.repo.toLowerCase()===item.repo.toLowerCase())) throw new Error('Already published.');
        const temp = new URL('catalog/custom.json.tmp',root);
        await writeFile(temp,JSON.stringify([...list,item],null,2)+'\n'); await rename(temp,records);
        await run(process.execPath,['src/build.mjs'],{cwd:fileURLToPath(root),timeout:60000});
        drafts.delete(item.id);
        return reply(200,{message:'Built locally. Start the preview with npm start. Review catalog/custom.json before merging into main.',path:'/software/'+item.id});
      } catch(error) {
        await writeFile(records,previous);
        throw error;
      } finally { busy = false; }
    }
    reply(404,{error:'Not found'});
  } catch(error) { reply(400,{error:error.message}); }
}).listen(3001,'127.0.0.1',()=>console.log(`RustySoft manager: ${origin}`));
