/* Physics with Sir Najam • Portal V3 • optional learner-owned practice save.
   Browser-graded SELF-PRACTICE data only; NEVER treat as secure exam marks.
   Firebase rules must independently enforce ownership and schema. */
import {firebaseConfig} from './firebase-config.js';
import {initializeAppCheckBeforeServices} from './recaptcha-enterprise-v100m.mjs';
import {initializeApp,getApp,getApps} from 'https://www.gstatic.com/firebasejs/13.1.0/firebase-app.js';
import {getAuth,onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/13.1.0/firebase-auth.js';
import {getFirestore,collection,addDoc,serverTimestamp} from 'https://www.gstatic.com/firebasejs/13.1.0/firebase-firestore.js';
const $=id=>document.getElementById(id);
// V306: fail closed before any Firebase Auth/Firestore initialization for Unit 7.
// Deep links ?unit=7 and mixed ?units=1,7 are equally prohibited.
const v306Query=new URLSearchParams(location.search);
const protectedRoute=window.PSNProtectedUnit11?.parseRoute(v306Query);
const protectedUnit11=v306Query.has('protected')||!protectedRoute?.valid||protectedRoute.protectedRequest;
const forbiddenProtectedRecord=r=>Number(r?.unit)===11||Array.isArray(r?.units)&&r.units.some(u=>Number(u)===11)||Array.isArray(r?.questionResults)&&r.questionResults.some(q=>/^(XI-U11-|XI-U09-PRIVATE-GAP-|XI-U10-PRIVATE-GAP-)/.test(String(q?.id||'')));
const v306ContainsUnit7=(v306Query.get('units')??v306Query.get('unit')??'').split(',').includes('7');
// V326: Unit8 is equally ungraded and excluded before Firebase initializes.
const v326ContainsUnit8=(v306Query.get('units')??v306Query.get('unit')??'').split(',').includes('8');
const v437ProvisionalUnit=(v306Query.get('units')??v306Query.get('unit')??'').split(',').some(x=>['9','10'].includes(x.trim()));
const button=$('save-result'),status=$('save-result-status');
let auth=null,db=null,record=null,saved=false,uploading=false,lastSaveError='';
function say(s){status.textContent=s;}
function updateButton(){
 const user=auth?.currentUser;
 const supported=!protectedUnit11&&!forbiddenProtectedRecord(record)&&!v437ProvisionalUnit&&!v306ContainsUnit7&&!v326ContainsUnit8&&(!record||[1,2].includes(record.unit));
 button.disabled=!record||!supported||saved||uploading||!user||!user.emailVerified;
 if(v437ProvisionalUnit){say('Unit 9 or 10 provisional self-practice is not eligible for cloud result saving. Use Print / Save Results as PDF.');return;}
 if(v326ContainsUnit8){say('Unit 8 original provisional MCQ self-practice is not eligible for Firebase grades. Use Print / Save Results as PDF; this is not a school exam.');return;}
 if(v306ContainsUnit7){say('Unit 7 provisional self-practice is not eligible for Firebase results. Use Print / Save Results as PDF; this is not a school grade.');return;}
 if(record&&!supported){
  const message=Array.isArray(record.units)&&record.units.length>1
   ?'Cloud saving for combined-unit practice is not active yet. You can print or save your completed self-practice report as a PDF.'
   :'Private cloud saving for Units 3–5 is coming later. You can print or save this self-practice report as a PDF.';
  say(message);return;
 }
 if(!record)return;
 if(saved){say('Saved successfully. Open your portal to see My Physics Progress.');return;}
 if(lastSaveError){say(lastSaveError);return;}
 if(!user){say('Not signed in. Sign in through the Portal, return here, and you can save this result.');return;}
 if(!user.emailVerified){say('Please verify your account email before saving.');return;}
 if(!uploading)say('Ready to save this self-practice result to your account.');
}
window.addEventListener('psn:practice-finished',event=>{
 if(protectedUnit11||forbiddenProtectedRecord(event.detail))return;
 record=event.detail;saved=false;uploading=false;lastSaveError='';updateButton();
});
// V100-M: optional App Check runs before saved-practice Firebase services.
void (async()=>{
 if(protectedUnit11){button.disabled=true;return;}
 if(v437ProvisionalUnit){updateButton();return;}
 if(v326ContainsUnit8){updateButton();return;}
 if(v306ContainsUnit7){updateButton();return;}
 try{
  if(Object.values(firebaseConfig).some(v=>typeof v!=='string'||!v.trim()||v.includes('REPLACE_')))throw Error('Firebase settings are incomplete');
  const app=getApps().length?getApp():initializeApp(firebaseConfig);
  await initializeAppCheckBeforeServices(app);
  auth=getAuth(app);db=getFirestore(app);
  onAuthStateChanged(auth,()=>updateButton());
 }catch(error){say('Account saving is unavailable. The test will still work normally. Check the portal Firebase configuration.');}
})();
button.addEventListener('click',async()=>{
 const user=auth?.currentUser;
 if(protectedUnit11||forbiddenProtectedRecord(record))return;
 if(v437ProvisionalUnit)return;
 if(v326ContainsUnit8)return;
 if(v306ContainsUnit7||uploading||saved||!record||!user||!user.emailVerified||!db)return;
 uploading=true;lastSaveError='';updateButton();say('Saving your practice result…');
 try{
  // Explicit allowlist ensures no UI or privileged profile attributes are sent.
  const payload={
   schemaVersion:1,kind:'self-practice',grade:11,unit:record.unit,
   bankVersion:String(record.bankVersion||'unknown').slice(0,120),
   createdAt:serverTimestamp(),
   questionCount:record.questionCount,correctCount:record.correctCount,skippedCount:record.skippedCount,
   arrangement:record.arrangement,selection:record.selection,scope:record.scope,
   questionResults:record.questionResults
  };
  if(![1,2].includes(payload.unit)||record.grade!==11)throw Error('Unexpected practice unit. This result was not saved.');
  if(payload.questionResults.length!==payload.questionCount)throw Error('Question record count mismatch');
  // Rules check the authenticated UID in the document path.
  await addDoc(collection(db,'users',user.uid,'attempts'),payload);
  saved=true;say('Saved successfully. Open the Student Portal to see your history.');
 }catch(error){
  lastSaveError='Not saved. Check your internet connection and published V3 Firestore rules, then try again. ('+String(error?.code||'save-error')+')';
 }finally{uploading=false;updateButton();}
});
