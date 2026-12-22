// Read-only one-resource bridge for independent review. No provider initialization.
export const RESOURCE=Object.freeze({
  id:'unit2-formula-sheet', course:'grade-xi-fbise-physics', grade:11, board:'fbise',
  legacy:'/portal/unit-02-formula-sheet.html',
  endpoint:'/api/courses/grade-xi-fbise-physics/resources/unit2-formula-sheet'
});
const invalidAuth = new Set(['auth/id-token-expired','auth/id-token-revoked',
  'auth/invalid-id-token','auth/user-disabled','auth/user-not-found','auth/argument-error']);
const validUid=s=>typeof s==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(s);
const active=(x,t)=>x?.status==='active'&&Number.isSafeInteger(x.startsAt)&&Number.isSafeInteger(x.endsAt)&&x.startsAt<=t&&t<x.endsAt;

export const pathOf=Object.freeze({
  enrollment:uid=>`academicEnrollments/${uid}`,
  grant:uid=>`psnDeliveryReviewGrants/${uid}/resources/${RESOURCE.id}`,
  lesson:`psnDeliveryReviewPayloads/${RESOURCE.id}`
});

export function makeRun14Bridge({auth, makeStore, serverProject, clock=()=>Math.floor(Date.now()/1000)}){
  if(typeof makeStore!=='function'||typeof auth?.verifyIdToken!=='function'||typeof serverProject!=='string'||
     auth.app?.options?.projectId!==serverProject) throw new Error('Unpinned sign-in provider');
  // Composition root must supply a pinned environment and provider store.
  // This package never creates it or supplies an endpoint/service credential.
  const store=makeStore({projectId:serverProject});
  if(typeof store?.runTransaction!=='function'||typeof store?.doc!=='function') throw new Error('Unpinned storage adapter');

  const okEnrollment=(doc,uid)=>doc?.uid===uid&&doc.grade===11&&doc.board==='fbise'&&
    doc.status==='active'&&doc.type==='independent';
  const eligibleGrant=(doc,uid,now)=>active(doc,now)&&doc.uid===uid&&doc.grade===11&&doc.board==='fbise'&&
    doc.course===RESOURCE.course&&doc.resource===RESOURCE.id&&doc.basis==='free';
  const short=(v,limit)=>typeof v==='string' ? Array.from(v).slice(0,limit).join('') : '';

  async function authorizedBody(uid,expires){
    return store.runTransaction(async tx=>{
      async function read(path){
        const s=await tx.get(store.doc(path));
        return s.exists?s.data():null;
      }
      const before=clock();
      if(!Number.isSafeInteger(before)) throw new Error('Unavailable security clock');
      if(expires<=before) return [401,{error:'Sign-in required'}];
      // This exact legacy shape is the existing enrollment authority, NOT a resource grant.
      const enrollment=await read(pathOf.enrollment(uid));
      if(!okEnrollment(enrollment,uid)) return [403,{error:'Access unavailable'}];
      const grant=await read(pathOf.grant(uid));
      if(!eligibleGrant(grant,uid,before)) return [403,{error:'Access unavailable'}];
      const lesson=await read(pathOf.lesson);
      const after=clock();
      if(!Number.isSafeInteger(after)) throw new Error('Unavailable security clock');
      if(expires<=after) return [401,{error:'Sign-in required'}];
      if(!eligibleGrant(grant,uid,after)) return [403,{error:'Access unavailable'}];
      // Same visible text schema as course-lesson.js; deliberately NOT in the existing
      // client queryable courseLessons collection or inherited Firebase page.
      if(lesson?.grade!==11||lesson.board!=='fbise'||lesson.unit!==2||
         lesson.status!=='published'||lesson.type!=='lesson'||lesson.accessTier!=='enrolled'||
         typeof lesson.body!=='string'||!lesson.body.trim()||Buffer.byteLength(lesson.body)>90000) {
        return [404,{error:'Resource unavailable'}];
      }
      return [200,{id:RESOURCE.id,grade:11,board:'fbise',unit:2,
        title:short(lesson.title,160),summary:short(lesson.summary,500),slo:short(lesson.slo,50),body:lesson.body}];
    },{maxAttempts:1}); // no stale readOnly mode, no transaction writes
  }

  return async (request,response)=>{
    function send(code,data){
      const body=Buffer.from(JSON.stringify(data));
      response.writeHead(code,{'Content-Type':'application/json; charset=utf-8',
        'Content-Length':body.length,'Cache-Control':'private, no-store, max-age=0',
        'Vary':'Authorization','X-Content-Type-Options':'nosniff',
        'Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'",
        'Referrer-Policy':'no-referrer',...(code===405?{Allow:'GET, HEAD'}:{})});
      response.end(request.method==='HEAD'?undefined:body);
    }
    if(request.method!=='GET'&&request.method!=='HEAD')return send(405,{error:'Method not allowed'});
    if(request.url!==RESOURCE.endpoint)return send(404,{error:'Not found'});
    const values=request.headersDistinct?.authorization??[];
    if(values.length!==1||values[0].length>12000)return send(401,{error:'Sign-in required'});
    const candidate=/^Bearer ([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/.exec(values[0])?.[1];
    if(!candidate)return send(401,{error:'Sign-in required'});
    try{
      // This is the official verifier, not custom JWT parsing. Caller claims are not authorization.
      const identity=await auth.verifyIdToken(candidate,true);
      const t=clock();
      if(!Number.isSafeInteger(t))throw new Error('Unavailable security clock');
      if(!validUid(identity?.uid)||identity.uid!==identity.sub||identity.aud!==serverProject||
         identity.iss!==`https://securetoken.google.com/${serverProject}`||identity.firebase?.tenant!==undefined||
         !Number.isSafeInteger(identity.exp)||identity.exp<=t)return send(401,{error:'Sign-in required'});
      if(identity.email_verified!==true)return send(403,{error:'Access unavailable'});
      return send(...await authorizedBody(identity.uid,identity.exp));
    }catch(e){
      if(invalidAuth.has(e?.code))return send(401,{error:'Sign-in required'});
      return send(503,{error:'Authorization temporarily unavailable'});
    }
  };
}
