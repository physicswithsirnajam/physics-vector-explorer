// Only served by the loopback reviewer. Never selected by the production portal.
import {fixtureState} from './fixture-mode.mjs';
if (location.hostname !== '127.0.0.1') throw new Error('Synthetic review only.');
const fail=()=>{ throw new Error('No authentication writes in this synthetic review.'); };
const person={uid:'review-fixture',displayName:'Synthetic reviewer',email:'review@example.invalid',emailVerified:true,
  getIdTokenResult:async()=>({claims:{}})};
const auth={currentUser:fixtureState==='signed-out'?null:person};
const observers=new Set();
export const initializeApp=()=>Object.freeze({synthetic:true}),getAuth=()=>auth,getFirestore=()=>({});
export const onAuthStateChanged=(a,notify)=>{observers.add(notify);queueMicrotask(()=>notify(a.currentUser));return ()=>observers.delete(notify);};
export const signOut=async()=>{auth.currentUser=null;for(const f of observers)f(null);};
export const GoogleAuthProvider=class {},signInWithPopup=fail,createUserWithEmailAndPassword=fail,
 signInWithEmailAndPassword=fail,sendEmailVerification=fail,sendPasswordResetEmail=fail,updateProfile=fail,reload=fail;
export const doc=(...a)=>a,collection=(...a)=>a,query=(...a)=>a,orderBy=()=>null,limit=()=>null,startAfter=()=>null;
export const getDoc=async()=>({exists:()=>true,data:()=>({displayName:'Synthetic reviewer'})});
export const getDocFromServer=async()=>({
 exists:()=>fixtureState==='enrolled',
 data:()=>({uid:person.uid,grade:11,board:'fbise',status:'active',type:'independent'})
});
export const getDocs=async()=>({docs:[],empty:true}),setDoc=fail,serverTimestamp=()=>null;
