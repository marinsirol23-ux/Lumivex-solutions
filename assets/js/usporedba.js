(() => {
 for(const figure of document.querySelectorAll('.facade-compare')){
  const slider=figure.querySelector('input[type="range"]');
  function split(value){
   slider.value=value;
   slider.parentElement.style.setProperty('--split',value+'%');
   slider.setAttribute('aria-valuetext',Number(value)===0?'Bez sjenila':Number(value)===100?'Sa sjenilima':value+' % prikaza sa sjenilima')
  }
  split(slider.value);
  slider.oninput=()=>split(slider.value);
  figure.querySelectorAll('[data-side]').forEach(button=>button.onclick=()=>split(button.dataset.side))
 }
 const dialog=document.getElementById('project-view');
 if(!dialog)return;
 const gallery=[...document.querySelectorAll('.project')];
 const content=dialog.querySelector('.project-content');
 let index=0;
 function show(i){
  index=(i+gallery.length)%gallery.length;
  const source=gallery[index];
  // Move the existing figure to retain exactly the same slider and position.
  if(content.firstElementChild)gallery[+content.dataset.index].querySelector('.figure-slot').appendChild(content.firstElementChild);
  content.dataset.index=index;
  content.appendChild(source.querySelector('.facade-compare'));
  dialog.querySelector('h2').textContent=source.querySelector('h2').textContent;
  dialog.querySelector('.page-count').textContent=(index+1)+' / '+gallery.length;
  if(!dialog.open)dialog.showModal()
 }
 gallery.forEach((card,i)=>card.querySelector('.zoom-button').onclick=()=>show(i));
 dialog.querySelector('.previous').onclick=()=>show(index-1);
 dialog.querySelector('.next').onclick=()=>show(index+1);
 dialog.querySelector('.close-view').onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>gallery[index].querySelector('.figure-slot').appendChild(content.firstElementChild));
 dialog.addEventListener('keydown',e=>{
  if(e.target.matches('input'))return;
  if(e.key==='ArrowRight')show(index+1);
  if(e.key==='ArrowLeft')show(index-1)
 })
})();
