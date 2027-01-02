// Prepared provider path only. Actual enforcement requires separately authorized
// rules, project, resource and named HTTPS tests. No client-side grant is trusted.
import config from './protected-unit11-config.mjs';
const RESOURCE='unit11-1-first10';
const EIGHT='unit09-10-approved-eight';
const OPTIONAL=new Set(['units03-06-11to14-reviewed-thirty-nine','units11to14-reviewed-thirty-four','units11to14-reviewed-fifty-four','unit11-reviewed-seventy-one-a','unit11-reviewed-seventy-one-b','unit11-reviewed-seventy-one-c','units12-14-reviewed-sixty-two']);
const ALLOWED=new Set([RESOURCE,EIGHT,"unit11-2-reviewed-ten","unit12-1-reviewed-ten","unit13-1-reviewed-eight","unit14-1-reviewed-three","unit12-2-reviewed-eight","unit13-2-reviewed-six","unit14-2-reviewed-three","unit11-3-reviewed-sixteen",...OPTIONAL]);
const originConfigured=Boolean(config&&config.origin===location.origin&&
 location.protocol==='https:'&&
 /^[a-z0-9-]+$/.test(config.firebaseConfig?.projectId||''));
// Legacy Unit 11 config remains supported; new resource requires explicit scope.
export const configuredFor=resource=>ALLOWED.has(resource)&&originConfigured&&
 (Array.isArray(config.resources)?config.resources.includes(resource):resource===RESOURCE);
export const configured=configuredFor(RESOURCE);
let auth,authSdk,appCheck=null,checkSdk=null;
async function getSession(resource){
 if(!configuredFor(resource))throw Error('Protected Unit 11.1 remains unavailable pending protected publication.');
 if(!auth){
  const appSdk=await import('https://www.gstatic.com/firebasejs/13.1.0/firebase-app.js');
  authSdk=await import('https://www.gstatic.com/firebasejs/13.1.0/firebase-auth.js');
  const app=appSdk.getApps().length?appSdk.getApp():appSdk.initializeApp(config.firebaseConfig);
  if(app.options.projectId!==config.firebaseConfig.projectId)throw Error('Provider project mismatch');
  // The authorized origin may opt into its own App Check registration; never use
  // a production key or initialize a new provider in this preparation.
  if(config.appCheckSiteKey){
   checkSdk=await import('https://www.gstatic.com/firebasejs/13.1.0/firebase-app-check.js');
   try{appCheck=checkSdk.getAppCheck(app)}catch{appCheck=checkSdk.initializeAppCheck(app,{provider:new checkSdk.ReCaptchaEnterpriseProvider(config.appCheckSiteKey),isTokenAutoRefreshEnabled:false})}
  }
  auth=authSdk.getAuth(app);
  await auth.authStateReady();
 }
 return auth;
}
export async function observe(onChange,resource=RESOURCE){
 const a=await getSession(resource);
 return authSdk.onAuthStateChanged(a,u=>onChange(u?.uid||null));
}
export async function read(resource=RESOURCE){
 const a=await getSession(resource),u=a.currentUser;
 if(!u?.uid||!u.emailVerified)throw Error('Verified sign-in and active Grade XI entitlement required.');
 const token=await u.getIdToken(true);
 if(a.currentUser?.uid!==u.uid)throw Error('Session changed');
 const headers={'Authorization':'Bearer '+token};
 if(config.appCheckSiteKey)headers['X-Firebase-AppCheck']=(await checkSdk.getToken(appCheck,false)).token;
 const base='https://firestore.googleapis.com/v1/projects/'+config.firebaseConfig.projectId+'/databases/(default)/documents/protectedGrade11Practice/'+resource;
 const res=await fetch(base,{method:'GET',headers,cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});
 if(a.currentUser?.uid!==u.uid)throw Error('Protected access unavailable or revoked.');
 if(!res.ok){const e=Error('Protected access unavailable or revoked.');if(OPTIONAL.has(resource)&&(res.status===403||res.status===404))e.code='PSN_OPTIONAL_UNAVAILABLE';throw e}
 const doc=await res.json();
 // Response parsing may yield after a sign-out or identity change. Recheck before returning bytes.
 if(a.currentUser!==u||a.currentUser?.uid!==u.uid||!a.currentUser?.emailVerified)throw Error('Session changed');
 if(doc.name!==('projects/'+config.firebaseConfig.projectId+'/databases/(default)/documents/protectedGrade11Practice/'+resource)||
    doc.fields?.active?.booleanValue!==true||doc.fields?.grade?.integerValue!=='11'||
    doc.fields?.resource?.stringValue!==resource||typeof doc.fields?.payload?.stringValue!=='string')throw Error('Protected document invalid');
 return {uid:u.uid,payload:doc.fields.payload.stringValue};
}
