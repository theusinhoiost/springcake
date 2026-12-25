// Serves the built app on this computer only. Usage: node start.mjs [port]
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('./app', import.meta.url));
const port = Number(process.argv[2]) || 4173;
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
};

createServer(async (req, res) => {
  try {
    const { pathname } = new URL(req.url, 'http://localhost');
    const file = join(root, pathname === '/' ? 'index.html' : decodeURIComponent(pathname));
    if (!file.startsWith(root + sep)) throw new Error('outside app folder');
    const body = await readFile(file);
    res.writeHead(200, {
      'Content-Type': types[extname(file)] ?? 'application/octet-stream',
    });
    res.end(body);
  } catch {
    res.writeHead(404).end('Not found');
  }
})
  .on('error', (error) => {
    console.error(
      error.code === 'EADDRINUSE'
        ? `Porta ${port} em uso / Port ${port} in use. Tente / Try: node start.mjs ${port + 1}`
        : error.message
    );
    process.exit(1);
  })
  .listen(port, '127.0.0.1', () => {
    console.log(`SpringCake: http://localhost:${port}  (Ctrl+C para sair / to quit)`);
  });
