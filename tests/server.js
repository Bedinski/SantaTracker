// Serves the site the way GitHub Pages does, including its 10 minute browser cache.
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const TYPES = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.woff2': 'font/woff2', '.png': 'image/png', '.webmanifest': 'application/manifest+json',
};

// edit(file, text) can change a file on its way out, to act like a new version was published
function createServer(edit) {
  return http.createServer((request, response) => {
    const file = decodeURIComponent(request.url.split('?')[0]).slice(1) || 'index.html';
    const full = path.join(ROOT, file);
    if (!full.startsWith(ROOT + path.sep) || !fs.existsSync(full) || !fs.statSync(full).isFile()) {
      response.writeHead(404).end();
      return;
    }
    let body = fs.readFileSync(full);
    if (edit && file.endsWith('.js')) body = edit(file, body.toString());
    response.writeHead(200, {
      'content-type': TYPES[path.extname(file)] || 'application/octet-stream',
      'cache-control': 'max-age=600',
    }).end(body);
  });
}

module.exports = { createServer };
if (require.main === module) createServer().listen(4173);
