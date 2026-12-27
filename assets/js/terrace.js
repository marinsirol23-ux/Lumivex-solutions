(()=>{
 const study=document.getElementById('primjer');
 if(!study?.classList.contains('terrace-study'))return;
 const wings=study.querySelectorAll('.map-wing');
 const image=document.getElementById('terrace-photo');
 const link=document.getElementById('study-open');
 const positions=study.querySelectorAll('[data-position-choice]');
 const angles=study.querySelectorAll('[data-side-choice]');
 let position=37,side='izvana';
 let version=0;
 const zoom=document.getElementById('study-zoom');
 const detail=zoom.querySelector('img');
 const states=[...angles].flatMap(b=>[...positions].map(p=>({side:b.dataset.sideChoice,position:+p.dataset.positionChoice})));
 function updateZoom(){
  if(!zoom.open)return;
  detail.src=image.src;
  detail.alt=image.alt;
  document.getElementById('study-caption').textContent=
   study.querySelector('[data-position-choice="'+position+'"]').textContent+' · '+
   study.querySelector('[data-side-choice="'+side+'"]').textContent;
 }
 function step(delta){
  const n=states.findIndex(s=>s.side===side&&s.position===position);
  const next=states[(n+delta+states.length)%states.length];
  position=next.position;side=next.side;choose();
 }
 study.querySelector('.zoom-button').addEventListener('click',()=>{
  zoom.showModal();updateZoom()
 });
 zoom.querySelector('.close-view').addEventListener('click',()=>zoom.close());
 zoom.querySelectorAll('[data-step]').forEach(b=>b.addEventListener('click',()=>step(+b.dataset.step)));
 zoom.addEventListener('keydown',e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
   e.preventDefault();step(e.key==='ArrowRight'?1:-1);
  }
 });
 function choose(){
  const state=[...study.querySelectorAll('[data-moment]')].find(el=>Number(el.dataset.moment)===position);
  positions.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.positionChoice===position)));
  angles.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.sideChoice===side)));
  study.querySelectorAll('[data-moment]').forEach(s=>s.hidden=s!==state);
  study.dataset.position=position;
  document.getElementById('travel-readout').textContent=position+' % hoda';
  link.href='./index.html?otvor=1&pogled='+side+'&mod='+state.dataset.mode+'&otvoreno='+position+'#terasa';
  const t=position/100;
  // Same start centres, travel and offset as the exported terrace, projected in plan.
  wings.forEach((rect,i)=>rect.setAttribute('x',36+(1600+1460*i*(1-t)-1540*t)*.055));
  const id=++version;
  const shot=new Image();
  shot.onload=()=>{
   if(id!==version)return;
   image.src=shot.src;
   image.alt=(side==='izvana'?'S bazena':'Iz kuće')+' · '+state.querySelector('h3').textContent;
   updateZoom();
   image.classList.remove('waiting');
  };
  shot.onerror=()=>{if(id===version){image.classList.remove('waiting');image.alt='Prikaz možete otvoriti u 3D vili.';image.removeAttribute('src')}};
  image.classList.add('waiting');
  shot.src='./assets/images/terrace/'+side+'-'+position+'.jpg';
 }
 positions.forEach(b=>b.addEventListener('click',()=>{position=Number(b.dataset.positionChoice);choose()}));
 angles.forEach(b=>b.addEventListener('click',()=>{side=b.dataset.sideChoice;choose()}));
})();
