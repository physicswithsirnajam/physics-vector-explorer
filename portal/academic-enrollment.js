/* Academic enrollment V10: a verified learner self-creates ONE FBISE grade enrollment (IX–XII).
   No browser code can grant teacher/admin permissions, memberships or promotions.
   Firestore rules, not this JavaScript, enforce the actual restrictions. */
import {doc,getDocFromServer,setDoc,serverTimestamp} from 'https://www.gstatic.com/firebasejs/13.1.0/firebase-firestore.js';
const COLLECTION='academicEnrollments';
export const PILOT_GRADE=11; // Legacy default retained for existing callers.
export const PHYSICS_GRADES=Object.freeze([9,10,11,12]);
export const PILOT_BOARD='fbise';
export async function readEnrollment(db,user){
 if(!db||!user?.uid||!user?.emailVerified)throw new Error('Verified login required');
 const snap=await getDocFromServer(doc(db,COLLECTION,user.uid));
 if(!snap.exists())return null;
 const data=snap.data();
 if(data.uid!==user.uid||!PHYSICS_GRADES.includes(data.grade)||data.board!==PILOT_BOARD||data.status!=='active'||data.type!=='independent')throw new Error('Enrollment requires administrator review');
 return data;
}
export async function createPilotEnrollment(db,user,{grade,board,institution}){
 if(!db||!user?.uid||!user?.emailVerified)throw new Error('Verified login required');
 const selected=Number(grade);
 if(!PHYSICS_GRADES.includes(selected)||!['9','10','11','12'].includes(String(grade))||board!==PILOT_BOARD)throw new Error('Choose one supported FBISE Physics grade');
 if(typeof institution!=='string'||institution.length>120)throw new Error('Institution name must be 120 characters or less');
 const clean=institution.trim();
 if(clean.length>120)throw new Error('Institution name is too long');
 // setDoc creates the document. Repeat calls become updates, denied by rules.
 await setDoc(doc(db,COLLECTION,user.uid),{
   uid:user.uid,grade:selected,board:PILOT_BOARD,
   institution:clean,status:'active',type:'independent',enrolledAt:serverTimestamp()
 });
 return readEnrollment(db,user);
}
