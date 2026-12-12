/* Publication paths and content contracts come from reviewed code. */
const units = Object.freeze({
  1: Object.freeze({number:1,label:'Unit 1',desk:'unit-01.html'}),
  2: Object.freeze({number:2,label:'Unit 2',desk:'unit-02.html',title:'Unit 2 · Vectors',
    models:Object.freeze({
      'PHYS11-U02-EX01':'vector-components',
      'PHYS11-U02-EX02':'vector-power',
      'PHYS11-U02-EX03':'vector-area',
      'PHYS11-U02-AS01':'vector-cartesian',
      'PHYS11-U02-AS02':'vector-projections',
      'PHYS11-U02-AS03':'vector-cross-magnitude',
      'PHYS11-U02-NP01':'vector-product-ratio',
      'PHYS11-U02-NP02':'vector-recover',
      'PHYS11-U02-NP03':'vector-product-magnitudes',
      'PHYS11-U02-NP04':'vector-product-angles',
      'PHYS11-U02-NP05':'vector-components',
    }),
    slo:/^P-11-B-0[12]$/, assessment:'Summative', frameworkLevel:'Understanding + Application'}),
  3: Object.freeze({number:3,label:'Unit 3',desk:'unit-03.html',title:'Unit 3 · Translatory Motion',
    models:Object.freeze({}), approvedRecordSha256:Object.freeze({}), slo:/^P-11-B-(04|05|11|12)$/, frameworkLevel:'Application',
    assessmentBySlo:Object.freeze({
      'P-11-B-04':'Summative', 'P-11-B-05':'Summative',
      'P-11-B-11':'Formative', 'P-11-B-12':'Summative',
    })})
});
module.exports = units;
