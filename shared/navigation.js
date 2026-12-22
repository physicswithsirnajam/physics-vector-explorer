/* Physics with Sir Najam V68 global public navigation.
 * An accessible, collapsible unit/resource drawer. It is navigation ONLY:
 * no login authority, data writes, academic approval or protected content grants.
 * Unit/resource links are derived from the already-public course catalogue.
 */
(() => {
  'use strict';
  const script=document.currentScript;
  if(!script || document.getElementById('psn-global-nav'))return;
  const root=new URL('../',script.src);
  const here=location.pathname;
  const enrolledShell=script.hasAttribute('data-psn-workspace-navigation');
  // Context mode only rearranges existing public study links. Never grants enrollment.
  const studyContext=script.hasAttribute('data-psn-study-navigation');
  const workspace=enrolledShell||studyContext;
  // V140: unit awareness from explicit unit filters, then physical learning pages.
  // Do not guess a unit for mixed-unit tests or unfiltered libraries.
  function activeUnitNumber(){
    const chosen=script.dataset.psnUnit || new URLSearchParams(location.search).get('unit');
    if(/^(?:[1-9]|1[0-4])$/.test(chosen||''))return Number(chosen);
    const match=here.match(/\/unit-0?([1-9]|1[0-4])(?=[.\/-])/);
    return match?Number(match[1]):null;
  }
  const activeUnit=activeUnitNumber();
  const e=(tag,className,text)=>{
    const node=document.createElement(tag);
    if(className)node.className=className;
    if(text!==undefined)node.textContent=text;
    return node;
  };
  /* V102: Extend the established V70 browser print watermark to the public
   * study/numerical/question pages that already use this global navigation.
   * The brand remains the owner-approved repeated diagonal text; third-party
   * linked PDFs and machine-readable data are deliberately untouched.
   * No Firebase, question bank, report-submission or answer-data interaction. */
  function attachPrintWatermark(){
    // V70 already brands MCQ practice/Progress reports. Never double-stamp.
    if(document.querySelector('.psn-print-watermark'))return;
    if(!document.querySelector('link[href*="print-watermark-v70.css"]')){
      const sheet=document.createElement('link');
      sheet.rel='stylesheet';
      sheet.href=new URL('shared/print-watermark-v70.css?v=102',root).href;
      sheet.dataset.psnPrintWatermark='v102';
      document.head.appendChild(sheet);
    }
    const mark=e('div','psn-print-watermark');
    mark.setAttribute('aria-hidden','true');
    mark.style.display='none'; // avoid a brief on-screen flash before CSS loads
    for(let i=0;i<8;i++)mark.append(e('span',null,'Physics with Sir Najam'));
    document.body.appendChild(mark);
  }
  attachPrintWatermark();
  /* V112: every page with existing shared navigation also uses native
   * superscript math presentation. Pages without navigation load V112 directly.
   * The V112 loader recognizes an existing watermark and never duplicates it. */
  if(!document.querySelector('script[data-psn-science-print-loader="v112"]')){
    const scienceScript=document.createElement('script');
    scienceScript.src=new URL('shared/sitewide-science-print-v112.js?v=112',root).href;
    scienceScript.dataset.psnSciencePrintLoader='v112';
    document.head.appendChild(scienceScript);
  }

  if(script.hasAttribute('data-psn-compact-embed') && window.self!==window.top){
    document.body.classList.add('psn-embedded-learning');
    return;
  }

  const safeHref=(raw,base)=>{
    if(typeof raw!=='string'||!raw.trim())return null;
    try{
      const url=new URL(raw,base);
      const sameOrigin=url.origin===root.origin && url.pathname.startsWith(root.pathname);
      // Student navigation is same-site only; historical sources are archived separately.
      return (url.protocol==='https:'||url.protocol==='http:')&&sameOrigin ? url.href : null;
    }catch{return null;}
  };
  const link=(target,label,key)=>({url:new URL(target,root).href,label,key});
  const primary=workspace?[
    link('portal/','Dashboard','portal'),link('portal/#learning-hub','Learning Hub','learn'),
    link('portal/#my-progress','My Progress','progress'),link('portal/simulations.html','Simulations','simulations'),
    link('numerical-laboratory/interface/','Numerical Laboratory','laboratories'),
    link('build-your-physics-test.html','Build a Test','builder'),
    link('portal/#revision-and-challenges','Revision and Challenges','workspace-revision')
  ]:null;
  const secondary=workspace?[
    ['Assessment and resources',[link('portal/exam-quick-access.html','Exam Quick Access','revision'),link('assessment-blueprint/','FBISE Blueprint','blueprint'),link('portal/textbook-resource-finder.html','Textbook Resource Finder','textbook'),link('portal/textbook-exercise-status-v216.html','Textbook exercises and assignments: status','exercise-status')]],
    ['Help',[link('student-guide.html','Student Guide','guide'),link('portal/legacy-hssc-resources.html','Notes and Concept Videos','videos')]],
    ['Account',[link('portal/#my-profile','My Profile','profile'),link('portal/#privacy-centre','Privacy and data','privacy')]]
  ]:null;
  const links=workspace?[...primary,...secondary.flatMap(group=>group[1])]:[
    link('portal/','Dashboard','portal'),
    link('portal/#my-progress','My Progress','progress'),
    link('build-your-physics-test.html','Build a Test','builder'),
    link('portal/exam-quick-access.html','Exam Quick Access','revision'),
    link('portal/#learning-hub','Learning Hub','learn'),
    link('student-guide.html','Student Guide','guide'),
    link('portal/simulations.html','Simulations','simulations'),
    link('assessment-blueprint/','FBISE Blueprint','blueprint')
  ];
  const isQuizInProgress=()=>{
    const quiz=document.querySelector('[data-psn-active-quiz]')||document.getElementById('quiz');
    const result=document.getElementById('result');
    return Boolean(quiz && !quiz.hidden && !quiz.classList.contains('hidden') &&
      (!result||result.hidden||result.classList.contains('hidden')));
  };
  function permitNavigation(event){
    if(isQuizInProgress() &&
      !window.confirm('Your test is still in progress. Leaving this page will discard unsaved answers. Continue?')){
      event.preventDefault();return false;
    }
    return true;
  }
  const nav=e('nav');nav.id='psn-global-nav';
  if(workspace)nav.classList.add('psn-workspace-global');
  if(enrolledShell)document.body.classList.add('psn-unified-workspace');
  nav.setAttribute('aria-label','Physics with Sir Najam main navigation');
  const inner=e('div','psn-nav-inner');
  const trigger=e('button','psn-nav-menu-button');
  trigger.type='button';trigger.setAttribute('aria-controls','psn-resource-drawer');
  trigger.setAttribute('aria-expanded','false');
  trigger.setAttribute('aria-label','Open unit resources menu');
  trigger.append(e('span','psn-nav-menu-icon','☰'),e('span','psn-nav-menu-text',workspace?'Workspace menu':'Units & Resources'));
  const title=e('a','psn-nav-title');title.href=links[0].url;
  title.setAttribute('aria-label','Physics with Sir Najam dashboard');
  title.addEventListener('click',permitNavigation);
  const logo=e('img');logo.src=new URL('portal/assets/physics-with-sir-najam-official-logo.png',root).href;
  logo.alt='';logo.loading='lazy';
  const brand=e('span',null,'Physics with Sir Najam');title.append(logo,brand);
  const list=e('div','psn-nav-links');
  const globalAnchors=[];
  function globalLink(item,label=item.label){
    const anchor=e('a',null,label);
    anchor.href=item.url;
    anchor.dataset.psnGlobalDestination=item.key;
    globalAnchors.push(anchor);
    return anchor;
  }
  for(const item of workspace?[]:links){
    const anchor=globalLink(item);
    anchor.addEventListener('click',permitNavigation);
    list.append(anchor);
  }
  inner.append(trigger,title,list);nav.append(inner);
  const skipLink=document.body.firstElementChild;
  if(skipLink?.matches('a.skip[href^="#"]'))skipLink.after(nav);
  else document.body.prepend(nav);

  const backdrop=e('div');backdrop.id='psn-nav-backdrop';backdrop.hidden=true;
  backdrop.setAttribute('aria-hidden','true');
  const drawer=e('aside');drawer.id='psn-resource-drawer';drawer.hidden=true;
  drawer.setAttribute('role','dialog');drawer.setAttribute('aria-modal','true');
  drawer.setAttribute('aria-labelledby','psn-drawer-heading');
  const header=e('div','psn-drawer-header');
  const headingWrap=e('div');
  const eyebrow=e('span','psn-drawer-eyebrow','GRADE XI · HSSC-I');
  const heading=e('h2',null,'Units & Resources');heading.id='psn-drawer-heading';
  headingWrap.append(eyebrow,heading);
  const close=e('button','psn-drawer-close','×');close.type='button';
  close.setAttribute('aria-label','Close unit resources menu');
  header.append(headingWrap,close);
  const browse=e('button','psn-drawer-browse','Browse Grade XI units ↓');
  browse.type='button';
  const quick=e('nav','psn-drawer-quick');
  quick.setAttribute('aria-label','Quick physics learning links');
  const quickLinks=[
    link('portal/exam-quick-access.html#unit7-unscored-study-preview','Unit 7 · Study lessons (unscored)','unit7-study'),
    link('portal/exam-quick-access.html#unit8-unscored-study-preview','Unit 8 · 10 study lessons (unscored)','unit8-study'),
    link('portal/unit-08-v322-independent-selfcheck.html','Unit 8 · 12 original self-checks (ungraded)','unit8-selfcheck'),
    link('portal/unit-08-v324-application-selfcheck.html','Unit 8 · 12 application checks (ungraded)','unit8-application-checks'),
    link('portal/unit-08-v332-guide-set3-selfcheck.html','Unit 8 · Set 3 · 12 original guide MCQs (ungraded)','unit8-guide-set3-v332'),
     link('portal/unit-08-v337-topic82-83-set4-selfcheck.html','Unit 8 · Set 4 · 12 gas work and gas-law MCQs (ungraded, standalone)','unit8-original-set4-v337'),
    link('build-your-physics-test.html?unit=8','Unit 8 · 465 MCQs / 46 scenarios · Build Your Test (ungraded)','unit8-builder-v342'),
    link('portal/unit-09-learning-desk-v387.html','Unit 9 · Waves Learning Desk · 10 topics','unit9-learning-desk-v387'),
    link('build-your-physics-test.html?unit=9','Unit 9 · 311 original MCQs / 27 scenarios · Build Your Test (ungraded)','unit9-builder-v387'),
    link('build-your-physics-test.html?unit=10','Unit 10 · 78 original Topics 10.1–10.4 and Faraday cage MCQs / 7 scenarios · Build Your Test (ungraded)','unit10-builder-v437'),
    link('portal/textbook-exercise-status-v216.html','Textbook Exercises & Assignments · Status','exercise-status'),
    link('portal/legacy-hssc-resources.html','Notes & Concept Videos','videos')
  ];
  // Keep legacy standalone destinations available without competing with the seven
  // primary entries. Per-unit Laboratory routes still come from Browse Units.
  if(studyContext){
    const seen=new Set(links.map(item=>item.url));
    const related=quickLinks.filter(item=>{
      if(seen.has(item.url))return false;
      seen.add(item.url);return true;
    });
    secondary.push(['Additional study links',related]);
    links.push(...related);
  }
  const info=e('p','psn-drawer-hint','Units 1–6 offer provisional MCQ practice. Unit 7 offers 102 owner-authorized, ungraded MCQs (including 14 enrichment items) alongside source-based lessons. Unit 8 offers 465 independently authored ungraded MCQs in forty-six scenario groups. Unit 9 Waves now offers 311 original ungraded MCQs in twenty-seven scenario groups, with 202 original guidebook sources still held. Unit 10 Electrostatics early access offers 78 original MCQs across Topics 10.1–10.4 and Faraday cage, including seven scenarios. Original exercise answers and school-scored assessments remain unreleased.');
  const unitsHeading=e('h3','psn-drawer-units-heading','Grade XI unit resources');
  unitsHeading.tabIndex=-1;
  const content=e(workspace?'div':'nav','psn-drawer-content');if(!workspace)content.setAttribute('aria-label','Grade XI unit-by-unit resources');
  const live=e('p','psn-drawer-loading','Open the menu to browse available resources.');
  live.setAttribute('role','status');live.setAttribute('aria-live','polite');
  const access=e('p','psn-drawer-access',
    'Public links open without sign-in. Enrolled lessons and My Progress require the appropriate account access. These are provisional learning resources, not certified FBISE examinations.');
  let unitBrowser;
  if(workspace){
    drawer.classList.add('psn-workspace-drawer');
    quick.setAttribute('aria-label','Primary learning destinations');
    unitBrowser=e('details','psn-workspace-unit-browser');
    unitBrowser.append(e('summary',null,'Browse Units'),live,content);
    drawer.append(header,quick,unitBrowser);
    for(const [label] of secondary){
      const group=e('details','psn-workspace-secondary');group.append(e('summary',null,label));
      const destinations=e('div','psn-drawer-quick');
      group.append(destinations);drawer.append(group);
    }
    drawer.append(access);
  }else drawer.append(header,browse,quick,unitsHeading,info,live,content,access);
  document.body.append(backdrop,drawer);
  let opened=false,loaded=false,loading=false,previousFocus=null,previousOverflow='';
  const isCurrent=(url)=>{
    try{
      const target=new URL(url),page=new URL(location.href);
      if(target.pathname!==page.pathname)return false;
      if(target.searchParams.has('unit') &&
        target.searchParams.get('unit')!==page.searchParams.get('unit'))return false;
      if(target.hash && target.hash!==page.hash)return false;
      return true;
    }catch{return false;}
  };
  const setCurrent=(a)=>{
    if(isCurrent(a.href))a.setAttribute('aria-current','page');
    a.addEventListener('click',event=>{
      if(!permitNavigation(event))return;
      const target=new URL(a.href);
      const normalized=path=>path.replace(/\/(?:index\.html)?$/,'');
      const samePage=enrolledShell&&target.hash&&normalized(target.pathname)===normalized(location.pathname);
      closeDrawer(!samePage);
      if(samePage&&!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&!event.altKey){
        event.preventDefault();
        if(location.hash!==target.hash)location.hash=target.hash;
        requestAnimationFrame(()=>{
          window.PSNWorkspaceTabs?.fromHash({scroll:true});
          const destination=document.getElementById(target.hash.slice(1));
          if(destination){if(!destination.hasAttribute('tabindex'))destination.tabIndex=-1;destination.focus();}
        });
      }
    });
    return a;
  };
  function markGlobalCurrent(){
    const page=new URL(location.href);
    const normalized=pathname=>pathname.replace(/\/(?:index\.html)?$/,'');
    const current=links.find(item=>{
      const target=new URL(item.url);
      return target.hash && normalized(target.pathname)===normalized(page.pathname) && target.hash===page.hash;
    }) || links.find(item=>{
      const target=new URL(item.url);
      return !target.hash && (normalized(target.pathname)===normalized(page.pathname) ||
        item.key==='blueprint' && page.pathname.startsWith(target.pathname));
    });
    for(const anchor of globalAnchors){
      if(anchor.dataset.psnGlobalDestination===current?.key){
        const target=new URL(anchor.href);
        const section=target.hash || normalized(target.pathname)!==normalized(page.pathname);
        anchor.setAttribute('aria-current',section?'location':'page');
      }else{
        anchor.removeAttribute('aria-current');
      }
    }
  }
  function addQuickLinks(){
    if(workspace){
      for(const item of primary)quick.append(setCurrent(globalLink(item)));
      drawer.querySelectorAll('.psn-workspace-secondary .psn-drawer-quick').forEach((list,i)=>{
        for(const item of secondary[i][1])list.append(setCurrent(globalLink(item)));
      });
      return;
    }
    for(const item of links){
      const label=item.key==='guide'?'Student Guide · Start Here':item.label;
      quick.append(setCurrent(globalLink(item,label)));
    }
    for(const item of quickLinks){
      const a=e('a',null,item.label);a.href=item.url;
      if(new URL(a.href).origin!==root.origin){a.target='_blank';a.rel='noopener noreferrer';}
      quick.append(setCurrent(a));
    }
  }
  addQuickLinks();
  markGlobalCurrent();
  window.addEventListener('hashchange',markGlobalCurrent);
  function closeDrawer(restore=true){
    if(!opened)return;
    if(workspace)drawer.querySelectorAll('details[open]').forEach(detail=>detail.open=false);
    opened=false;drawer.hidden=true;backdrop.hidden=true;
    document.body.classList.remove('psn-resource-menu-open');
    document.body.style.overflow=previousOverflow;
    trigger.setAttribute('aria-expanded','false');
    trigger.setAttribute('aria-label','Open unit resources menu');
    if(restore && previousFocus?.isConnected)previousFocus.focus();
  }
  // Close any open drawer immediately when a portal session returns to sign-in.
  // This resets body scrolling even when CSS hides the navigation shell.
  document.addEventListener('psn-portal-shell-closed',()=>closeDrawer(false));
  function openDrawer(){
    if(opened)return;
    previousFocus=document.activeElement;
    previousOverflow=document.body.style.overflow;
    opened=true;drawer.hidden=false;backdrop.hidden=false;
    drawer.scrollTop=0;
    document.body.classList.add('psn-resource-menu-open');
    document.body.style.overflow='hidden';
    trigger.setAttribute('aria-expanded','true');
    trigger.setAttribute('aria-label','Close unit resources menu');
    close.focus();
    if(!workspace&&!loaded&&!loading)loadResources();
    else if(loaded)syncActiveUnit();
  }
  trigger.addEventListener('click',()=>opened?closeDrawer():openDrawer());
  close.addEventListener('click',()=>closeDrawer());
  unitBrowser?.addEventListener('toggle',()=>{if(unitBrowser.open&&!loaded&&!loading)loadResources();});
  browse.addEventListener('click',()=>unitsHeading.focus());
  backdrop.addEventListener('click',()=>closeDrawer());
  drawer.addEventListener('focusin',event=>{
    event.target.scrollIntoView({block:'nearest',inline:'nearest'});
  });
  document.addEventListener('keydown',event=>{
    if(!opened)return;
    if(event.key==='Escape'){event.preventDefault();
      const disclosure=workspace&&document.activeElement.closest('details[open]');
      if(disclosure){disclosure.open=false;disclosure.querySelector('summary').focus();}
      else closeDrawer();
      return;
    }
    if(event.key!=='Tab')return;
    const focusable=[...drawer.querySelectorAll('button, a[href], summary, input, select, textarea, [tabindex]:not([tabindex="-1"])')]
      .filter(el=>!el.hasAttribute('disabled')&&el.getClientRects().length>0);
    if(!focusable.length)return;
    const first=focusable[0],last=focusable[focusable.length-1];
    if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
    else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
  });
  function makeLink(href,label,accessCode){
    const a=e('a','psn-drawer-resource-link');
    a.href=href;
    const text=e('span',null,label);a.append(text);
    if(accessCode==='enrolled-protected'||accessCode==='account-private'){
      a.append(e('small',null,accessCode==='account-private'?'Private account':'Enrollment required'));
    }
    if(new URL(href).origin!==root.origin){
      a.target='_blank';a.rel='noopener noreferrer';
    }
    return setCurrent(a);
  }
  // V140: five permanent stages; resource classification is based only on
  // public catalogue metadata, never user identity, SLO certification or marks.
  const stageDefs=[
    {key:'LEARN',label:'01 · Learn',empty:'Notes, official lessons and formulas will appear here as they are verified.'},
    {key:'EXPLORE',label:'02 · Explore',empty:'No unit-specific interactive activity is mapped yet.'},
    {key:'PRACTISE',label:'03 · Practise',empty:'No extra worked examples or self-practice links have been mapped yet.'},
    {key:'PREPARE',label:'04 · Prepare',empty:'Additional exercises and assignments will appear when verified.'},
    {key:'TRACK',label:'05 · Track',empty:'Personal progress and classroom assignments require the appropriate account access.'}
  ];
  function learningStage(record){
    const cat=String(record.category||'').toUpperCase();
    const id=String(record.id||'').toLowerCase();
    const title=String(record.title||'').toLowerCase();
    const label=id+' '+title;
    if(record.access==='account-private'||record.access==='enrolled-protected' ||
      cat==='REVIEW'||cat==='REGISTERED LEARNERS')return ['TRACK','Progress & enrolled lessons'];
    if(cat==='VIDEOS')return ['LEARN',
      record.videoPriority==='official-psn'?'Physics with Sir Najam videos':'Additional videos & source references'];
    if(cat==='SIMULATIONS'||cat==='EXPLORE'||/\b(lab|interactive|explorer|simulation)\b/.test(label))
      return ['EXPLORE','Simulations & learning activities'];
    if(/formula\s+sheet/.test(label)||cat==='REVISION')
      return ['LEARN','Formula sheets & revision notes'];
    if(/worked\s+numerical|numericals|worked\s+example/.test(label))
      return ['PRACTISE','Examples & numerical problems'];
    if(/descriptive|comprehensive|short\s+response|extended|assessment\s+pack|projector|discussion\s+slide|worked\s+key|marking\s+scheme|\bexam\b|blueprint|slo.*audit/.test(label)
      ||cat==='EXAM PREPARATION')
      return ['PREPARE','Exam questions, exercises & assignments'];
    if(cat==='PRACTISE'||/mcq|practice|test\b/.test(label))
      return ['PRACTISE','MCQs & independent practice'];
    return ['LEARN','SLO notes & concept study'];
  }
    // V302: show actual existing public Unit7/8 lessons in the full unit drawer, not Coming Soon.
  function isPublicStudyOnly(u){return (u.unit===7||u.unit===8)&&u.status==='planned'&&u.assessmentStatus==='not-published'&&u.questionBankCount===0&&typeof u.learningPreviewHref==='string'&&Array.isArray(u.additionalLearningPreviews)&&u.additionalLearningPreviews.length===(u.unit===7?2:9)&&u.additionalLearningPreviews.every(x=>x.access==='public-unscored-study-teacher-review');}
  function renderUnit(unit,byId,portalBase){
    const panel=e('details','psn-drawer-unit');
    panel.dataset.psnUnit=String(unit.unit);
    const summary=e('summary','psn-drawer-unit-summary');
    const preview=unit.practicePreviewStatus==='public-provisional';
    const studyOnly=isPublicStudyOnly(unit);
    const name=e('strong',null,'Unit '+unit.unit+' — '+unit.title+(preview?' · Practice preview':studyOnly?' · Study lessons':''));
    const indicator=e('span','psn-drawer-chevron','Expand');
    summary.append(name,indicator);panel.append(summary);
    const body=e('div','psn-drawer-unit-body');
    if(preview)body.append(e('p','psn-drawer-unit-notice',
      'Provisional self-practice only · Unit '+unit.unit+' individual teacher signoffs and graded assessment remain pending.'));
    const groups=new Map(stageDefs.map(s=>[s.key,[]]));
    const seenIds=new Set(),seenHref=new Set();
    function add(record){
      if(!record?.id||seenIds.has(record.id)||record.id==='protected-lesson')return;
      const href=safeHref(record.href,portalBase);
      if(!href||seenHref.has(href))return;
      seenIds.add(record.id);seenHref.add(href);
      const [stage,subgroup]=learningStage(record);
      groups.get(stage).push({href,record,subgroup});
    }
    // Always keep the original, source-grounded landing desk and unit-filtered
    // test link; dedupe any matching public catalogue entries.
    if(unit.landingHref||studyOnly)add({id:'v140-desk-'+unit.unit,
      title:'Unit '+unit.unit+' · Learning Desk / Overview',
      category:'STUDY',href:unit.landingHref||unit.learningPreviewHref,access:'public-link'});
    if(unit.unit<=6||(unit.unit===7&&preview&&unit.partialTestBuilderMcqCount>=54))add({id:'v140-practise-'+unit.unit,title:'Unit '+unit.unit+' · Build an MCQ Practice Test',
      category:'PRACTISE',href:'../build-your-physics-test.html?unit='+unit.unit,access:'public-link'});
    if(unit.unit===8&&preview&&unit.partialTestBuilderMcqCount>=60)add({id:'v342-practise-u8',title:'Unit 8 · Build an MCQ Practice Test · 465 ungraded MCQs',
      category:'PRACTISE',href:'../build-your-physics-test.html?unit=8',access:'public-link'});
    if(unit.unit===9&&preview&&unit.partialTestBuilderMcqCount===311)add({id:'v387-practise-u9',title:'Unit 9 · Build an MCQ Practice Test · 311 original ungraded MCQs',category:'PRACTISE',href:'../build-your-physics-test.html?unit=9',access:'public-link'});
    const records=[...(unit.resourceIds||[]).map(id=>byId.get(id)),
      ...(preview&&Array.isArray(unit.previewResources)?unit.previewResources:[])];
    records.forEach(add);
    if(workspace&&unit.unit===8)add({id:'unit8-current-selfchecks',title:'Four ungraded independent self-check sets',category:'PRACTISE',href:'./exam-quick-access.html#unit8-unscored-study-preview',access:'public-link'});
    // V320: A dedicated desk must NOT hide existing Topic 7.1 or 8.1 links.
    // Keep all original topic paths alongside the newly linked learning desk.
    if(studyOnly && unit.landingHref && unit.landingHref!==unit.learningPreviewHref)
      add({id:'v320-original-first-lesson-'+unit.unit,category:'STUDY',
        title:'Topic '+unit.unit+'.1 · Original unscored study lesson',
        href:unit.learningPreviewHref,access:'public-link'});
    if(studyOnly)for(const t of unit.additionalLearningPreviews)add({id:'v302-'+unit.unit+'-'+t.topic,title:'Topic '+t.topic+' · '+t.title,category:'STUDY',href:t.href,access:'public-link'});
    /* V208 — source-verified Unit 1 finder shortcuts. These links only point
     * to already published, independently indexed *adapted/original practice*.
     * Do not relabel them as a complete verbatim NBF end-of-unit exercise.
     * Keep the frozen source catalogue, MCQs and per-question answers intact. */
    if(unit.unit===1){
      [
        {id:'v208-u01-numerical-finder',category:'PRACTISE',
         title:'Unit 1 · Find 10 adapted numerical examples / problems',
         href:'./textbook-resource-finder.html?unit=1',access:'public-link'},
        {id:'v210-u01-inchapter-assignments',category:'EXAM PREPARATION',
         title:'Unit 1 · Three in-chapter assignments · Teacher-pack preview',
         href:'./unit-01-assignments-v210.html',access:'public-link'},
        {id:'v208-u01-short-response-finder',category:'EXAM PREPARATION',
         title:'Unit 1 · Find 10 adapted/original short responses',
         href:'./descriptive-answer-finder.html?unit=1&type=short-response',access:'public-link'},
        {id:'v208-u01-comprehensive-response-finder',category:'EXAM PREPARATION',
         title:'Unit 1 · Find 4 adapted comprehensive / extended responses',
         href:'./descriptive-answer-finder.html?unit=1&type=comprehensive-response',access:'public-link'}
      ].forEach(add);
    }
    /* V211 — source-indexed Unit 2 finder shortcuts. The five numerical,
     * 35 short and 15 extended responses are already published as
     * teacher-source model answers; no original NBF question claim, bank
     * approval or new quiz item is made by linking these filters. */
    if(unit.unit===2){
      [
        {id:'v211-u02-numerical-finder',category:'PRACTISE',
         title:'Unit 2 · Find 5 textbook-labelled worked numerical problems',
         href:'./textbook-resource-finder.html?unit=2&kind=textbook-numerical',access:'public-link'},
        {id:'v211-u02-short-finder',category:'EXAM PREPARATION',
         title:'Unit 2 · Find 35 teacher-prepared short responses',
         href:'./descriptive-answer-finder.html?unit=2&type=short-response',access:'public-link'},
        {id:'v211-u02-comprehensive-finder',category:'EXAM PREPARATION',
         title:'Unit 2 · Find 15 teacher-prepared comprehensive responses',
         href:'./descriptive-answer-finder.html?unit=2&type=comprehensive-response',access:'public-link'}
      ].forEach(add);
    }
    /* V212: exactly 3 already indexed Unit 3 teacher-adapted worked examples,
     * and 8 existing source-numbered numerical solutions, kept distinct from
     * original textbook exercise MCQs/short/long questions and assignments.
     * Do not infer a teacher approval from providing an index shortcut. */
    if(unit.unit===3){
      [
        {id:'v212-u03-worked-examples-finder',category:'PRACTISE',
         title:'Unit 3 · Find 3 numbered worked examples · Source adaptations',
         href:'./textbook-resource-finder.html?unit=3&kind=textbook-example',access:'public-link'},
        {id:'v212-u03-numericals-finder',category:'PRACTISE',
         title:'Unit 3 · Find 8 numbered worked numerical exercises · Teacher review pending',
         href:'./textbook-resource-finder.html?unit=3&kind=textbook-numerical',access:'public-link'}
      ].forEach(add);
    }
    /* V213 — Unit 4 in-chapter source-numbered examples and assignment.
     * Each destination is an already published stable study-guide anchor.
     * These teacher-source adaptations do not certify original NBF
     * end-of-unit exercise coverage, or scored student answer keys. */
    if(unit.unit===4){
      [
        {id:'v213-u04-example-41',category:'PRACTISE',
         title:'Unit 4 · Worked Example 4.1 · Bicycle tyre',href:'./unit-04-rotation-study.html#example',access:'public-link'},
        {id:'v213-u04-example-42',category:'PRACTISE',
         title:'Unit 4 · Worked Example 4.2 · Car turn radius',href:'./unit-04-centripetal-study.html#example42',access:'public-link'},
        {id:'v213-u04-example-43',category:'PRACTISE',
         title:'Unit 4 · Worked Example 4.3 · Grinding wheel',href:'./unit-04-angular-momentum-study.html#example43',access:'public-link'},
        {id:'v213-u04-example-44',category:'PRACTISE',
         title:'Unit 4 · Worked Example 4.4 · Rotating space station',href:'./unit-04-artificial-gravity-study.html#example44',access:'public-link'},
        {id:'v213-u04-assignment-44',category:'EXAM PREPARATION',
         title:'Unit 4 · In-chapter Assignment 4.4 · Artificial gravity practice',href:'./unit-04-artificial-gravity-study.html#assignment44',access:'public-link'}
      ].forEach(add);
    }
    /* V214 — Unit 5 anchored learning: Example 5.1 is already authored
     * inline in the study guide, and the resistive-medium calculation is a
     * teacher-created illustration rather than a numbered NBF numerical.
     * Section B/C anchors link to existing unscored teacher-prepared practice.
     * They must not be advertised as source-verified end-of-unit exercises. */
    if(unit.unit===5){
      [
        {id:'v214-u05-worked-example-51',category:'PRACTISE',
         title:'Unit 5 · Worked Example 5.1 adaptation · Suitcase work',
         href:'./unit-05-work-study.html#example51',access:'public-link'},
        {id:'v214-u05-resistive-case',category:'PRACTISE',
         title:'Unit 5 · Teacher-created resistive-medium calculation',
         href:'./unit-05-work-study.html#resistance',access:'public-link'},
        {id:'v214-u05-section-b',category:'EXAM PREPARATION',
         title:'Unit 5 · Section B · 7 teacher-prepared short/numerical OR pairs',
         href:'./unit-05-descriptive-student.html#shortTitle',access:'public-link'},
        {id:'v214-u05-section-c',category:'EXAM PREPARATION',
         title:'Unit 5 · Section C · 2 teacher-prepared extended/numerical OR pairs',
         href:'./unit-05-descriptive-student.html#longTitle',access:'public-link'}
      ].forEach(add);
    }
    /* V215 — Unit 6 public provisional worked-topic finder (V108).
     * This is exactly seven topic sections, not seven independently
     * authenticated NBF textbook numerical or Example 6.x exercises.
     * Catalog source IDs, current provisional MCQ bank, and teacher approval
     * gates remain unchanged; the V108 finder is a read-only public route. */
    if(unit.unit===6){
      add({id:'v215-u06-seven-worked-topic-finder',category:'PRACTISE',
        title:'Unit 6 · Find 7 provisional worked-topic sections · 6.1–6.7',
        href:'./textbook-resource-finder.html?unit=6&kind=provisional-worked-topic-section',
        access:'public-link'});
    }
    /* V323 — let Unit 8 students find V322's 12 already-live authored
     * ungraded self-checks directly under Practise. This is not the held
     * original NBF exercise bank or an unlock for scored Build Your Test. */
    if(unit.unit===8&&studyOnly){
      add({id:'v323-u08-twelve-original-ungraded-checks',category:'PRACTISE',
        title:'Unit 8 · 12 independent self-study checks · Ungraded',
        href:'./unit-08-v322-independent-selfcheck.html',access:'public-link'});
      add({id:'v324-u08-twelve-application-ungraded-checks',category:'PRACTISE',
        title:'Unit 8 · 12 further application & numerical checks · Ungraded',
        href:'./unit-08-v324-application-selfcheck.html',access:'public-link'});
       add({id:'v337-u08-set4-12-original-ungraded-standalone',category:'PRACTISE',
         title:'Unit 8 · Set 4 · 12 gas work and gas-law checks · Ungraded standalone',
         href:'./unit-08-v337-topic82-83-set4-selfcheck.html',access:'public-link'});
    }
    /* V216 — one honest per-unit original textbook exercise status route.
     * Source categories are visibly separate from teacher-prepared practice,
     * never a source-certified MCQ bank or a scored assignment release. */
    if(unit.unit>=1 && unit.unit<=8){
      add({id:'v216-u'+unit.unit+'-exercise-status',category:'EXAM PREPARATION',
        title:'Unit '+unit.unit+' · Original NBF exercise and assignment status · Find available practice',
        href:'./textbook-exercise-status-v216.html?unit='+unit.unit+'#unit-'+unit.unit,
        access:'public-link'});
    }
    // The existing catalogue already stores a source directory for each unit's
    // public historic concept videos. Reuse it instead of duplicating entries
    // and disturbing frozen resource-count contracts.
    if(unit.legacyVideoPageCount>0 && unit.originalReferenceHref)
      add({id:'v140-supplementary-videos-'+unit.unit,
        title:'Unit '+unit.unit+' · Additional Existing Concept Videos & Original References',
        category:'VIDEOS',videoPriority:'supplementary-existing',
        href:unit.originalReferenceHref,access:'public-link'});
    // These verified same-site library routes are navigable from the unit menu,
    // but are never represented as original source videos or graded assignments.
    if(unit.simulationCount>0 && unit.simulationHref)
      add({id:'v140-simulations-'+unit.unit,category:'SIMULATIONS',
        title:'Unit '+unit.unit+' · Existing Simulations',
        href:unit.simulationHref,access:'public-link'});
    for(const stage of stageDefs){
      const items=groups.get(stage.key);
      const group=e('details','psn-drawer-stage');
      group.dataset.psnStage=stage.key;
      const stageSummary=e('summary','psn-drawer-stage-summary',
        stage.label+' ('+items.length+')');
      group.append(stageSummary);
      const linksBox=e('div','psn-drawer-stage-links');
      if(!items.length)linksBox.append(e('p','psn-drawer-stage-empty',stage.empty));
      let lastSubgroup='';
      for(const item of items){
        if(item.subgroup!==lastSubgroup){
          const sub=e('p','psn-drawer-topic-label',item.subgroup);
          linksBox.append(sub);lastSubgroup=item.subgroup;
        }
        linksBox.append(makeLink(item.href,item.record.title,item.record.access));
      }
      if(unit.unit===6 && stage.key==='PREPARE'){
        const note=e('p','psn-drawer-stage-empty',
          'Seven existing Unit 6 worked-topic sections (Topics 6.1–6.7) are indexed under Practise. These mix prepared-master source-related work and supplementary teacher-created calculations; they are NOT seven original numbered NBF textbook exercises. Original end-of-unit MCQs, short/extended responses, numbered numerical problems and assignments still need exact source-page matching and individual teacher approval. The existing 560 MCQs remain provisional, and no formal Unit 6 scored examination is released.');
        note.dataset.psnSourceStatus='unit6-worked-topic-not-original-exercises';
        linksBox.append(note);
      }
      if(unit.unit===5 && stage.key==='PREPARE'){
        const note=e('p','psn-drawer-stage-empty',
          'The Section B and C shortcuts lead to an existing 40-mark, Unit-5-only teacher-created OR practice paper, not numbered original NBF end-of-unit short/extended questions. Example 5.1 is an existing source-based teaching adaptation; the resistive-medium numerical case is teacher-created. Numbered end-of-unit MCQs, textbook numerical exercises and in-chapter assignments have not yet been individually verified or mapped. Answer and SLO approvals remain provisional.');
        note.dataset.psnSourceStatus='unit5-original-exercises-unmapped';
        linksBox.append(note);
      }
      if(unit.unit===4 && stage.key==='PREPARE'){
        const note=e('p','psn-drawer-stage-empty',
          'Four existing source-adapted numbered worked examples (4.1–4.4) appear under Practise, and in-chapter Assignment 4.4 is separately linked here. They are not proof that all NBF examples or assignments have been verified. The 40-mark Sections B/C practice is teacher-prepared; original NBF end-of-unit MCQs, short/extended questions and numbered numerical exercises on printed pp.74–76 still require individual source and answer mapping. Academic teacher approval of the current practice bank remains pending.');
        note.dataset.psnSourceStatus='unit4-original-end-exercises-pending';
        linksBox.append(note);
      }
      if(unit.unit===3 && stage.key==='PREPARE'){
        const note=e('p','psn-drawer-stage-empty',
          'Three numbered worked-example adaptations and eight textbook-number-labelled worked numericals are linked separately under Practise. The existing 40-mark Sections B/C paper is teacher-prepared practice, not an individually indexed original end-of-unit short/extended exercise. Original NBF end-of-unit MCQs, short/long questions and in-chapter assignments still require individual source-page review. The numerical solutions retain pending scientific teacher sign-off.');
        note.dataset.psnSourceStatus='unit3-original-end-exercises-pending';
        linksBox.append(note);
      }
      if(unit.unit===2 && stage.key==='PREPARE'){
        const note=e('p','psn-drawer-stage-empty',
          'These finders point to existing teacher-prepared question and solution banks. Five numerical, nine short and four comprehensive items carry textbook labels in the teacher source; independent original NBF page-image correspondence and any omitted in-chapter assignments or end-exercise MCQs are not established by the links.');
        note.dataset.psnSourceStatus='unit2-teacher-source-original-image-pending';
        linksBox.append(note);
      }
      if(unit.unit===1 && stage.key==='PREPARE'){
        const status=e('p','psn-drawer-stage-empty',
          'Original NBF end-of-unit MCQs, short/extended questions and numbered numerical exercises are not yet separately verified and indexed here. Three in-chapter assignments from the teacher source pack are now available as unscored practice only; their original textbook images remain unverified. The other links lead to adapted or original practice, not a complete NBF exercise reproduction.');
        status.dataset.psnSourceStatus='unit1-original-end-exercises-pending';
        linksBox.append(status);
      }
      if(stage.key==='LEARN' && !items.some(item=>item.record.videoPriority==='official-psn')){
        linksBox.append(e('p','psn-drawer-video-upcoming',
          'Physics with Sir Najam original video lessons · coming after upload and review. Existing videos are supplementary.'));
      }
      group.append(linksBox);body.append(group);
      if(unit.unit===activeUnit && items.some(item=>isCurrent(item.href)))group.open=true;
    }
    panel.append(body);
    panel.open=unit.unit===activeUnit;
    if(panel.open && !body.querySelector('.psn-drawer-stage[open]')){
      const first=body.querySelector('.psn-drawer-stage');
      if(first)first.open=true;
    }
    return panel;
  }
  function comingSoon(units,label){
    const group=e('details','psn-drawer-future');
    group.dataset.psnFutureUnits=units.map(unit=>unit.unit).join(',');
    const summary=e('summary',null,label+' ('+units.length+')');
    group.append(summary);
    const rows=e('div','psn-drawer-future-rows');
    for(const unit of units){
      const item=e('p',null,'Unit '+unit.unit+' · '+unit.title+' · '+
        (unit.unit===7?'3 unscored lessons available':unit.unit===8?'10 unscored lessons available':'Coming soon'));
      rows.append(item);
      // V145: a separately verified introductory topic may be offered while
      // the rest of this NBF unit, original MCQ bank and graded exam remain
      // explicitly planned. Never expose a non-source-backed route.
      const introduction=unit.learningPreviewStatus==='public-topic-7.1-introduction-only'
        ?safeHref(unit.learningPreviewHref,new URL('portal/',root)):null;
      if(unit.unit===7&&introduction){
        rows.append(e('p','psn-drawer-unit-notice',
          'Three public unscored learning lessons · Teacher review in progress. Original textbook exercises and Unit 7 scored MCQs are not published.'));
        rows.append(makeLink(introduction,
          'Unit 7 · Topic 7.1 Learning Introduction · Unscored study · Full course still planned',
          'public-link'));
        // V209: only explicitly enumerated existing source-based public
        // lessons; the legacy V145 introduction sentinel remains unchanged
        // so an unapproved MCQ bank is never activated by adding routes.
        for(const lesson of unit.additionalLearningPreviews||[]){
          if(!['7.2','7.3'].includes(lesson.topic) ||
            lesson.access!=='public-unscored-study-teacher-review')continue;
          const href=safeHref(lesson.href,new URL('portal/',root));
          if(!href)continue;
          rows.append(makeLink(href,'Unit 7 · Topic '+lesson.topic+' '+lesson.title+
            ' · Unscored study · Academic review pending','public-link'));
        }
        // V216 is an informational status guide only. This link does not
        // publish Unit7 MCQs, exercise answers or the complete course.
        rows.append(makeLink(
          new URL('portal/textbook-exercise-status-v216.html?unit=7#unit-7',root).href,
          'Unit 7 · Original textbook exercise and assignment status · No scored release',
          'public-link'));
      }
      // V225: one independently source-indexed, unscored Topic 8.1 study
      // preview for a still-planned Unit 8. Do not unlock any scored bank.
      if(unit.unit===8 &&
        unit.learningPreviewStatus==='public-topic-8.1-unscored-study-teacher-review'){
        const lesson=safeHref(unit.learningPreviewHref,new URL('portal/',root));
        if(lesson){
          rows.append(e('p','psn-drawer-unit-notice',
            'Ten unscored topic lessons (8.1–8.10) are available with source-based examples, assignments and learning activities. Independent teacher science review is pending. Original end-of-unit exercise solutions are not published; no Unit 8 scored MCQs are available.'));
          rows.append(makeLink(lesson,
            'Unit 8 · Topic 8.1 Thermal Equilibrium, Internal Energy and Ideal Gas · Unscored source-based lesson',
            'public-link'));
        }
        // V226–V234: only these nine source-indexed, unscored Unit 8
        // follow-up lessons may appear. Never promote a scored bank here.
        for(const study of unit.additionalLearningPreviews||[]){
          if(!['8.2','8.3','8.4','8.5','8.6','8.7','8.8','8.9','8.10'].includes(study.topic)||
            study.access!=='public-unscored-study-teacher-review')continue;
          const preview=safeHref(study.href,new URL('portal/',root));
          if(!preview)continue;
          const label=study.topic==='8.2'
            ? 'Unit 8 · Topic 8.2 Kinetic Theory and Work by/on Gas · Unscored source-based lesson'
            : study.topic==='8.3'
            ? 'Unit 8 · Topic 8.3 The Gas Laws (Boyle, Charles, Gay-Lussac) · Unscored source-based lesson'
            : study.topic==='8.4'
            ? 'Unit 8 · Topic 8.4 First Law and Four Thermodynamic Processes · Unscored source-based lesson'
            : study.topic==='8.5'
            ? 'Unit 8 · Topic 8.5 Heat Engine and Petrol Four-Stroke Cycle · Unscored source-based lesson'
            : study.topic==='8.6'
            ? 'Unit 8 · Topic 8.6 Reversible, Irreversible and Cyclic Processes · Unscored source-based lesson'
            : study.topic==='8.7'
            ? 'Unit 8 · Topic 8.7 Second Law (Kelvin and Clausius) · Unscored source-based lesson'
            : study.topic==='8.8'
            ? 'Unit 8 · Topic 8.8 Carnot Engine and Efficiency · Unscored source-based lesson'
            : study.topic==='8.9'
            ? 'Unit 8 · Topic 8.9 Refrigerator and Cooling/Heating COP · Unscored source-based lesson'
            : 'Unit 8 · Topic 8.10 Entropy, Sign Convention and Energy · Unscored source-based lesson';
          rows.append(makeLink(preview,label,'public-link'));
        }
      }
      // Existing enrichment simulations for future units may already be public.
      // This link does NOT publish the unit, its notes, MCQ bank or exams.
      const sim=safeHref(unit.simulationHref,new URL('portal/',root));
      if(unit.simulationCount>0 && sim){
        rows.append(makeLink(sim,'Explore '+unit.simulationCount+
          ' existing simulation'+(unit.simulationCount===1?'':'s')+' · Unit still planned','public-link'));
      }
    }
    group.append(rows);
    return group;
  }
  // Simulation-unit filters can change location.search with replaceState().
  // Re-read the current URL every time the drawer opens, not only on first load.
  function syncActiveUnit(){
    const selected=activeUnitNumber();
    for(const unit of content.querySelectorAll('.psn-drawer-unit')){
      const match=Number(unit.dataset.psnUnit)===selected;
      unit.open=match;
      if(!match)continue;
      let chosen=false;
      for(const stage of unit.querySelectorAll('.psn-drawer-stage')){
        const current=[...stage.querySelectorAll('a[href]')].some(a=>isCurrent(a.href));
        stage.open=current;
        if(current)chosen=true;
      }
      if(!chosen){
        const first=unit.querySelector('.psn-drawer-stage');
        if(first)first.open=true;
      }
    }
    for(const future of content.querySelectorAll('.psn-drawer-future[data-psn-future-units]')){
      future.open=future.dataset.psnFutureUnits.split(',').map(Number).includes(selected);
    }
    for(const link of content.querySelectorAll('a[href]')){
      if(isCurrent(link.href))link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    }
  }
  async function loadResources(){
    loading=true;live.textContent='Loading available Grade XI unit resources and provisional practice previews…';
    try{
      const url=new URL('portal/learning-catalog.json',root);
      const response=await fetch(url,{cache:'no-store'});
      if(!response.ok)throw Error('Resource catalogue unavailable (HTTP '+response.status+')');
      const catalog=await response.json();
      const grade=catalog.grades?.find(g=>g.grade===11);
      if(!grade||!Array.isArray(grade.units)||!Array.isArray(catalog.resources))throw Error('Invalid learning catalogue');
      const active=grade.units.filter(u=>(u.status==='available'||u.practicePreviewStatus==='public-provisional'||isPublicStudyOnly(u))&&
        Number.isInteger(u.unit)&&u.unit>=1&&u.unit<=14&&Array.isArray(u.resourceIds));
      const map=new Map(catalog.resources.filter(r=>typeof r.id==='string').map(r=>[r.id,r]));
      const portalBase=new URL('portal/',root);
      const fragment=document.createDocumentFragment();
      for(const unit of active)fragment.append(renderUnit(unit,map,portalBase));
      const activeUnits=new Set(active.map(u=>u.unit));
      const coming=grade.units.filter(u=>u.status==='planned' && u.practicePreviewStatus!=='public-provisional' && !activeUnits.has(u.unit) &&
        Number.isInteger(u.unit) && u.unit>=7 && u.unit<=14);
      const next=coming.filter(u=>u.unit<=10),later=coming.filter(u=>u.unit>=11);
      if(next.length)fragment.append(comingSoon(next,'Remaining Unit 10 · Planned learning'));
      if(later.length)fragment.append(comingSoon(later,'Future units · 11–14'));
      content.replaceChildren(fragment);
      // Give published numerical labs a visible shortcut as well as their unit
      // entry. Only include links from the approved public catalogue.
      const labLinks=active.flatMap(unit=>unit.resourceIds.map(id=>map.get(id)))
        .filter(record=>record?.kind==='numerical-laboratory' && record.access==='public-link');
      for(const record of workspace?[]:[...new Set(labLinks)].reverse()){
        const href=safeHref(record.href,portalBase);
        if(!href)continue;
        const shortcut=e('a',null,record.title);shortcut.href=href;
        quick.prepend(setCurrent(shortcut));
      }
      syncActiveUnit();
      live.textContent=workspace?active.length+' available Grade XI unit menus. Select a unit to find its resources.':active.length+' available or provisional Grade XI unit menus, in five learning stages. Unit 7 and 8 lessons remain available; Unit 9 Waves Learning Desk is now live. Unit 7 has 102 provisional ungraded Test Builder MCQs; Unit 8 has 465 independently authored provisional ungraded MCQs (including 184 grouped scenario questions); Unit 9 has 311 original provisional ungraded Test Builder MCQs (twenty-seven complete four-question scenarios). Unit 10 has 78 original provisional MCQs across Topics 10.1–10.4 and Faraday cage (seven complete scenarios). No school-scored bank is released.';
      loaded=true;
    }catch(error){
      // Five original published desks plus the Unit 6 public study preview remain reachable if catalogue fetch fails.
      const fallback=e('div','psn-drawer-fallback');
      fallback.append(e('p',null,'Resource categories are temporarily unavailable. Open a published Unit Learning Desk instead.'));
      const names=['Physical Quantities and Measurements','Vectors','Translatory Motion',
        'Rotational and Circular Motion','Work and Energy','Fluid Mechanics (practice preview)'];
      names.forEach((name,index)=>fallback.append(makeLink(
        new URL(index===5?'portal/unit-06-learning-desk-v95a.html':'portal/unit-0'+(index+1)+'.html',root).href,
        'Unit '+(index+1)+' — '+name,'public-link'
      )));
      content.replaceChildren(fallback);
      live.textContent='Unable to load the full resource list. Learning Desk links are still available.';
      loaded=false;
    }finally{loading=false;}
  }
})();
