/* Private review only: approved print identity and scoped presentation. */
(() => {
 'use strict';
 const lesson=document.querySelector('#lesson'), title=lesson?.querySelector('h1'), grid=lesson?.querySelector('.grid');
 if(!title||!grid)return;
 const wires=location.pathname.endsWith('/unit-07-lab-two-wires.html');
 const cls='psn-u7-native';
 document.body.classList.add(cls);
 if(wires)document.body.classList.add(cls+'--wires');
 const brand=document.createElement('p');
 brand.className='psn-u7-print-brand';
 const crest=document.createElement('img');
 crest.src='/assets/branding/physics-with-sir-najam-logo.png';
 crest.alt='';
 brand.append(crest,'Physics with Sir Najam · Grade XI Numerical Laboratory');
 lesson.prepend(brand);
 if(!wires)return;
 const model=grid.querySelector('#model-panel'), plot=grid.querySelector('#graph')?.closest('.panel');
 if(!model||!plot)return;
 const group=document.createElement('div');
 group.className='psn-u7-comparison-pair';
 const continuation=document.createElement('h2');
 continuation.className='psn-u7-continuation';
 continuation.append(crest.cloneNode(),'Two wires carrying different loads · Model, graphs and results (continued)');
 model.before(group);group.append(continuation,model,plot);
})();
