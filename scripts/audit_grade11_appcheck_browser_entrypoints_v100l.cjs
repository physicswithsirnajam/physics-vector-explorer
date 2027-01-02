#!/usr/bin/env node
'use strict';
/**
 * V100-L: read-only inventory of browser entrypoints that initialize
 * the existing Firebase Web SDK. No App Check provider, token, key, Firebase
 * network request, live configuration mutation or service enforcement.
 */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const child=require('node:child_process');
const crypto=require('node:crypto');
const v100k=require('./audit_grade11_owner_appcheck_baseline_v100k.cjs');
const v99w=require('./audit_grade11_appcheck_origin_registration_v99w.cjs');
const v99u=require('./audit_grade11_reporting_launch_lock_v99u.cjs');
const ROOT=path.resolve(__dirname,'..');
const VERSION='13.1.0';
const ENTRIES=Object.freeze([
 Object.freeze({
  page:'portal/index.html',
  module:'portal/app.js',
  script:'./app.js?v=20261220-signin',
  initializer:'const firebase=initializeApp(firebaseConfig);',
  use:'student sign-in, profiles, enrollment and progress'
 }),
 Object.freeze({
  page:'practice-engine/index.html',
  module:'portal/attempt-sync.js',
  script:'../portal/attempt-sync.js',
  initializer:'getApps().length?getApp():initializeApp(firebaseConfig)',
  use:'opt-in saved practice attempts'
 }),
 Object.freeze({
  page:'portal/course-lesson.html',
  module:'portal/course-lesson.js',
  script:'./course-lesson.js?v=16',
  initializer:'const app=initializeApp(firebaseConfig);',
  use:'courseLessons server-backed protected study content'
 }),
 Object.freeze({
  page:'portal/secure-lesson.html',
  module:'portal/secure-lesson.js',
  script:'./secure-lesson.js?v=10',
  initializer:'const app=initializeApp(firebaseConfig);',
  use:'protectedLessons pilot access'
 })
]);
const EXTRA_CONSUMERS=Object.freeze([
 Object.freeze({
  module:'portal/academic-enrollment.js',
  importedBy:'portal/app.js',
  purpose:'Firestore enrollment reads/writes through the caller-provided db'
 })
]);
function sourceSnapshot(){
 const trackedPaths=child.execFileSync('git',['ls-files','-z'],{
  cwd:ROOT,encoding:'utf8',maxBuffer:20*1024*1024
 }).split('\0').filter(Boolean);
 const paths=new Set(ENTRIES.flatMap(x=>[x.page,x.module]));
 paths.add('portal/firebase-config.js');
 if(trackedPaths.includes('shared/protected-unit11.js'))paths.add('build-your-physics-test.html');
 paths.add('portal/recaptcha-enterprise-v100m.mjs');
 for(const c of EXTRA_CONSUMERS)paths.add(c.module);
 const checkedFiles={};
 for(const p of paths)checkedFiles[p]=fs.readFileSync(path.join(ROOT,p),'utf8');
 const javascriptFiles={};
 for(const p of trackedPaths){
  if(/^(?:portal|practice-engine|shared)\/.*\.(?:js|mjs)$/.test(p)){
   javascriptFiles[p]=fs.readFileSync(path.join(ROOT,p),'utf8');
  }
 }
 return {trackedPaths,checkedFiles,javascriptFiles};
}
function inspect(snapshot){
 assert.ok(snapshot&&Array.isArray(snapshot.trackedPaths)&&
  snapshot.checkedFiles&&snapshot.javascriptFiles,
  'V100-L requires a read-only checked-out source snapshot');
 const tracked=new Set(snapshot.trackedPaths);
 const expected=new Set(ENTRIES.map(x=>x.module));
 const discovered=Object.entries(snapshot.javascriptFiles)
  .filter(([,s])=>/https:\/\/www\.gstatic\.com\/firebasejs\/[^'"]+\/firebase-app\.js/.test(s)&&
   /\binitializeApp\s*\(/.test(s))
  .map(([p])=>p).sort();
 // The separately reviewed disabled Unit 11.1 and Units 9–10 shells share
 // this exact inert future initializer. Null config and ALL reviewed modules
 // are cryptographically pinned; any edit, omission or extra initializer
 // fails closed for fresh review. No provider activation is asserted.
 const disabledFuturePins=Object.freeze({
  'shared/protected-unit11-config.mjs':'f5b8e264b16d37d50b075acdfc1d1b89703d37f09e2b1f71a04e9986aa6da81d',
  'shared/protected-unit11-provider.mjs':'d65d0ccf28b7e03a8956aabcc462671252f98ad03311a65287216c8178fd0144',
  'shared/protected-unit11.js':'e967f24ace236ca2b864e8b118df83f7139bc5080b5bfdf024576bd80f3fd661',
  'shared/protected-eight-provider.mjs':'c36eba0f21efef8eec3971db48899b9e4757ef2dbd97a9eb081c822b771e004b',
  'shared/protected-eight-route.mjs':'606e4f48de9dcb65294f317364ba1f7304c31dbe6031e384d6dd3496572d26ae',
  'shared/protected-eight-ui.mjs':'d0da572d80ce1ef99f97fbe79c16511fadb434225d7b54638ad2f56452dbaf0c',
  'shared/protected-eight.mjs':'838fde74f802b2409116e16f3437e32daffaa6edb9f8cf7333b3df7f7fe8324e'
 });
 const future=Object.keys(disabledFuturePins),provider=future[1];
 const hasFuture=future.some(p=>tracked.has(p)||Object.hasOwn(snapshot.javascriptFiles,p));
 const conditionalPins=Object.freeze({
  ...disabledFuturePins,
  'shared/protected-unit11-config.mjs':'ae57e4e1f03934ac7af7c86a51bcf9080815fe228c657bc058a4358f1ef57fd5',
  'shared/protected-unit11-provider.mjs':'906a638e49c7e1584fbe7ffa41c75011bddbec07c04e3e244279f91aae5f3d6d'
 });
 const protected82Pins=Object.freeze({...conditionalPins,
  "shared/protected-unit11-config.mjs":"fd7be690e82045bee897fb9535d682d3e052ba690ed4d4637028c1b73cc85321",
  "shared/protected-unit11-provider.mjs":"319155bc4878b53857bc897d452a431319053ee3525ed9adf6faba900cbc4f12",
  "shared/protected-old-bridge.mjs":"d68e89698941727be9b99e911a77440fd8ad2d69edc607d2c40b1d8a0a1f3a4c",
  "shared/protected-practice-v2.mjs":"3a78ee3fe90057e828c437c3202b0d00084f5a0072124b80013a2485866e4791",
  "shared/protected-cohort-descriptors.mjs":"4e5db4e8f225dbc398d631b706dae03641816ed1810cc50386783bf1e0e280cb",
  "shared/protected-cohorts-ui.mjs":"7fbba9c5524f23968b294f9eab314f4c52bf62bc9aae66854d8751712452b240",
  "shared/protected-cohorts-route.mjs":"b1a687bc9dc5126df326ddaaf86121da0055ce4891f6beeb3b5130f52f344e09"
 });
 const protected121Pins=Object.freeze({...protected82Pins,
  "shared/protected-cohort-descriptors.mjs":"39e2e6febf32624bb2c3a7d1c8d36370b7dac566b5c3ea10c31bc26e85e0f45d",
  "shared/protected-cohorts-route.mjs":"c3109974db7ccf5540835851e7b5aaedb8eebaf6f97950ffd702021e9de3d079",
  "shared/protected-cohorts-ui.mjs":"efed7033cda100dc533e825e6d50240a88cd43f6216ee1a6912ebbc0a8fd4952",
  "shared/protected-practice-v2.mjs":"3f16a9ca19ac7ccb6035f342046e42318addc0ab44d63a6ede5c19362c553a25",
  "shared/protected-unit11-config.mjs":"4c8084307c0162577e6cdace228b2d186e280e76c4e174e9aea22b76462c8faa",
  "shared/protected-unit11-provider.mjs":"ab853feac6e7899210f98bf5496639a626dab59b773cde365a52a39da6598b04"
 });
 const protected155Pins=Object.freeze({...protected121Pins,
  "shared/protected-cohort-descriptors.mjs":"fd7a31be5c0a54247b561650504865bd1cfd477b7e20696de0e00f546a7bfb38",
  "shared/protected-cohorts-ui.mjs":"f9ecd0b4a71f90a945a1bb4168552fdcef0894b08a786dd261cbb61f4279c0d0",
  "shared/protected-practice-v2.mjs":"f67c2bbefd2725b3ce94a3a19087d89ec36e0747b20b1743243338ea76fd6c9e",
  "shared/protected-unit11-config.mjs":"1a3817c3b0d99d0e49eeeaf8e91a2ecd80e0bb7a855e58e9469e3a37870001f7",
  "shared/protected-unit11-provider.mjs":"81b9cbce5b7e239962511547cb73928d9d9bb7166bfeae99244804f6672eac7a"
 });
 const protected209Pins=Object.freeze({...protected155Pins,
  "shared/protected-cohort-descriptors.mjs":"38db4023a1bceb2521a1053768790975db888bb6496f0fcaa39032c0ed2ba741",
  "shared/protected-practice-v2.mjs":"4c1bbd287aad34e70b4e528df94d08d816019c9372b9bcde8c7b0eea8b500695",
  "shared/protected-unit11-config.mjs":"36dda8114ed6fc56b674efcb4114fea61c9b01b9f6b9a93419f8798cad062cb3",
  "shared/protected-unit11-provider.mjs":"7640218cc52bd8d306472ff7cd0edf4c71ca82d3acd97149ca03c6d49f03b21a"
 });
 const protected342Pins=Object.freeze({...protected209Pins,
  "shared/protected-cohort-descriptors.mjs":"8961d8458f187b4aff28cdd598aa9994bee63daec151bfc16eee3c2396a41950",
  "shared/protected-practice-v2.mjs":"08d2022e8a60e48053b6c5b8e7bb091e452193beaaa5658647e7346fe7b844fb",
  "shared/protected-unit11-config.mjs":"be961ab136d2a51733cd8c882df4d6f44b37755c0456fb490c19dda138f73b98",
  "shared/protected-unit11-provider.mjs":"409eb0135ccc585ea196bb82010c0afc3c12ea0fd9bd64c2ad8560386800d9be",
  "shared/protected-cohorts-ui.mjs":"94725d7b4379917703b2a006094a9c2256ed57f4c1837bbcb044cff2b7dfd6eb"
 });
 const cohortPaths=Object.keys(protected82Pins).filter(p=>!future.includes(p));
 const configHash=typeof snapshot.javascriptFiles[future[0]]==='string'?crypto.createHash('sha256').update(snapshot.javascriptFiles[future[0]],'utf8').digest('hex'):null;
 const protected342=configHash===protected342Pins[future[0]];
 const protected209=protected342||configHash===protected209Pins[future[0]];
 const protected155=protected209||configHash===protected155Pins[future[0]];
 const protected121=protected155||configHash===protected121Pins[future[0]];
 const protected82=protected121||configHash===protected82Pins[future[0]];
 const conditional=protected82||configHash===conditionalPins[future[0]];
 const expectedFuturePins=protected342?protected342Pins:protected209?protected209Pins:protected155?protected155Pins:protected121?protected121Pins:protected82?protected82Pins:conditional?conditionalPins:disabledFuturePins;
 const expectedPaths=Object.keys(expectedFuturePins);
 if(!protected82)for(const p of cohortPaths)assert.ok(!tracked.has(p)&&!Object.hasOwn(snapshot.javascriptFiles,p),"Unreviewed protected cohort module: "+p);

 if(hasFuture){
  for(const p of expectedPaths){
   const source=snapshot.javascriptFiles[p];
   assert.ok(tracked.has(p)&&typeof source==='string','Incomplete disabled protected shell requires review: '+p);
   assert.equal(crypto.createHash('sha256').update(source,'utf8').digest('hex'),expectedFuturePins[p],
    'Disabled protected initializer, client, route or null config changed; separate security review required: '+p);
  }
  assert.ok(conditional||snapshot.javascriptFiles[future[0]].trim().endsWith('export default null;'),
   'Unit11 production config must remain null');
  for(const [page,link] of [
   ['portal/index.html','../shared/protected-unit11.js'],
   ['practice-engine/index.html','../shared/protected-unit11.js'],
   ['build-your-physics-test.html','shared/protected-unit11.js']
  ])assert.ok(snapshot.checkedFiles[page]?.includes('<script src="'+link+'"></script>'),
   'Disabled Unit11 shell route changed: '+page);
  // Dormant eight-resource mode may not initialize legacy globals. Run only
  // the exact static legacy source on non-protected routes; protected mode
  // has its own keyless/volatile controller and never loads ordinary results.
  for(const [page,route] of [['build-your-physics-test.html','./shared/protected-eight-ui.mjs'],['practice-engine/index.html','../shared/protected-eight-ui.mjs']]){
   const html=snapshot.checkedFiles[page]||'';
   const legacyBoot='if(!new URLSearchParams(location.search).has("protected")){\n const source=document.getElementById("psn-legacy-classic-source");\n const legacy=document.createElement("script");\n legacy.textContent=source.textContent;\n source.after(legacy);\n}';
   assert.ok(html.includes('<script type="text/plain" id="psn-legacy-classic-source">')&&html.includes(legacyBoot),
    'Exact non-protected classic-script guard changed: '+page);
   const cohortRoute=route.replace('protected-eight-ui.mjs','protected-cohorts-ui.mjs');
   const exactRoute=protected82?'import(new URLSearchParams(location.search).get("protected")==="cohorts-v2"?"'+cohortRoute+'":"'+route+'")':'import("'+route+'")';
   assert.ok(html.includes('if(new URLSearchParams(location.search).has("protected")){')&&html.includes(exactRoute),
    'Explicit protected eight route guard changed: '+page);
  }
  const portal=snapshot.checkedFiles['portal/index.html']||'',app=snapshot.javascriptFiles['portal/app.js']||'',sync=snapshot.javascriptFiles['portal/attempt-sync.js']||'';
  assert.ok(portal.includes('id="protected-eight-card" hidden')&&portal.includes('protected=unit09-10-approved-eight&amp;units=9%2C10'),
   'Protected eight enrolled discovery must start hidden and use exact route');
  for(const anchor of ['if(record.grade===11){','if(!provider.configured)return;',"adapter.protectedEight.list(9,'protected-ungraded')",'request===enrollmentToken&&auth?.currentUser?.uid===user.uid'])
   assert.ok(app.includes(anchor),'Protected eight enrolled discovery guard changed: '+anchor);
  if(protected82){
   const start=portal.indexOf('id="enrolled-learner-content" hidden'),card=portal.indexOf('id="protected-cohort-card"');
   assert.ok(start>=0&&card>start&&card<portal.indexOf('<section class="learning-hub"',start),'Protected cohort discoverability must remain enrolled-only');
   for(const u of [11,12,13,14])assert.ok(portal.includes('protected=cohorts-v2&amp;units='+u),'Missing exact protected access-check route '+u);
  }
  assert.ok(sync.includes("const protectedUnit11=v306Query.has('protected')||!protectedRoute?.valid||protectedRoute.protectedRequest;"),
   'Protected query must suppress ordinary attempt persistence');
 }
 assert.deepEqual(discovered,[...expected,...(hasFuture?[provider]:[])].sort(),
  'V100-L new/removed Firebase initializer requires separate entrypoint and App Check review');
 const config=snapshot.checkedFiles['portal/firebase-config.js'];
 assert.ok(config.includes('projectId: "physics-with-sir-najam-portal"')&&
  config.includes('appId: "1:158078442603:web:b4738a9875a1d5b1c8a52e"')&&
  config.includes('authDomain: "physics-with-sir-najam-portal.firebaseapp.com"'),
  'Existing public Firebase project, Web App ID or Auth domain changed');
 const findings=[];
 for(const e of ENTRIES){
  assert.ok(tracked.has(e.page)&&tracked.has(e.module),'missing existing page/module '+e.module);
  const html=snapshot.checkedFiles[e.page],js=snapshot.checkedFiles[e.module];
  assert.ok(html.includes('<script type="module" src="'+e.script+'"></script>'),
   'Missing actual page/module link: '+e.page);
  assert.ok(js.includes("from './firebase-config.js'"),
   'App initializer must import existing shared public Firebase config: '+e.module);
  for(const component of ['firebase-app','firebase-auth','firebase-firestore']){
   assert.ok(js.includes('https://www.gstatic.com/firebasejs/'+VERSION+'/'+component+'.js'),
    'Firebase JS SDK mismatch: '+component+' in '+e.module);
  }
  assert.ok(js.includes(e.initializer),'Unknown Firebase initialisation order in '+e.module);
  assert.ok(/\bgetAuth\s*\(/.test(js)&&/\bgetFirestore\s*\(/.test(js),
   'Existing Firebase Auth/Firestore services changed in '+e.module);
  assert.ok(js.includes("from './recaptcha-enterprise-v100m.mjs'"),
   'Missing approved early App Check helper in '+e.module);
  const initPosition=js.indexOf('await initializeAppCheckBeforeServices(');
  assert.ok(initPosition>=0&&
   js.indexOf('getAuth(',initPosition)>initPosition&&
   js.indexOf('getFirestore(',initPosition)>initPosition,
   'App Check must initialize before Auth/Firestore services in '+e.module);
  assert.ok(!js.includes('firebase-app-check.js')&&
   !js.includes('initializeAppCheck(')&&
   !js.includes('new ReCaptchaEnterpriseProvider('),
   'ReCaptchaEnterpriseProvider is owned only by approved helper: '+e.module);
  findings.push(Object.freeze({
   html:e.page,module:e.module,use:e.use,
   pinnedFirebaseWebSdk:VERSION,
   appCheckEarlyStartupWiredInSource:true,
   realBrowserProviderProof:false,
   earlyInitializationRequiredBeforeFirebaseServices:true
  }));
 }
 const helper=snapshot.checkedFiles['portal/recaptcha-enterprise-v100m.mjs'];
 assert.ok(helper.includes("const APPROVED_HOST='physicswithsirnajam.github.io';")&&
  helper.includes("https://www.gstatic.com/firebasejs/13.1.0/firebase-app-check.js")&&
  helper.includes('new sdk.ReCaptchaEnterpriseProvider(SITE_KEY)')&&
  helper.includes('isTokenAutoRefreshEnabled:true')&&
  helper.includes('return false;'),
  'Approved Enterprise App Check SDK origin, provider and fail-open monitor-mode helper changed');
 assert.ok(!/FIREBASE_APPCHECK_DEBUG_TOKEN|DebugAppCheckProvider/.test(helper),
  'Debug App Check provider must never ship on public site');
 const enrollment=snapshot.checkedFiles['portal/academic-enrollment.js'];
 assert.ok(enrollment.includes('firebase-firestore.js')&&
  enrollment.includes('export async function readEnrollment(db,user)')&&
  enrollment.includes('export async function createPilotEnrollment(db,user,'),
  'Enrollment consumer requires separate validation');
 assert.ok(snapshot.checkedFiles['portal/app.js'].includes("from './academic-enrollment.js?v=10'"),
  'Existing account portal import to academic enrollment changed');
 assert.ok(!/\binitializeApp\s*\(/.test(enrollment),
  'An extra Firebase initializer needs explicit inventory');
 assert.ok(!snapshot.trackedPaths.some(p=>/(^|\/)CNAME$/i.test(p)),
  'Custom-domain change requires separate owner origin/provider verification');
 const owner=v100k.inspect({
  originSnapshot:v99w.readSourceSnapshot(),launchSnapshot:v99u.repositorySnapshot()
 });
 assert.equal(owner.studentReportAction,'COPY_ONLY');
 assert.equal(owner.firebase.ownerReportedAppCheckRegistration,'registered');
 assert.equal(owner.firebase.ownerReportedFirestoreAppCheckEnforcement,'not-enforced');
 assert.equal(owner.firebase.ownerReportedAuthenticationAppCheckEnforcement,'not-enforced');
 return Object.freeze({
  version:'V100-L',
  scope:'READ-ONLY GIT SOURCE + DATED OWNER-REPORTED BASELINE, not live Firebase provider proof',
  browserEntrypointCount:ENTRIES.length,
  disabledFutureInitializer:hasFuture?Object.freeze({module:provider,configuration:conditional?'EXACT_CONDITIONAL_PRODUCTION_ORIGIN':'NULL',active:conditional?null:false,providerProofReceived:false,requiresSeparateAppCheckAndActivationReview:true,pinnedDisabledModules:expectedPaths.length}):null,
  browserEntrypoints:Object.freeze(findings),
  sharedFirebaseServiceConsumer:Object.freeze(EXTRA_CONSUMERS.map(x=>({...x}))),
  originalBrowserAppCheckSetupPresent:true,
  browserAuthAndFirestorePathsAllMappedForFutureRollout:true,
  ownerReportedWebsiteHostname:owner.website.ownerReportedBrowserHostname,
  providerRegistrationStatus:'REGISTERED ENTERPRISE — OWNER SCREENSHOT',
  serviceEnforcementStatus:'NOT ENFORCED — OWNER REPORTED',
  sourceBrowserInitializationAttemptWired:true,
  shouldMonitorAllFourEntrypointsBeforeEnforcement:true,
  futureCustomDomainRequiresHostnameReview:true,
  realProviderProofReceived:false,
  firebaseConsoleIndependentlyQueried:false,
  studentReportAction:'COPY ONLY',
  liveReportSendingEnabled:false,
  safeToEnforceAppCheck:false,
  status:'HOLD — CLIENT INITIALIZER WIRED; ENFORCEMENT OFF, GENUINE POSITIVE TOKEN NOT VERIFIED, SEND COPY ONLY'
 });
}
function main(){
 try{
  const report=inspect(sourceSnapshot());
  const dir=path.resolve(ROOT,'qa-artifacts/grade11-appcheck-entrypoints-v100l');
  fs.mkdirSync(dir,{recursive:true});
  fs.writeFileSync(path.join(dir,'source-inventory.json'),JSON.stringify(report,null,2)+'\n');
  console.log('V100-L PASS: four Firebase-init entrypoints all call approved early App Check starter; enrollment consumer mapped.');
  console.log('V100-L HOLD: owner screenshot shows registered provider, no verified positive token; Copy only, NO enforcement.');
 }catch(e){
  console.error('V100-L FAILED: '+String(e.message||e).slice(0,330));process.exitCode=1;
 }
}
module.exports=Object.freeze({VERSION,ENTRIES,EXTRA_CONSUMERS,sourceSnapshot,inspect});
if(require.main===module)main();
