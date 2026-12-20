// Independent equations using the public original input values, not the browser's model.
'use strict';
const a=require('node:assert/strict');
const {PI,sqrt}=Math, g=9.81, area=d=>PI*d*d/4;
const checks=[];
function close(label,actual,rounded){const tolerance=.5*10**(-String(rounded).split('.')[1].length)+1e-12;
 a.ok(Math.abs(actual-rounded)<=tolerance,label+': '+actual);checks.push(label+' = '+actual);}
const r=.00065,mu=.32,rho=965,drho=2570-rho,v=.0028;
const terminal=(4*PI*r**3*drho*g/3)/(6*PI*mu*r);
close('PR04 drag magnitude µN',6*PI*mu*r*v*1e6,10.978);
close('PR04 terminal mm/s',terminal*1000,4.6196);
a.ok(rho*2*r*terminal/mu<.10&&rho*2*r*v/mu<.10);
const va=.94,q=area(.052)*va,vb=q/area(.031),p0=24.7,pB=p0+998*(va**2-vb**2)/2000-998*g*.42/1000;
close('PR05 discharge L/s',q*1000,1.9963);close('PR05 vB m/s',vb,2.6449);
close('PR05 B gauge kPa',pB,17.538);close('PR05 B absolute kPa',pB+101.3,118.84);
close('PR05 level-tap gauge kPa',p0+998*(va**2-vb**2)/2000,21.65);
const share=2.73/3;
close('PR06 branch L/s',share,.91);close('PR06 group L/s',2.73-share,1.82);
close('PR06 bore mm',2*sqrt((share/1000)/(1.35*PI))*1000,29.296);
const h=.385,d=.013,orifice=area(d),speed=sqrt(2*g*h);
a.ok(h>=4*d&&orifice/.083<.1);
close('PR07 speed m/s',speed,2.7484);
close('PR07 flow L/s',orifice*speed*1000,.3648);
console.log(checks.join('\n'));
