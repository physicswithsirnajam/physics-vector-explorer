// Prepared provider path only. Actual enforcement requires separately authorized
// rules, project, resource and named HTTPS tests. No client-side grant is trusted.
import config from './protected-unit11-config.mjs';
const RESOURCE='unit11-1-first10';
export const configured=Boolean(config&&config.origin===location.origin&&
 location.protocol==='https:'&&
 /^[a-z0-9-]+$/.test(config.firebaseConfig?.projectId||''));
let auth,authSdk,appCheck=null,checkSdk=null;
async function getSession(){
 if(!configured)throw Error('Protected Unit 11.1 remains unavailable pending protected publication.');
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
export async function observe(onChange){
 const a=await getSession();
 return authSdk.onAuthStateChanged(a,u=>onChange(u?.uid||null));
}
export async function read(){
 const a=await getSession(),u=a.currentUser;
 if(!u?.uid||!u.emailVerified)throw Error('Verified sign-in and active Grade XI entitlement required.');
 const token=await u.getIdToken(true);
 if(a.currentUser?.uid!==u.uid)throw Error('Session changed');
 const headers={'Authorization':'Bearer '+token};
 if(config.appCheckSiteKey)headers['X-Firebase-AppCheck']=(await checkSdk.getToken(appCheck,true)).token;
 const base='https://firestore.googleapis.com/v1/projects/'+config.firebaseConfig.projectId+'/databases/(default)/documents/protectedGrade11Practice/'+RESOURCE;
 const res=await fetch(base,{method:'GET',headers,cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});
 if(!res.ok||a.currentUser?.uid!==u.uid)throw Error('Protected access unavailable or revoked.');
 const doc=await res.json();
 if(doc.name!==('projects/'+config.firebaseConfig.projectId+'/databases/(default)/documents/protectedGrade11Practice/'+RESOURCE)||
    doc.fields?.active?.booleanValue!==true||doc.fields?.grade?.integerValue!=='11'||
    doc.fields?.resource?.stringValue!==RESOURCE||typeof doc.fields?.payload?.stringValue!=='string')throw Error('Protected document invalid');
 return {uid:u.uid,payload:doc.fields.payload.stringValue};
}
