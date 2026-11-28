// A tiny static server for looking at the site while it is built.
// It serves app/ at http://localhost:8080 (pass --port to change that) with
// the handful of MIME types the site uses, refuses paths outside app/, and
// does nothing else. Node 22, standard library only.
//
//   node serve.ts            -> http://localhost:8080
//   node serve.ts --port 9000

import { createServer } from 'node:http';
import { readFileSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const appRoot = fileURLToPath(new URL('./app/', import.meta.url));

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
};

function portFromArgs(argv: string[]): number {
  const flag = argv.indexOf('--port');
  if (flag >= 0 && argv[flag + 1]) return Number(argv[flag + 1]);
  return 8080;
}

function fileToServe(urlPath: string): string | null {
  const clean = normalize(decodeURIComponent(urlPath)).replace(/^(\.\.[/\\])+/, '');
  const candidate = join(appRoot, clean === '/' || clean === '.' ? 'index.html' : clean);
  if (!candidate.startsWith(appRoot)) return null;
  try {
    if (statSync(candidate).isFile()) return candidate;
  } catch {
    return null;
  }
  return null;
}

const server = createServer((request, response) => {
  const path = fileToServe(new URL(request.url ?? '/', 'http://localhost').pathname);
  if (path === null) {
    response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    response.end('not found');
    return;
  }
  response.writeHead(200, { 'content-type': MIME_TYPES[extname(path)] ?? 'application/octet-stream' });
  response.end(readFileSync(path));
});

server.listen(portFromArgs(process.argv.slice(2)), () => {
  const address = server.address();
  const port = typeof address === 'object' && address !== null ? address.port : 8080;
  console.log(`serving app/ at http://localhost:${port}`);
});
