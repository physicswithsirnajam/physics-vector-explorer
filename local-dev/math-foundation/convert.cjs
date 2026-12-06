/* Development-only conversion. The browser receives the validated projection. */
const katex = require('katex');
const fs = require('node:fs');
const expressions = JSON.parse(fs.readFileSync(0, 'utf8'));
const options = {output: 'mathml', displayMode: true, throwOnError: true,
  strict: 'error', trust: false, maxExpand: 200, maxSize: 10};
process.stdout.write(JSON.stringify(expressions.map(tex => katex.renderToString(tex, options))));
