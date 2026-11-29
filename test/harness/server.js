// Static server for the repo root. Any request for a p5 build is answered with
// the local p5 1.x or 2.x copy chosen by the P5 env var (or ?p5= on the page).
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = process.env.ROOT ? path.resolve(process.env.ROOT) : path.resolve(__dirname, '../..');
const P5 = {
  1: path.join(__dirname, 'node_modules/p5v1/lib/p5.js'),
  2: path.join(__dirname, 'node_modules/p5v2/lib/p5.js'),
};
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css' };

function serve(port) {
  return new Promise(resolve => {
    const srv = http.createServer((req, res) => {
      const url = new URL(req.url, 'http://x');
      let file = path.join(ROOT, decodeURIComponent(url.pathname));
      if (url.pathname.startsWith('/__p5/')) file = P5[url.pathname.slice(6, 7)];
      if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
      if (!file || !fs.existsSync(file)) { res.writeHead(404); res.end('not found'); return; }
      res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
      fs.createReadStream(file).pipe(res);
    });
    srv.listen(port, () => resolve(srv));
  });
}

module.exports = { serve, ROOT };
if (require.main === module) serve(+process.argv[2] || 8765).then(() => console.log('serving'));
