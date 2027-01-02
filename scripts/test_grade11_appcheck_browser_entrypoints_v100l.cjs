#!/usr/bin/env node
'use strict';
/** V100-L real-source inventory + adversarial offline mutations, no live Firebase. */
const assert=require('node:assert/strict');
const audit=require('./audit_grade11_appcheck_browser_entrypoints_v100l.cjs');
const snapshot=audit.sourceSnapshot();
const groups=[];
function pass(s){groups.push(s);console.log('V100-L PASS:',s);}
function changeFile(p,edit){
 const files={...snapshot.checkedFiles,[p]:edit(snapshot.checkedFiles[p])};
 const js={...snapshot.javascriptFiles};
 if(Object.hasOwn(js,p))js[p]=files[p];
 return {...snapshot,checkedFiles:files,javascriptFiles:js};
}
function mustReject(name,record){
 assert.throws(()=>audit.inspect(record),undefined,name);
}
function main(){
 const report=audit.inspect(snapshot);
 assert.equal(report.version,'V100-L');
 assert.equal(report.browserEntrypointCount,4);
 assert.deepEqual(report.browserEntrypoints.map(x=>x.module),[
  'portal/app.js','portal/attempt-sync.js','portal/course-lesson.js','portal/secure-lesson.js'
 ]);
 assert.ok(report.browserEntrypoints.every(x=>
  x.pinnedFirebaseWebSdk==='13.1.0'&&
  x.appCheckEarlyStartupWiredInSource===true&&x.realBrowserProviderProof===false));
 pass('four actual HTML module links each initialize Firebase 13.1.0 after approved App Check bootstrap');

 assert.equal(report.sharedFirebaseServiceConsumer.length,1);
 assert.equal(report.sharedFirebaseServiceConsumer[0].module,'portal/academic-enrollment.js');
 assert.equal(report.sharedFirebaseServiceConsumer[0].importedBy,'portal/app.js');
 pass('academic-enrollment consumes caller-provided Firestore instance; no fifth standalone entrypoint');

 for(const e of audit.ENTRIES){
  mustReject('missing HTML link '+e.page,changeFile(e.page,s=>
   s.replace('src="'+e.script+'"','src="./missing-module.js"')));
  mustReject('mismatched version '+e.module,changeFile(e.module,s=>
   s.replace('firebasejs/13.1.0/firebase-auth.js','firebasejs/12.0.0/firebase-auth.js')));
 }
 pass('source drift in any of the four page/module links or Firebase SDK versions fails closed');

 for(const e of audit.ENTRIES){
  mustReject('missing known initializer '+e.module,changeFile(e.module,s=>
   s.replace(e.initializer,'/* no firebase application initialization */')));
  mustReject('unapproved duplicate App Check initializer '+e.module,changeFile(e.module,s=>
   s+'\ninitializeAppCheck(app,{provider:new ReCaptchaEnterpriseProvider("UNKNOWN")});\n'));
  mustReject('removed approved App Check startup '+e.module,changeFile(e.module,s=>
   s.replace('await initializeAppCheckBeforeServices(', 'await omittedAppCheckEarly(')));
  mustReject('missing approved module import '+e.module,changeFile(e.module,s=>
   s.replace("from './recaptcha-enterprise-v100m.mjs'","from './unapproved-provider.mjs'")));
 }
 pass('missing Firebase/App Check initialization and unapproved duplicate provider are refused on every route');

 const phantom='shared/accidental-firebase-init.js';
 const extra="import {initializeApp} from 'https://www.gstatic.com/firebasejs/13.1.0/firebase-app.js';\n"+
  "const app=initializeApp(firebaseConfig);";
 mustReject('untracked fifth Firebase entrypoint',{
  ...snapshot,trackedPaths:snapshot.trackedPaths.concat([phantom]),
  javascriptFiles:{...snapshot.javascriptFiles,[phantom]:extra}
 });
 pass('fifth unreviewed Firebase browser initializer requires a new inventory update');

 if(report.disabledFutureInitializer){
  assert.equal(report.disabledFutureInitializer.module,'shared/protected-unit11-provider.mjs');
  const conditional=report.disabledFutureInitializer.configuration==='EXACT_CONDITIONAL_PRODUCTION_ORIGIN';
  assert.ok(conditional||report.disabledFutureInitializer.configuration==='NULL');
  assert.equal(report.disabledFutureInitializer.active,conditional?null:false);
  assert.equal(report.disabledFutureInitializer.providerProofReceived,false);
  assert.equal(report.disabledFutureInitializer.requiresSeparateAppCheckAndActivationReview,true);
  const altered=(p,edit)=>({...snapshot,javascriptFiles:{...snapshot.javascriptFiles,[p]:edit(snapshot.javascriptFiles[p])}});
  mustReject('active future config must require independent review',altered('shared/protected-unit11-config.mjs',
   s=>s+'\n// unreviewed configuration mutation'));
  if(conditional){
   mustReject('mixed historical provider and conditional config',altered('shared/protected-unit11-provider.mjs',s=>s.replace('getToken(appCheck,false)','getToken(appCheck,true)')));
   const oldNull="// HOLD: no named HTTPS owner-approved configuration or protected publication.\n// This public shell must remain null until separately authorized integration.\n// Future exact configuration: {origin, firebaseConfig} for the reviewed provider.\n// No data, answer keys, test identities, privileged credentials or static fallback.\nexport default null;\n";
   mustReject('mixed historical null config and conditional provider',altered('shared/protected-unit11-config.mjs',()=>oldNull));
   const old=altered('shared/protected-unit11-config.mjs',()=>oldNull);
   old.javascriptFiles['shared/protected-unit11-provider.mjs']=old.javascriptFiles['shared/protected-unit11-provider.mjs'].replace('getToken(appCheck,false)','getToken(appCheck,true)');
   if(report.disabledFutureInitializer.pinnedDisabledModules===12){
    // Reconstruct exact historic no-cohort fixture, not a mixed successor/null configuration.
    // For the exact protected121 successor, reconstruct its immutable historic provider only for this historical fixture.
    old.javascriptFiles['shared/protected-unit11-provider.mjs']=old.javascriptFiles['shared/protected-unit11-provider.mjs']
      .replace("const OPTIONAL=new Set(['units03-06-11to14-reviewed-thirty-nine','units11to14-reviewed-thirty-four','units11to14-reviewed-fifty-four','unit11-reviewed-seventy-one-a','unit11-reviewed-seventy-one-b','unit11-reviewed-seventy-one-c','units12-14-reviewed-sixty-two']);\n",'')
      .replace("const OPTIONAL=new Set(['units03-06-11to14-reviewed-thirty-nine','units11to14-reviewed-thirty-four','units11to14-reviewed-fifty-four']);\n",'')
      .replace("const OPTIONAL=new Set(['units03-06-11to14-reviewed-thirty-nine','units11to14-reviewed-thirty-four']);\n",'')
      .replace("OPTIONAL.has(resource)&&","resource===OPTIONAL&&")
      .replace("const OPTIONAL='units03-06-11to14-reviewed-thirty-nine';\n",'')
      .replace(" if(a.currentUser?.uid!==u.uid)throw Error('Protected access unavailable or revoked.');\n if(!res.ok){const e=Error('Protected access unavailable or revoked.');if(resource===OPTIONAL&&(res.status===403||res.status===404))e.code='PSN_OPTIONAL_UNAVAILABLE';throw e}"," if(!res.ok||a.currentUser?.uid!==u.uid)throw Error('Protected access unavailable or revoked.');");
    old.javascriptFiles['shared/protected-unit11-provider.mjs']=old.javascriptFiles['shared/protected-unit11-provider.mjs'].replace(/^const ALLOWED=new Set\(\[RESOURCE,EIGHT,.*\]\);$/m,'const ALLOWED=new Set([RESOURCE,EIGHT]);');
    const cohortPaths=['shared/protected-cohort-descriptors.mjs','shared/protected-cohorts-route.mjs','shared/protected-cohorts-ui.mjs','shared/protected-old-bridge.mjs','shared/protected-practice-v2.mjs'];
    old.trackedPaths=old.trackedPaths.filter(p=>!cohortPaths.includes(p));
    for(const p of cohortPaths)delete old.javascriptFiles[p];
    old.checkedFiles={...old.checkedFiles};
    for(const [page,base] of [['build-your-physics-test.html','./shared/'],['practice-engine/index.html','../shared/']]){
     const before='import(new URLSearchParams(location.search).get("protected")==="cohorts-v2"?"'+base+'protected-cohorts-ui.mjs":"'+base+'protected-eight-ui.mjs")';
     old.checkedFiles[page]=old.checkedFiles[page].replace(before,'import("'+base+'protected-eight-ui.mjs")');
    }
   }
   const historical=audit.inspect(old);assert.equal(historical.disabledFutureInitializer.configuration,'NULL');assert.equal(historical.disabledFutureInitializer.active,false);
  }
  mustReject('provider auto-initialization guard must remain exact',altered('shared/protected-unit11-provider.mjs',
   s=>s.replace('if(!configuredFor(resource))throw Error','if(false)throw Error')));
  mustReject('future client changed',altered('shared/protected-unit11.js',s=>s+'\n// mutation'));
  mustReject('missing future shell route link',changeFile('build-your-physics-test.html',s=>
   s.replace('src="shared/protected-unit11.js"','src="shared/changed-protected-unit11.js"')));
  mustReject('missing future config path',{...snapshot,trackedPaths:snapshot.trackedPaths.filter(p=>p!=='shared/protected-unit11-config.mjs')});
  const cohortPaths=['shared/protected-cohort-descriptors.mjs','shared/protected-cohorts-route.mjs','shared/protected-cohorts-ui.mjs','shared/protected-old-bridge.mjs','shared/protected-practice-v2.mjs'];
  const protected82=snapshot.trackedPaths.includes(cohortPaths[0]);
  assert.equal(report.disabledFutureInitializer.pinnedDisabledModules,protected82?12:7);
  if(protected82)for(const p of cohortPaths){
   mustReject('protected82 exact module changed '+p,altered(p,s=>s+'\n// mutation'));
   mustReject('protected82 exact module removed '+p,{...snapshot,trackedPaths:snapshot.trackedPaths.filter(x=>x!==p)});
  }
  for(const p of ['shared/protected-eight-provider.mjs','shared/protected-eight-route.mjs','shared/protected-eight-ui.mjs','shared/protected-eight.mjs']){
   mustReject('future eight module changed '+p,altered(p,s=>s+'\n// mutation'));
   mustReject('future eight module removed '+p,{...snapshot,trackedPaths:snapshot.trackedPaths.filter(x=>x!==p)});
  }
  for(const page of ['build-your-physics-test.html','practice-engine/index.html']){
   mustReject('inert legacy source executes without guard '+page,changeFile(page,s=>s.replace('type="text/plain" id="psn-legacy-classic-source"','type="text/javascript" id="psn-legacy-classic-source"')));
   mustReject('legacy protected-route guard removed '+page,changeFile(page,s=>s.replace('if(!new URLSearchParams(location.search).has("protected")){','if(true){')));
   mustReject('legacy accepts non-static script text '+page,changeFile(page,s=>s.replace('legacy.textContent=source.textContent;','legacy.textContent=location.search;')));
   mustReject('protected-entry guard removed '+page,changeFile(page,s=>s.replace('if(new URLSearchParams(location.search).has("protected")){','if(true){')));
  }
  mustReject('eight card exposed before authorization',changeFile('portal/index.html',s=>s.replace('id="protected-eight-card" hidden','id="protected-eight-card"')));
  mustReject('eight card provider check removed',changeFile('portal/app.js',s=>s.replace('if(!provider.configured)return;','if(false)return;')));
  mustReject('protected query persistence guard removed',changeFile('portal/attempt-sync.js',s=>s.replace("v306Query.has('protected')||",'')));
  pass('exact historical null and conditional configuration pairs; unreviewed mutations rejected, four legacy entrypoints unchanged, no provider activation proof');
  pass('seven exact dormant module pins and explicit protected/legacy route, enrolled discovery and persistence mutations rejected');
 }

 mustReject('enrollment module detached',changeFile('portal/app.js',s=>
  s.replace("from './academic-enrollment.js?v=617'","from './wrong-enrollment.js'")));
 mustReject('enrollment unexpectedly gets own Firebase application',
  changeFile('portal/academic-enrollment.js',s=>
   s+'\nconst app=initializeApp(firebaseConfig);\n'));
 pass('shared academic enrollment remains accounted for within student portal Auth/Firestore access');

 mustReject('new custom domain',{...snapshot,
  trackedPaths:snapshot.trackedPaths.concat(['CNAME'])});
 mustReject('changed public app config',
  changeFile('portal/firebase-config.js',s=>
   s.replace('physics-with-sir-najam-portal.firebaseapp.com','unapproved.example.net')
  ));
 pass('domain and public Firebase configuration changes require explicit owner review');

 assert.equal(report.providerRegistrationStatus,'REGISTERED ENTERPRISE — OWNER SCREENSHOT');
 assert.equal(report.serviceEnforcementStatus,'NOT ENFORCED — OWNER REPORTED');
 assert.equal(report.originalBrowserAppCheckSetupPresent,true);
 assert.equal(report.firebaseConsoleIndependentlyQueried,false);
 assert.equal(report.realProviderProofReceived,false);
 assert.equal(report.safeToEnforceAppCheck,false);
 assert.equal(report.studentReportAction,'COPY ONLY');
 assert.equal(report.liveReportSendingEnabled,false);
 pass('registered provider is owner-observed; no actual signed positive token, enforcement or Send is claimed');

 console.log('V100-L FINISHED: '+groups.length+
  ' OFFLINE inventory/regression groups passed; no service setting changed.');
}
try{main();}catch(e){console.error('V100-L FAILED: '+String(e.message||e).slice(0,330));process.exitCode=1;}
