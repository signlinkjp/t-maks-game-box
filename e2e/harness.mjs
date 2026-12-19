/* Small shared helpers for the browser checks (Chromium and the iOS WebView
 * emulation). Keeping the static server in one place means every run serves the
 * same MIME types and the same no-store headers as the real WebView loads. */
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, extname, normalize } from 'node:path';

export const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.ttf': 'font/ttf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.wasm': 'application/wasm',
  '.xcprivacy': 'application/xml; charset=utf-8'
};

export function serve(wwwDir) {
  const server = createServer(async (req, res) => {
    try {
      const url = decodeURIComponent((req.url || '/').split('?')[0]);
      let path = normalize(join(wwwDir, url === '/' ? '/index.html' : url));
      if (!path.startsWith(wwwDir)) { res.writeHead(403).end('forbidden'); return; }
      let info = null;
      try { info = await stat(path); } catch (error) { info = null; }
      if (info && info.isDirectory()) path = join(path, 'index.html');
      if (!existsSync(path)) { res.writeHead(404).end('not found'); return; }
      const body = await readFile(path);
      res.writeHead(200, {
        'content-type': MIME[extname(path).toLowerCase()] || 'application/octet-stream',
        'cache-control': 'no-store',
        'service-worker-allowed': '/'
      });
      res.end(body);
    } catch (error) {
      res.writeHead(500).end(String(error));
    }
  });
  return new Promise((resolvePort) => {
    server.listen(0, '127.0.0.1', () => resolvePort(server));
  });
}

/** Horizontal overflow of the whole document, in CSS pixels. */
export async function overflow(page) {
  return page.evaluate(() => {
    const doc = document.documentElement;
    return {
      scrollWidth: doc.scrollWidth,
      clientWidth: doc.clientWidth,
      overflow: doc.scrollWidth - doc.clientWidth
    };
  });
}
