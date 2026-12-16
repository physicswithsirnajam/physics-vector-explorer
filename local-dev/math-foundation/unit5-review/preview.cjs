/* Review-only overlay. Run with Node; optionally supply the two approved Unit 5 records as a JSON array. */
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const {recordSha256} = require('../interface/release-overlay.cjs');
const pins = require('../interface/original-expansion-pins.json');

const root = path.resolve(__dirname, '../../..');
const base = 'local-dev/math-foundation/';
const route = '/numerical-laboratory/interface/';
const desk = '/portal/unit-05.html';
const deployed = 'https://physicswithsirnajam.github.io/physics-vector-explorer';
const prior = ['phys11-u05-original-alt01','phys11-u05-original-alt02'];
const read = file => fs.readFileSync(path.join(root,file));
const assets = new Map();
for (const name of ['catalog.js','math.js','models.js','uncertainty.js','unit1-methods.js','model-views.js','lab.css','motion-formulas.js','motion-review.js']) {
  assets.set('/numerical-laboratory/'+name,base+name);
}
for (const name of ['catalogue.js','uncertainty-views.js','completion-views.js','interface.js','interface.css']) {
  assets.set(route+name,base+'interface/'+name);
}
for (const name of ['navigation.css','navigation.js','sitewide-science-print-v112.css','sitewide-science-print-v112.js','print-watermark-v70.css']) {
  assets.set('/shared/'+name,'shared/'+name);
}
for (const name of ['unit-03-motion-engine.js','unit-03-collision-engine.js','assets/physics-with-sir-najam-official-logo.png']) {
  assets.set('/portal/'+name,'portal/'+name);
}

function createReview(approved, methods = false) {
  // The public runtime adds exactly these two display strings after validating the pinned record.
  if (Array.isArray(approved)) approved = approved.map(record => {
    if (record.review !== 'Provisionally AI-reviewed' || record.publication !== 'Public, ungraded Learn and Explore') return record;
    const {review,publication,...projection} = record;
    return projection;
  });
  if (approved && (!Array.isArray(approved) || approved.length !== prior.length ||
      prior.some(id => !approved.some(r => r.source?.id === id && r.model === pins[id].model && recordSha256(r) === pins[id].sha256)))) {
    throw Error('Expected both exact deployed Unit 5 original records.');
  }
  const candidates = ['guide-cycle','tow-survey','kinetic-derivation','lamp-budget'].map(name => require('./'+name+'.json'));
  if (methods) candidates.push(...require('./methods/selection.cjs').records());
  const records = [...(approved || []),...candidates].map(r => ({
    ...r, source:{...r.source,type:'development_fixture'},review:r.review || 'Deployed original',publication:'Review preview'
  }));
  const lab = route+'?unit=5';
  const originals = prior.map((id,index) =>
    '<li><a href="'+(approved?'':deployed)+lab+'#lab-'+id+'">'+['Ramp work','Signed stopping work'][index]+'</a></li>').join('');
  const section = '<section aria-label="Numerical Laboratory review"><h2>Unit 5 Numerical Laboratory</h2>'+
    '<p><a data-lab-unit="5" href="'+lab+'">Open the Numerical Laboratory review</a></p>'+
    '<p>Two deployed originals'+(approved?' in this preview':' on the live site')+'</p><ul>'+originals+'</ul></section>';
  const deskHtml = read('portal/unit-05.html').toString().replace('</h1>','</h1>'+section);
  const labHtml = read(base+'interface/index.html').toString()
    .replace('<script src="../math.js"', '<script src="../motion-formulas.js" defer></script>\n  <script src="../math.js"')
    .replace('<script src="catalogue.js"', ['../../portal/unit-03-motion-engine.js','../../portal/unit-03-collision-engine.js','../motion-review.js']
      .map(src => '<script src="'+src+'" defer></script>').join('\n')+'\n  <script src="catalogue.js"')
    .replace('<main', '<p><a href="'+desk+'">Return to Unit 5 desk</a></p><main');
  const methodsHtml = methods ? labHtml.replace('<script src="../math.js"', '<link rel="stylesheet" href="method-graphs.css"><script src="method-models.js" defer></script><script src="../math.js"') : labHtml;
  const fixtures = 'globalThis.PSNAcademicOnly=true;globalThis.PSNPrivateActivities='+JSON.stringify(records)+';';
  const mime = {'.js':'text/javascript','.css':'text/css','.png':'image/png','.html':'text/html'};
  return http.createServer((req,res) => {
    const pathname = new URL(req.url,'http://localhost').pathname;
    if (req.method !== 'GET' && req.method !== 'HEAD') return res.writeHead(405).end();
    let body, type;
    if (pathname === desk || pathname === route) {
      body = pathname === desk ? deskHtml : methodsHtml;
      type = mime['.html'];
    } else if (methods && pathname === '/numerical-laboratory/motion-review.js') {
      body = require('./methods/selection.cjs').attachAdapters(read(base+'motion-review.js'));
      type = mime['.js'];
    } else if (methods && pathname === route+'method-models.js') {
      body = read(base+'unit5-review/methods/models.js');
      type = mime['.js'];
    } else if (methods && pathname === route+'method-graphs.css') {
      body = read(base+'unit5-review/methods/graphs.css');
      type = mime['.css'];
    } else if (pathname === route+'private-activity.js') {
      body = fixtures;
      type = mime['.js'];
    } else if (assets.has(pathname)) {
      body = read(assets.get(pathname));
      type = mime[path.extname(pathname)];
    } else return res.writeHead(404).end();
    res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
    res.end(req.method === 'HEAD' ? undefined : body);
  });
}
if (require.main === module) {
  const file = process.argv.slice(3).find(arg => arg !== '--methods');
  const approved = file && JSON.parse(fs.readFileSync(file,'utf8'));
  const server = createReview(approved,process.argv.includes('--methods'));
  server.listen(Number(process.argv[2] || 3106),'127.0.0.1',() =>
    console.log('http://127.0.0.1:'+server.address().port+desk));
}
module.exports = {createReview};
