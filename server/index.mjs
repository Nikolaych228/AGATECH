import http from 'node:http';
import { appendFile, mkdir, stat } from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const dataDir = path.join(root, 'data');
const leadsFile = path.join(dataDir, 'leads.jsonl');
const port = Number(process.env.API_PORT || 4174);
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.glb': 'model/gltf-binary', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };

function send(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(body));
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'POST' && req.url === '/api/lead') {
    let raw = '';
    req.on('data', (chunk) => { raw += chunk; if (raw.length > 1_000_000) req.destroy(); });
    req.on('end', async () => {
      try {
        const data = JSON.parse(raw || '{}');
        if (!String(data.name || '').trim() || (!String(data.phone || '').trim() && !String(data.email || '').trim()) || data.consent !== true) {
          return send(res, 400, { ok: false, error: 'Invalid form data' });
        }
        await mkdir(dataDir, { recursive: true });
        const record = { ...data, receivedAt: new Date().toISOString() };
        await appendFile(leadsFile, `${JSON.stringify(record)}\n`, 'utf8');
        return send(res, 200, { ok: true });
      } catch {
        return send(res, 400, { ok: false, error: 'Invalid request' });
      }
    });
    return;
  }

  if (process.env.NODE_ENV === 'production') {
    const dist = path.join(root, 'dist');
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const requested = path.resolve(dist, `.${pathname}`);
    if (!requested.startsWith(dist)) return send(res, 403, { ok: false });
    let file = requested;
    try { if ((await stat(file)).isDirectory()) file = path.join(file, 'index.html'); }
    catch { file = path.join(dist, 'index.html'); }
    try {
      const info = await stat(file);
      res.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream', 'Content-Length': info.size });
      createReadStream(file).pipe(res);
    } catch { res.writeHead(404); res.end('Not found'); }
    return;
  }
  send(res, 404, { ok: false, error: 'Not found' });
});

server.listen(port, '0.0.0.0', () => {
  console.log(`AGATECH SMM API listening on http://localhost:${port}`);
});
