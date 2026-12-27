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
 const recipient='info@lumivex-solutions.com';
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
  const id=reference.value;
  $('example-detail').textContent=reference.selectedOptions[0].dataset.detail||'';
  $('selection-thumb').hidden=!id;
  if(id)$('selection-thumb').src='./assets/images/projects/'+id+'-after-sm.webp';
  $('interest').value=id?(['4','6'].includes(id)?'Sklopiva sjenila':'Klizna sjenila'):'Želim savjet pri odabiru';
  $('wish').placeholder=id?'Koji vam se dio primjera sviđa? Opišite otvor na svom objektu.':'Ukratko opišite svoj cilj.';
 };
 function go(project){
  if(gallery){reference.value=project||'';reference.onchange()}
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
  const bay=document.querySelector('#locations [aria-pressed="true"]')?.dataset.bay??'-1';
  $('focus-bay').textContent=' · '+bays[bay];
  $('interest').value=bay==='-1'?'Više sustava':bay==='1'?'Sklopiva sjenila':'Klizna sjenila';
  $('upit').hidden=false;
 });
 $('remove-view').addEventListener('click',()=>{$('focus-bay').textContent='';$('interest').selectedIndex=0});
 form.oninput=e=>{
  message('');$('fallback').hidden=true;
  e.target.setCustomValidity?.('');
 };
 const files=[];
 function renderFiles(){
  $('file-list').replaceChildren();
  files.forEach((f,i)=>{
   const li=document.createElement('li'),remove=document.createElement('button');
   remove.type='button';remove.textContent='Ukloni';remove.className='txtlink';
   remove.setAttribute('aria-label','Ukloni '+f.name);
   remove.onclick=()=>{files.splice(i,1);renderFiles();message('')};
   li.append(f.name,remove);$('file-list').append(li);
  });
  form.classList.toggle('has-files',!!files.length);
  $('send-label').textContent=files.length?'Preuzmi upit s prilozima (.eml) ↓':'Otvori u e-pošti ↗';
  $('mail').hidden=!files.length;
  $('send-hint').textContent=files.length?'Otvorite preuzeti nacrt u aplikaciji za e-poštu, provjerite priloge i pošaljite poruku.':'Provjerite i pošaljite upit u aplikaciji za e-poštu.';
 }
 fileInput.onchange=()=>{
  const picked=[...fileInput.files];
  fileInput.value='';
  if(picked.length+files.length>3)return message('Možete priložiti najviše tri datoteke.');
  if(picked.some(f=>!/\.(jpe?g|png|pdf)$/i.test(f.name)||f.size>5*1024*1024||!f.size||f.name.length>150))return message('Priložite PDF, JPG ili PNG do 5 MB s nazivom do 150 znakova.');
  files.push(...picked);renderFiles();
 };
 function mail(){
  if(!valid())return;
  message(files.length||!$('saved-view').hidden?'Priloge dodajte ručno u aplikaciji za e-poštu ili preuzmite nacrt s prilozima.':'Ako se aplikacija ne otvori, kopirajte upit i pošaljite ga na '+recipient+'.');
  location.href='mailto:'+recipient+'?subject='+encodeURIComponent('Projektni upit · '+$('phase').value)+'&body='+encodeURIComponent(prepare());
 }
 $('mail').onclick=mail;
 $('copy').onclick=async()=>{
  if(!valid())return;
  try{await navigator.clipboard.writeText(prepare());message('Tekst je kopiran. Privitke dodajte zasebno.')}
  catch{const field=$('fallback');field.hidden=false;field.style.display='block';field.value=prepare();field.select();message('Kopirajte označeni tekst.')}
 };
 // A mailto link cannot carry attachments. Prepare an unsent local MIME draft instead.
 function base64(blob){
  return new Promise((resolve,reject)=>{
   const reader=new FileReader();
   reader.onload=()=>resolve(reader.result.split(',')[1].replace(/.{76}(?=.)/g,'$&\r\n'));
   reader.onerror=reader.onabort=reject;
   reader.readAsDataURL(blob);
  });
 }
 async function draft(){
  const boundary='----Lumivex-Attachments';
  const lines=['X-Unsent: 1','To: '+recipient,'Date: '+new Date().toUTCString().replace('GMT','+0000'),
   'Subject: Projektni upit - Lumivex Solutions','MIME-Version: 1.0','Content-Type: multipart/mixed; boundary="'+boundary+'"','',
   '--'+boundary,'Content-Type: text/plain; charset=UTF-8','Content-Transfer-Encoding: base64','',await base64(new Blob([prepare()]))];
  function attach(type,name,data){
   lines.push('--'+boundary,'Content-Type: '+type,'Content-Disposition: attachment; filename="'+name+'"','Content-Transfer-Encoding: base64','',data);
  }
  const shot=$('proof').getAttribute('src');
  if(!$('saved-view').hidden&&shot?.startsWith('data:image/jpeg;base64,'))attach('image/jpeg','Lumivex-vila.jpg',shot.split(',')[1].replace(/.{76}(?=.)/g,'$&\r\n'));
  for(const [i,file] of files.entries()){
   const ext=file.name.split('.').pop().toLowerCase();
   const type=ext==='pdf'?'application/pdf':ext==='png'?'image/png':'image/jpeg';
   attach(type,'Prilog-'+(i+1)+'.'+ext,await base64(file));
  }
  lines.push('--'+boundary+'--','');
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([lines.join('\r\n')],{type:'message/rfc822'}));
  a.download='Lumivex-projektni-upit.eml';
  a.hidden=true;form.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
 }
 form.onsubmit=async e=>{
  e.preventDefault();
  if(!files.length)return mail();
  if(form.inert||!valid())return;
  form.inert=true;
  try{
   await draft();
   message('Otvorite preuzetu datoteku .eml i pošaljite poruku. Ako aplikacija ne podržava nacrte, kopirajte upit i dodajte priloge ručno.');
  }catch{message('Nacrt se nije mogao pripremiti. Kopirajte upit i dodajte priloge u aplikaciji za e-poštu.')}
  finally{form.inert=false}
 };
})();
