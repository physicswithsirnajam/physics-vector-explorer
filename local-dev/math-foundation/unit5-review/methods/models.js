/* Loaded only by the read-only Unit 5 review desk before math.js freezes the formula catalogue. */
const Unit5MethodReview = (() => {
  const g = 9.8;
  const fmt = n => String(Number(n.toFixed(4)));
  const line = (x,y0,y1,style='current-line') => [[[0,y0],[x,y1]],style];
  const row = (label,value,unit='J') => [label,value,unit];
  const sin = degrees => Math.sin(degrees*Math.PI/180);
  const cos = degrees => degrees===90 ? 0 : Math.cos(degrees*Math.PI/180);

  function physical(positive,nonnegative) {
    return positive.every(n=>Number.isFinite(n) && n>0) && nonnegative.every(n=>Number.isFinite(n) && n>=0);
  }

  function coast({mass:m,start:y0,speed:u,height:y}) {
    if (!physical([m],[y0,u,y])) throw new RangeError('Use values within the physical limits shown for this model.');
    const total = m*(g*y0+u*u/2), turn = y0+u*u/(2*g);
    if (y>turn+1e-12) throw new RangeError('The sensor is above the turning point. Choose a reachable height.');
    const potential=m*g*y, kinetic=Math.max(0,total-potential), speed=Math.sqrt(2*kinetic/m);
    return {results:[row('K at release',m*u*u/2),row('Ug at release',m*g*y0),row('K at sensor',kinetic),
      row('Ug at sensor',potential),row('Total mechanical energy',total),row('Sensor speed',speed,'m/s'),row('Turning height',turn,'m')],
      substitution:`E = ½ × ${m} × ${u}² + ${m} × 9.8 × ${y0} J. Ug at sensor = ${m} × 9.8 × ${y} J.`,
      intermediate:`K = E − Ug = ${fmt(kinetic)} J. Speed = √(2K/m). At the turn, K = 0 and h = E/(mg).`,
      series:turn ? [line(turn,total,0),line(turn,0,total,'reference-line'),line(turn,total,total,'total-energy-line')] : [],
      markers:[[y,kinetic,'nominal'],[y,potential,'reference-marker']],bounds:[0,turn||1,Math.max(1,total)*1.1],
      axes:['Height above pad (m)','Energy (J)'],legend:'Solid: K. Dashed: Ug. Dotted: total. Markers show the selected sensor height.',
      observation:`At h = 0, Ug = 0 and K = ${fmt(total)} J. At the turn, Ug = ${fmt(total)} J and K = 0. Height labels describe snapshots, not elapsed time.`};
  }

  function sled({pull,angle,pad,distance:d}) {
    if (!physical([],[pull,angle,pad,d]) || angle > 180) throw new RangeError('Use values within the physical limits shown for this model.');
    const forward=pull*cos(angle), applied=forward*d, resistance=-pad*d;
    return {results:[row('Cable component',forward,'N'),row('Pad component',-pad,'N'),row('Cable work',applied),row('Pad work',resistance),row('Net work',applied+resistance)],
      substitution:`Cable component = ${pull} cos(${angle}°) N. Its signed area = ${fmt(forward)} × ${d} J.`,
      intermediate:`Pad area = −${pad} × ${d} J. Net work is the sum of both areas.`,
      series:d ? [line(d,0,0,'zero-force-line'),line(d,forward,forward),line(d,-pad,-pad,'reference-line')] : [],markers:[[d,forward,'nominal'],[d,-pad,'reference-marker']],
      bounds:[0,d||1,Math.max(1,forward)*1.1,Math.min(-1,forward,-pad)*1.1],axes:['Forward travel (m)','Force component (N)'],
      legend:'Solid: cable. Dashed: pad. Dotted: zero force. Read signed areas relative to zero.',observation:'Area above zero is positive work. Area below zero is negative work. The table gives the two signed areas separately.'};
  }

  function incline({mass:m,distance:d,angle}) {
    if (!physical([m],[d,angle]) || angle > 90) throw new RangeError('Use values within the physical limits shown for this model.');
    const h=d*sin(angle), force=m*g*sin(angle), work=m*g*h;
    return {results:[row('Height gain',h,'m'),row('Cable tension',force,'N'),row('Cable work',work),row('Gravity work',-work),row('Potential-energy gain',work),row('Net work',0)],
      substitution:`h = ${d} sin(${angle}°) m. Tension = ${m} × 9.8 × sin(${angle}°) N.`,
      intermediate:`Cable work = tension × travel = ${fmt(work)} J. Gravity work = −mgh. Net work = ΔK = 0.`,
      series:d ? [line(d,0,work),line(d,0,-work,'reference-line')] : [],markers:[[d,work,'nominal'],[d,-work,'reference-marker']],
      bounds:[0,d||1,Math.max(1,work)*1.1,-Math.max(1,work)*1.1],axes:['Uphill travel (m)','Signed work (J)'],
      legend:'Solid: cable work. Dashed: gravitational work.',observation:'The two works sum to zero throughout. At zero inclination, the carriage gains no height.'};
  }

  function descent({mass:m,load,distance:d}) {
    if (!physical([m],[load,d])) throw new RangeError('Use values within the physical limits shown for this model.');
    const weight=m*g;
    if (d>0 && weight-load<=1e-10) throw new RangeError('From rest the brake can hold this weight. A positive descent is unreachable.');
    const net=Math.max(0,weight-load)*d, speed=Math.sqrt(2*net/m);
    return {results:[row('Weight',weight,'N'),row('Gravity work',weight*d),row('Brake work',-load*d),row('Kinetic energy',net),row('Descent speed',speed,'m/s')],
      substitution:`Weight = ${m} × 9.8 = ${fmt(weight)} N. Brake limit = ${load} N.`,
      intermediate:d ? `Net work = (${fmt(weight)} − ${load}) × ${d} J. From rest v = √(2Wnet/m).` : 'At release no displacement has occurred. All work and speed are zero.',
      series:d ? [line(d,0,weight*d),line(d,0,net,'reference-line')] : [],markers:[[d,net,'nominal']],
      bounds:[0,d||1,Math.max(1,weight*d)*1.1],axes:['Downward travel (m)','Energy (J)'],
      legend:'Solid: gravity work. Dashed: kinetic energy.',observation:'The gap equals the energy transferred through friction. Static friction can hold a carriage whenever its weight is within the brake limit.'};
  }

  function catchForce({mass:m,speed:v,distance:d}) {
    if (!physical([m,v,d],[])) throw new RangeError('Use values within the physical limits shown for this model.');
    const kinetic=m*v*v/2, force=-kinetic/d;
    return {results:[row('Entry kinetic energy',kinetic),row('Net stopping work',-kinetic),row('Average net component',force,'N')],
      substitution:`ΔK = 0 − ½ × ${m} × ${v}² J. Average net component = ΔK / ${d} m.`,
      intermediate:`Over ${d} m, the equivalent constant force does ${fmt(force*d)} J of work.`,
      series:[line(d,force,force)],markers:[[d,force,'nominal']],bounds:[0,d,0,force*1.12],axes:['Stopping travel (m)','Average component (N)'],
      legend:'Equivalent constant average net force.',observation:'The signed rectangular area equals net stopping work. The actual force can vary during contact.'};
  }

  function dose({target,eff,time}) {
    if (!physical([eff,time],[target]) || eff > 100) throw new RangeError('Use values within the physical limits shown for this model.');
    const input=target/(eff/100), power=input/time;
    return {results:[row('Required input energy',input),row('Light energy',target),row('Other transfers',input-target),row('Mean input power',power,'W')],
      substitution:`Input energy = ${target} J / (${eff}/100). Mean input power = input energy / ${time} s.`,
      intermediate:`Energy balance: ${fmt(input)} J input = ${target} J useful + ${fmt(input-target)} J other transfers.`,
      series:[line(time,0,input),line(time,0,target,'reference-line')],bounds:[0,time,Math.max(1,input)*1.1],axes:['Exposure time (s)','Energy (J)'],
      legend:'Solid: required electrical energy. Dashed: useful light energy.',observation:'Lines represent a uniform delivery schedule at the calculated average powers. Their slopes are watts; their endpoints are joules.'};
  }

  function setup(item,state,svg) {
    const p=state.inputs, model=item.model;
    svg.replaceChildren();
    svg.dataset.setupModel=model;
    svg.setAttribute('viewBox','0 0 390 205');
    function add(tag,attrs,content) {
      const el=document.createElementNS('http://www.w3.org/2000/svg',tag);
      for(const [key,value] of Object.entries(attrs)) el.setAttribute(key,value);
      if(content!==undefined) el.textContent=content;
      svg.append(el);
      return el;
    }
    function text(x,y,value) {add('text',{x,y,'text-anchor':'middle','font-size':12,fill:'currentColor'},value);}
    function path(d) {add('path',{d,stroke:'#245984',fill:'none','stroke-width':2});}
    function box(x,y,w,h) {add('rect',{x,y,width:w,height:h,rx:3,fill:'#efcf83',stroke:'#172b45'});}
    function arrow(x,y,dx,dy) {
      if(!dx && !dy) return;
      const el=add('path',{d:`M0 0 H${Math.hypot(dx,dy)} l-7 -4 m7 4 l-7 4`,fill:'none',stroke:'#156856','stroke-width':2});
      el.setAttribute('transform',`translate(${x} ${y}) rotate(${Math.atan2(dy,dx)*180/Math.PI})`);
    }
    let desc;
    if(model==='work-coast') {
      const turn=state.results[6][1], Y=h=>145-95*h/(turn||1);
      const fraction=turn ? p.height/turn : 0;
      text(72,29,'Free');text(169,29,'Smooth guide');
      path('M36 145 H238');
      if(turn>0) {
        path('M72 50 V145 M133 145 Q133 97.5 192 50');
        path(`M49 ${Y(p.start)} h12 M108 ${Y(p.start)} h12`);
      }
      for(const x of [72,133+59*fraction*fraction]) {
        add('circle',{cx:x,cy:Y(p.height),r:5,fill:'#b47715',stroke:'#172b45'});
      }
      text(299,55,'Turn '+fmt(turn)+' m');
      text(299,80,'Release '+p.start+' m');
      text(299,105,'Sensor '+p.height+' m');
      text(299,130,'Speed '+fmt(state.results[5][1])+' m/s');
      text(195,171,'Catch pad · h = 0 m, Ug = 0 J');
      desc=`Two capsules at the same sensor height: a free capsule and a capsule in a stationary curved guide. Release at ${p.start} m, turn at ${fmt(turn)} m and sensor at ${p.height} m. Markers compare height snapshots, independently of time.`;
    } else if(model==='work-sled') {
      path('M40 135 H350');box(150,110,76,23);
      if(p.pull) arrow(188,110,68*cos(p.angle),-68*sin(p.angle));
      if(p.pad) arrow(148,120,-45,0);
      text(195,25,`Cable ${p.pull} N · ${p.angle}° from forward`);
      text(89,100,p.pad+' N pad');
      text(195,159,'Forward → · measured travel '+p.distance+' m');
      desc='The guide is horizontal. Cable direction follows the selected angle. Pad resistance acts leftward during rightward travel.';
    } else if(model==='work-incline') {
      const dx=100*cos(p.angle),dy=100*sin(p.angle);
      path(`M95 142 l${dx} ${-dy} M95 142 h125`);
      const x=95+dx/2,y=142-dy/2;
      add('rect',{x:x-12,y:y-16,width:24,height:16,fill:'#efcf83',stroke:'#172b45',transform:`rotate(${-p.angle} ${x} ${y})`});
      if(state.results[1][1]>0) arrow(x,y-18,36*cos(p.angle),-36*sin(p.angle));
      text(275,69,'Inclination '+p.angle+'°');
      text(275,94,'Travel '+p.distance+' m');
      text(275,119,'Rise '+fmt(state.results[0][1])+' m');
      text(195,169,'Cable parallel to rail · speed constant');
      desc='Carriage on an inclined rail with an uphill cable. Rail angle, height gain and uphill travel correspond to the selected interval.';
    } else if(model==='work-descent') {
      path('M157 40 V148 M227 40 V148');box(162,79,60,34);
      text(192,100,p.mass+' kg');
      arrow(205,114,0,30);
      if(p.load) arrow(177,78,0,-30);
      text(281,130,'Weight '+fmt(p.mass*g)+' N');
      text(90,64,'Brake '+fmt(Math.min(p.load,p.mass*g))+' N');
      text(195,169,'From rest · downward interval '+p.distance+' m');
      desc='Carriage between vertical guides. Weight points down. The brake acts upward, limited by the selected brake resistance.';
    } else if(model==='work-catch') {
      path('M35 121 H353');box(70,91,55,26);box(246,74,55,44);
      arrow(128,99,40,0);arrow(243,98,-40,0);
      text(96,70,'Entry '+p.speed+' m/s');text(270,60,'Padded catch');
      text(195,153,'Right is positive · stopping travel '+p.distance+' m');
      desc='A shuttle enters a padded catch to the right. The average net force during stopping points to the left.';
    } else {
      box(49,76,67,32);text(82,96,'Supply');box(167,76,55,32);text(194,96,'Lamp');
      path('M310 70 Q333 90 310 112');if(p.target){arrow(118,91,42,0);arrow(226,91,66,0);}
      text(302,55,'Collector');text(195,144,`Target ${p.target} J · duration ${p.time} s`);
      text(195,165,'Conversion '+p.eff+'%');
      desc='The electrical supply powers a lamp. The optical collector receives the requested radiant energy over the exposure interval.';
    }
    text(195,194,'Schematic · geometry and arrows illustrative');
    add('title',{id:'physical-setup-title'},item.title);
    add('desc',{id:'physical-setup-desc'},desc);
    return desc;
  }

  const specs=[
    ['coast','Mechanical energy over reachable heights',coast,'E = K + U','Use the pad as zero height. Total energy equals kinetic plus gravitational potential energy.'],
    ['sled','Signed components along forward travel',sled,'W = F d cos θ','Work by the cable equals tension times displacement times cosine of the cable angle.'],
    ['incline','Work during constant-speed ascent',incline,'W = m g h','Cable work equals mass times gravity times vertical height gain.'],
    ['descent','Energy during descent against a brake',descent,'ΔK = ( m g − R ) d','The kinetic-energy gain equals weight minus sliding resistance, times downward distance.'],
    ['catch','Equivalent force over stopping travel',catchForce,'F̄ = ΔK / d','Average net force along travel equals the signed change in kinetic energy divided by stopping distance.'],
    ['dose','Uniform delivery of an optical dose',dose,'Eᵢₙ = Eₒᵤₜ / η','Input energy equals useful energy divided by the efficiency fraction.']
  ];
  function build(account) {
    return Object.fromEntries(specs.map(([key,title,solve])=>{
      const formula='u5Review'+key;
      const model=account(title,formula,inputs=>({...solve(inputs),inputs}));
      return ['work-'+key,{...model,setup}];
    }));
  }
  for(const [key,title,,expression,fallback] of specs) {
    formulaCatalog['u5Review'+key]={revision:1,title,fallback,slots:{},
      tree:['mrow',{},expression.split(' ').map(t=>[['=','+','−','/','(',')'].includes(t)?'mo':'mi',{},[t]])]};
  }
  return {build};
})();
