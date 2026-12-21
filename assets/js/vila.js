// The photo is a complete first view. Load the interactive scene on intent.
(() => {
 const $=id=>document.getElementById(id);
 const rect=$('showroom'),header=document.querySelector('[data-header]');
 const still=$('villa-cover'),status=rect.querySelector('.entry-status');
 const periods=['jutro','dan','noc'];
 const lights=rect.querySelectorAll('.intro-light button');
 const preset=periods.indexOf(new URLSearchParams(location.search).get('mod'));
 let automatic=preset<0,light=+$('initial-photo').dataset.time;
 let loading=false,openRequest=null,lastTrigger=null;
 function paint(id){
  light=id;
  const path='./assets/images/villa-'+periods[id];
  still.sizes=$('initial-photo').imageSizes;
  still.srcset=path+'-sm.webp 960w, '+path+'.webp 1620w';
  still.src=path+'.webp';
  lights.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.time===id)))
 }
 paint(light);
 function localTime(){
  if(!automatic||document.hidden||rect.classList.contains('ready'))return;
  const h=new Date().getHours(),next=h<6||h>=19?2:h<11?0:1;
  if(next!==light)paint(next)
 }
 setInterval(localTime,60000);
 document.addEventListener('visibilitychange',localTime);
 lights.forEach(b=>b.addEventListener('click',()=>{automatic=false;paint(+b.dataset.time)}));
 function script(name){
  return new Promise((ok,fail)=>{
   const el=document.createElement('script');
   el.src='./assets/js/'+name+'.js';el.onload=ok;el.onerror=fail;
   document.body.append(el)
  })
 }
 function failed(){
  rect.classList.add('offline');rect.classList.remove('pending');
  if(openRequest)status.textContent='Za 3D prikaz uključite grafičko ubrzanje i osvježite stranicu.';
  openRequest=null
 }
 async function load(){
  if(loading)return;
  loading=true;
  const preload=document.createElement('link');
  preload.rel='preload';preload.as='script';preload.href='./assets/js/showroom.js';
  document.head.append(preload);
  try{await script('sky');await script('showroom')}catch{failed()}
 }
 function start(){
  if(!openRequest)return;
  const detail=openRequest;
  openRequest=null;
  status.textContent='';rect.classList.remove('pending');
  rect.dispatchEvent(new CustomEvent('enter-villa',{detail}))
 }
 function select(index,trigger){
  if(window.scrollY>0)window.scrollTo({top:0,behavior:'instant'});
  lastTrigger=trigger;
  if(rect.classList.contains('tour'))return;
  openRequest={index};
  if(rect.classList.contains('offline')){failed();return}
  if(rect.classList.contains('ready')){start();return}
  status.textContent='Pripremam 3D prikaz…';
  rect.classList.add('pending');
  load()
 }
 rect.addEventListener('villa-ready',()=>{
  if(!automatic)rect.querySelector('.stage [data-time="'+light+'"]').click();
  start()
 });
 rect.addEventListener('villa-failed',failed);
 rect.addEventListener('overview',()=>{
  if(lastTrigger&&!openRequest){
   const el=lastTrigger;lastTrigger=null;
   if($('arrival').contains(el))el.focus({preventScroll:true});
   else rect.querySelector('.explore').focus({preventScroll:true});
  }
 });
 document.querySelectorAll('[data-pin],a[href="#terasa"]').forEach(trigger=>{
  const index=trigger.hasAttribute('data-pin')?+trigger.dataset.pin:null;
  trigger.addEventListener('click',e=>{e.preventDefault();select(index,trigger)});
  trigger.addEventListener('pointerenter',load,{once:true});
  trigger.addEventListener('focus',load,{once:true})
 });
 function headerState(){
  const hide=rect.classList.contains('tour')&&(rect.getBoundingClientRect().top>=-header.offsetHeight||document.body.classList.contains('has-showroom'));
  header.classList.toggle('in-studio',hide);
  header.inert=hide
 }
 new MutationObserver(headerState).observe(rect,{attributes:true,attributeFilter:['class']});
 new MutationObserver(()=>{
  if(!rect.classList.contains('ready'))return;
  const chosen=Array.from(lights).find(b=>b.getAttribute('aria-pressed')==='true');
  if(chosen&&+chosen.dataset.time!==light)paint(+chosen.dataset.time)
 }).observe(rect.querySelector('.intro-light'),{subtree:true,attributes:true,attributeFilter:['aria-pressed']});
 window.addEventListener('scroll',headerState,{passive:true});
 window.addEventListener('resize',headerState);
 document.querySelectorAll('a[href="#vila"]').forEach(a=>a.addEventListener('click',()=>{
  if(rect.classList.contains('tour'))$('back-villa').click()
 }));
 if(location.hash==='#terasa')select(null,null);
 window.addEventListener('hashchange',()=>{if(location.hash==='#terasa')select(null,null)});
 $('take').addEventListener('click',()=>{$('upit').hidden=false});
})();
