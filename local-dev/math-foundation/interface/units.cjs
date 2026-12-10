/* Publication paths and content contracts come from reviewed code. */
const units = Object.freeze({
  1: Object.freeze({number:1,label:'Unit 1',desk:'unit-01.html'}),
  2: Object.freeze({number:2,label:'Unit 2',desk:'unit-02.html',title:'Unit 2 · Vectors',
    models:Object.freeze({}),
    slo:/^P-11-B-0[12]$/, assessment:'Summative', frameworkLevel:'Understanding + Application'}),
  3: Object.freeze({number:3,label:'Unit 3',desk:'unit-03.html',title:'Unit 3 · Translatory Motion',
    models:Object.freeze({}), slo:/^P-11-B-(04|05|12)$/, assessment:'Summative', frameworkLevel:'Application'})
});
module.exports = units;
