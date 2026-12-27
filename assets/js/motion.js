(() => {
 const demo=document.getElementById('motor-film');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 if(demo){
  // Let the visitor scrub, pause and replay. Run only one preview when visible.
  let started=reduce.matches;
  const observe=new IntersectionObserver(([entry])=>{
   if(!entry.isIntersecting){demo.pause();return}
   if(started||entry.intersectionRatio<.52||reduce.matches)return;
   started=true;
   demo.play().catch(()=>{ /* Native controls work if autoplay is unavailable. */ });
  },{threshold:[0,.52]});
  demo.addEventListener('play',()=>started=true);
  reduce.addEventListener('change',()=>{if(reduce.matches)demo.pause()});
  observe.observe(demo);
  return;
 }

 const showroom=document.getElementById('showroom');
 if(!showroom)return;
 const $=id=>document.getElementById(id);
 const button=$('motor-demo'),master=showroom.querySelector('[data-bay="2"]');
 const range=$('range');
 let timer=0,active=false;
 function finish(stop){
  if(!active)return;
  clearTimeout(timer);
  active=false;
  button.textContent='Prikaži rad motora';
  delete button.dataset.running;
  if(stop)$('stop').click();
 }
 function move(open,done){
  const goal=open?100:0;
  $(open?'openpanel':'closepanel').click();
  const start=performance.now();
  function check(){
   if(+range.value===goal){
    timer=setTimeout(done,open?260:940);
   }else if(performance.now()-start>12000)finish(true);
   else timer=setTimeout(check,90);
  }
  check();
 }
 button.addEventListener('click',()=>{
  if(active){finish(true);return}
  active=true;
  button.textContent='Zaustavi prikaz';
  button.dataset.running='true';
  const reopen=()=>move(true,()=>finish(false));
  if(+range.value===0)reopen();
  else move(false,reopen);
 });
 function available(){
  const show=master.getAttribute('aria-pressed')==='true'&&
   !showroom.querySelector('[data-cam="6"][aria-pressed="true"],[data-cam="7"][aria-pressed="true"]')&&!reduce.matches;
  button.hidden=!show;
  if(!show)finish(false);
 }
 // Any manual command takes precedence over the demonstration.
 showroom.addEventListener('click',e=>{
  if(active&&e.target.closest('button')&& !button.contains(e.target) && e.isTrusted)finish(true);
 },true);
 range.addEventListener('input',()=>finish(false));
 document.addEventListener('visibilitychange',()=>{if(document.hidden)finish(true)});
 reduce.addEventListener('change',available);
 const observer=new MutationObserver(available);
 for(const group of [$('locations'),$('angles')])observer.observe(group,{subtree:true,attributes:true,attributeFilter:['aria-pressed']});
 available();
})();
