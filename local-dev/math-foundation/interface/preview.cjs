/* Serve only the local prototype and its exact runtime assets. */
const {createServer} = require('node:http');
const {createReadStream} = require('node:fs');
const path = require('node:path');

const {prototypePath} = require('./unit1-stage.cjs');

const root = path.resolve(__dirname, '../../..');
const foundation = '/local-dev/math-foundation/';
const route = '/' + prototypePath;
const files = new Set([
  ...['index.html', 'interface.css', 'catalogue.js', 'private-activity.js', 'uncertainty-views.js', 'completion-views.js', 'interface.js'].map(file => route + file),
  ...['lab.css', 'uncertainty.js', 'unit1-methods.js', 'catalog.js', 'math.js', 'models.js', 'model-views.js'].map(file => foundation + file),
  '/portal/assets/physics-with-sir-najam-official-logo.png',
  '/shared/sitewide-science-print-v112.js', '/shared/sitewide-science-print-v112.css',
  '/shared/print-watermark-v70.css'
]);
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png', '.json': 'application/json; charset=utf-8'
};

function createPreview() {
  return createServer((req, res) => {
    if (!['GET', 'HEAD'].includes(req.method)) {
      res.writeHead(405, {Allow: 'GET, HEAD'}).end();
      return;
    }
    const pathname = new URL(req.url, 'http://localhost').pathname;
    const file = pathname === route ? route + 'index.html' : pathname;
    if (!files.has(file)) {
      res.writeHead(404).end();
      return;
    }
    res.setHeader('Content-Type', mime[path.extname(file)]);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    if (file === route + 'private-activity.js') {
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    }
    if (req.method === 'HEAD') res.end();
    else createReadStream(path.join(root, file)).pipe(res);
  });
}

if (require.main === module) {
  const port = Number(process.argv[2] || 3000);
  const server = createPreview();
  server.listen(port, '127.0.0.1', () => console.log('Prototype route: ' + route + ' on port ' + server.address().port));
}

module.exports = {createPreview, route};
