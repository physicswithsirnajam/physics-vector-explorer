/* Exact additive release profile. Historical unit contracts remain available for recovery. */
const baseline = require('./units.cjs');
const pins = require('./original-expansion-pins.json');

const unit5 = {
  number:5,label:'Unit 5',desk:'unit-05.html',title:'Unit 5 · Work, energy and power',
  originalPractice:true,
  slo:/^P-11-B-(30|32)$/,
  frameworkLevel:'Application',
  assessmentBySlo:Object.freeze({'P-11-B-30':'Summative','P-11-B-32':'Summative'})
};
const extend = unit => {
  const records = Object.entries(pins).filter(([id])=>id.startsWith('phys11-u0'+unit.number+'-'));
  return Object.freeze({...unit,
    models:Object.freeze({...unit.models,...Object.fromEntries(records.map(([id,record])=>[id,record.model]))}),
    approvedRecordSha256:Object.freeze({...unit.approvedRecordSha256,...Object.fromEntries(records.map(([id,record])=>[id,record.sha256]))})});
};
module.exports = Object.freeze({...baseline,3:extend(baseline[3]),4:extend(baseline[4]),5:extend(unit5)});
