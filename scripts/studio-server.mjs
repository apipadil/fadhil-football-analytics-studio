import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const dataDir = path.join(rootDir, 'data');
const stateFile = path.join(dataDir, 'studio-sync.json');
const PORT = Number(process.env.PORT || 5174);
const HOST = '127.0.0.1';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2'
};

function sendCompressed(req, res, statusCode, headers, buffer) {
  const acceptEncoding = String(req.headers['accept-encoding'] || '');
  const compressible = /text|javascript|json|svg|manifest/i.test(headers['Content-Type'] || '');

  if (compressible && acceptEncoding.includes('gzip') && buffer.length > 1024) {
    const gz = zlib.gzipSync(buffer);
    res.writeHead(statusCode, {
      ...headers,
      'Content-Encoding': 'gzip',
      'Content-Length': gz.length,
      Vary: 'Accept-Encoding'
    });
    res.end(gz);
    return;
  }

  res.writeHead(statusCode, {
    ...headers,
    'Content-Length': buffer.length
  });
  res.end(buffer);
}

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];

  if (urlPath === '/api/studio-state') {
    const jsonHeaders = {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    };

    if (req.method === 'GET') {
      try {
        if (fs.existsSync(stateFile)) {
          const raw = fs.readFileSync(stateFile);
          sendCompressed(req, res, 200, jsonHeaders, raw);
          return;
        }
        sendCompressed(
          req,
          res,
          200,
          jsonHeaders,
          Buffer.from(JSON.stringify({ empty: true, updatedAt: 0 }))
        );
      } catch {
        res.writeHead(500, jsonHeaders);
        res.end(JSON.stringify({ error: 'READ_FAILED' }));
      }
      return;
    }

    if (req.method === 'POST') {
      let body = '';
      req.on('data', (chunk) => {
        body += chunk;
        if (body.length > 5_000_000) req.destroy();
      });
      req.on('end', () => {
        try {
          const parsed = JSON.parse(body || '{}');
          delete parsed.apiKey;
          const payload = {
            ...parsed,
            updatedAt: parsed.updatedAt || Date.now()
          };
          if (!fs.existsSync(dataDir)) {
            fs.mkdirSync(dataDir, { recursive: true });
          }
          fs.writeFileSync(stateFile, JSON.stringify(payload, null, 2), 'utf-8');
          res.writeHead(200, jsonHeaders);
          res.end(JSON.stringify({ ok: true, updatedAt: payload.updatedAt }));
        } catch {
          res.writeHead(400, jsonHeaders);
          res.end(JSON.stringify({ error: 'INVALID_JSON' }));
        }
      });
      return;
    }

    res.writeHead(405, jsonHeaders);
    res.end(JSON.stringify({ error: 'METHOD_NOT_ALLOWED' }));
    return;
  }

  const safePath = path.normalize(decodeURIComponent(urlPath)).replace(/^(\.\.[/\\])+/, '');
  let filePath = path.join(distDir, safePath === '/' || safePath === '\\' ? 'index.html' : safePath);

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(distDir, 'index.html');
  }

  try {
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const isHashedAsset = filePath.includes(`${path.sep}assets${path.sep}`);
    const buffer = fs.readFileSync(filePath);

    sendCompressed(
      req,
      res,
      200,
      {
        'Content-Type': contentType,
        'Cache-Control': isHashedAsset ? 'public, max-age=31536000, immutable' : 'no-cache'
      },
      buffer
    );
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found. Run "npm run build" first.');
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Fadhil Performance Studio ready on http://${HOST}:${PORT}/`);
});
