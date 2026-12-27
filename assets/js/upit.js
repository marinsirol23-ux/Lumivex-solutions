// Public hooks for the villa's existing snapshot and draft controls.
const $=id=>document.getElementById(id);
function prepare(){
 const text=id=>$(id).value.trim();
 return ['Poštovani,','','Zanima me rješenje sjenila za projekt u nastavku.',
  'Uloga — '+text('role'),'Faza — '+text('phase'),'Interes — '+text('interest'),
  text('place')&&'Lokacija — '+text('place'),
  text('reference')&&'Primjer — '+$('reference').selectedOptions[0].textContent+' · '+$('example-detail').textContent,
  '\n'+text('wish'),$('saved-view').hidden?'':'\n'+$('focus-bay').textContent.replace(/^ · /,'Odabrano — ')+'\n'+$('options').textContent,
  '\nMolim vas da predložite sljedeći korak i navedete koje su vam podloge potrebne.',
  '\nLijep pozdrav',text('person'),text('email')].filter(Boolean).join('\n').replace(/\r?\n/g,'\r\n');
}
function valid(){
 $('person').setCustomValidity($('person').value.trim()?'':'Unesite svoje ime.');
 $('wish').setCustomValidity($('wish').value.trim()?'':'Ukratko opišite svoj cilj.');
 return $('request').reportValidity();
}
(()=>{
 const form=$('request'), fileInput=$('files'), reference=$('reference');
 const gallery=!!document.querySelector('.project-index');
 const topic=document.body.dataset.topic;
 const sent=$('sent'),submit=$('send-label');
 let key=null,sending=false;
 function changed(){key=null;message('');$('fallback').hidden=true}
 function restart(){
  if(!sent.hidden){
   sent.hidden=true;form.hidden=false;
   $('upit').querySelectorAll('h2,.section-kicker,.next-step').forEach(n=>n.hidden=false);
  }
 }
 const message=t=>$('notice').textContent=t;
 const bays={'-1':'Cijela vila','0':'Natkrivena terasa','1':'Soba uz more','2':'Glavna soba'};
 $('interest').value=topic||'Želim savjet pri odabiru';
 if(topic==='Razrada za arhitekte')$('role').selectedIndex=1;
 $('selection').hidden=!gallery;
 $('role').onchange=()=>{
  $('wish').placeholder=$('role').selectedIndex===1?'Za otvor prema terasi treba provjeriti slobodan prolaz i položaj vodilice.':'Želimo sačuvati pogled prema moru, a zakloniti blagovaonicu od susjedne terase.';
 };
 $('role').onchange();
 reference.onchange=()=>{
  changed();
  const id=reference.value;
  $('example-detail').textContent=reference.selectedOptions[0].dataset.detail||'';
  $('selection-thumb').hidden=!id;
  if(id)$('selection-thumb').src='./assets/images/projects/'+id+'-after-sm.webp';
  $('interest').value=id?(['4','6'].includes(id)?'Sklopiva sjenila':'Klizna sjenila'):'Želim savjet pri odabiru';
  $('wish').placeholder=id?'Koji vam se dio primjera sviđa? Opišite otvor na svom objektu.':'Ukratko opišite svoj cilj.';
 };
 function go(project){
  if(sending)return;
  restart();
  if(gallery&&reference.value!==(project||'')){reference.value=project||'';reference.onchange()}
  $('upit').hidden=false;
  $('upit').querySelector('h2').focus({preventScroll:true});
  $('upit').scrollIntoView({block:'start'});
 }
 document.querySelectorAll('a[href="#upit"]').forEach(link=>link.addEventListener('click',e=>{
  e.preventDefault();
  go(link.closest('.project')?.id.split('-')[1]);
 }));
 if(location.hash==='#upit')go();
 window.addEventListener('hashchange',()=>{if(location.hash==='#upit')go()});
 $('take')?.addEventListener('click',()=>{
  restart();changed();
  const bay=document.querySelector('#locations [aria-pressed="true"]')?.dataset.bay??'-1';
  $('focus-bay').textContent=' · '+bays[bay];
  $('interest').value=bay==='-1'?'Više sustava':bay==='1'?'Sklopiva sjenila':'Klizna sjenila';
  $('upit').hidden=false;
 });
 $('remove-view').addEventListener('click',()=>{changed();$('focus-bay').textContent='';$('interest').selectedIndex=0});
 form.oninput=e=>{
  changed();
  e.target.setCustomValidity?.('');
 };
 const files=[];
 function renderFiles(){
  $('file-list').replaceChildren();
  files.forEach((f,i)=>{
   const li=document.createElement('li'),remove=document.createElement('button');
   remove.type='button';remove.textContent='Ukloni';remove.className='txtlink';
   remove.setAttribute('aria-label','Ukloni '+f.name);
   remove.onclick=()=>{files.splice(i,1);renderFiles();changed()};
   li.append(f.name,remove);$('file-list').append(li);
  });
 }
 fileInput.onchange=()=>{
  const picked=[...fileInput.files];
  fileInput.value='';
  if(picked.length+files.length>3)return message('Možete priložiti najviše tri datoteke.');
  if(picked.some(f=>!/\.(jpe?g|png|pdf)$/i.test(f.name)||f.size>5*1024*1024||!f.size||f.name.length>150))return message('Priložite PDF, JPG ili PNG do 5 MB s nazivom do 150 znakova.');
  files.push(...picked);renderFiles();changed();
 };
 $('copy').onclick=async()=>{
  if(!valid())return;
  try{await navigator.clipboard.writeText(prepare());message('Tekst je kopiran. Privitke dodajte zasebno.')}
  catch{const field=$('fallback');field.hidden=false;field.style.display='block';field.value=prepare();field.select();message('Kopirajte označeni tekst.')}
 };
 $('new-request').onclick=()=>go();
 function body(){
  const data=new FormData();
  for(const name of ['person','email','role','phase','place','interest','wish','reference','website'])data.append(name,$(name).value.trim());
  for(const [index,file] of files.entries()){
   const ext=file.name.split('.').pop().toLowerCase();
   data.append('file',file,'Prilog-'+(index+1)+'.'+ext);
  }
  if(!$('saved-view').hidden){
   data.append('bay',$('focus-bay').textContent.replace(/^ · /,''));
   data.append('options',$('options').textContent.trim());
   const src=$('proof').getAttribute('src');
   if(src?.startsWith('data:image/jpeg;base64,')){
    const bytes=Uint8Array.from(atob(src.split(',')[1]),c=>c.charCodeAt(0));
    data.append('photo',new Blob([bytes],{type:'image/jpeg'}),'Lumivex-vila.jpg');
   }
  }
  return data;
 }
 function done(code){
  const count=files.length+Number(!$('saved-view').hidden&&$('proof').hasAttribute('src'));
  if(!$('saved-view').hidden)$('remove-view').click();
  form.reset();files.length=0;renderFiles();changed();
  $('fallback').value='';
  if(topic==='Razrada za arhitekte')$('role').selectedIndex=1;
  $('role').onchange();
  $('interest').value=topic||'Želim savjet pri odabiru';
  if(gallery)reference.onchange();
  form.hidden=true;
  $('upit').querySelectorAll('h2,.section-kicker,.next-step').forEach(n=>n.hidden=true);
  $('confirmation').textContent='Oznaka upita '+code+' · Broj privitaka '+count+'. Odgovorit ćemo vam e-poštom.';
  sent.hidden=false;sent.focus({preventScroll:true});$('upit').scrollIntoView({block:'start'});
 }
 form.onsubmit=async e=>{
  e.preventDefault();
  if(sending||form.hidden||!valid())return;
  sending=true;
  const abort=new AbortController();
  const timer=setTimeout(()=>abort.abort(),90000);
  const controls=[...form.elements,$('take')].filter(n=>n&&!n.disabled);
  controls.forEach(n=>n.disabled=true);
  form.setAttribute('aria-busy','true');submit.textContent='Šaljem upit…';
  let code;
  try{
   key??=crypto.randomUUID();
   const res=await fetch('/upiti/posalji',{method:'POST',credentials:'omit',redirect:'error',referrerPolicy:'same-origin',
    headers:{'X-Lumivex-Request':key},body:body(),signal:abort.signal});
   if(!res.ok)throw Object.assign(Error(),{status:res.status});
   const result=await res.json();
   if(result.ok!==true||result.code!=='LX-'+key.slice(0,8).toUpperCase())throw Error();
   code=result.code;
  }catch(err){
   const reason={
    409:'Slanje ovog upita još nije potvrđeno. Pokušajte ponovno za minutu. Ako se poruka ponovi, javite nam se na info@lumivex-solutions.com.',
    413:'Privitci su preveliki. Smanjite ih ili uklonite jedan pa pokušajte ponovno.',
    422:'Provjerite adresu e-pošte i jesu li privitci ispravni PDF, JPG ili PNG dokumenti.',
    429:'Previše pokušaja slanja. Pričekajte minutu pa pokušajte ponovno.'
   };
   message(reason[err.status]||'Slanje nije potvrđeno. Podaci i privitci ostaju u obrascu. Pokušajte ponovno ili nam pišite na info@lumivex-solutions.com.');
   $('notice').focus();
  }finally{
   clearTimeout(timer);sending=false;controls.forEach(n=>n.disabled=false);
   form.removeAttribute('aria-busy');submit.textContent='Pošalji upit ↗';
  }
  if(code)done(code);
 };
})();
