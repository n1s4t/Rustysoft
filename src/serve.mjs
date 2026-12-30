import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { readFileSync } from 'node:fs';
import { root } from './catalog.mjs';

const config = JSON.parse(readFileSync(new URL('vercel.json', root), 'utf8'));
const headers = Object.fromEntries(config.headers[0].headers.map(({ key, value }) => [key, value]));
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.txt': 'text/plain; charset=utf-8', '.ps1': 'text/plain; charset=utf-8', '.sha256': 'text/plain; charset=utf-8' };
const port = Number(process.env.PORT || 3000);
const host = process.env.RUSTYSOFT_HOST || '127.0.0.1';

createServer(async (request, response) => {
  if (!['GET', 'HEAD'].includes(request.method)) {
    response.writeHead(405, { ...headers, Allow: 'GET, HEAD' }).end();
    return;
  }
  const path = request.url.split('?')[0].replace(/\/$/, '') || '/';
  const valid = /^\/(?:[\w-]+\/)*[\w.-]*$/.test(path) && !path.split('/').some(segment => segment === '..' || segment === '.');
  let file = path === '/' ? 'index.html' : path.slice(1);
  if (!extname(file)) file += '.html';
  let body;
  let status = 200;
  try {
    if (!valid || !types[extname(file)]) throw new Error('Unknown path');
    body = await readFile(new URL(`dist/${file}`, root));
    if (file === '404.html') status = 404;
  } catch {
    file = '404.html';
    status = 404;
    body = await readFile(new URL('dist/404.html', root)).catch(() => Buffer.from('Page not found'));
  }
  response.writeHead(status, { ...headers, 'Content-Type': types[extname(file)],
    'Cache-Control': 'public, max-age=0, must-revalidate' });
  response.end(request.method === 'HEAD' ? undefined : body);
}).listen(port, host, () => console.log(`RustySoft listening at http://${host}:${port}`));
