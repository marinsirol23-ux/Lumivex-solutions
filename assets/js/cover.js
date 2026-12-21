// Resolve the local time before requesting a single lead image.
(() => {
 const mode=['jutro','dan','noc'].indexOf(new URLSearchParams(location.search).get('mod'));
 const hour=new Date().getHours();
 const period=mode>=0?mode:hour<6||hour>=19?2:hour<11?0:1;
 const path='./assets/images/villa-'+['jutro','dan','noc'][period];
 const img=document.createElement('link');
 img.rel='preload';img.as='image';img.fetchPriority='high';
 img.href=path+'.webp';img.imageSrcset=path+'-sm.webp 960w, '+path+'.webp 1620w';
 img.imageSizes='(max-aspect-ratio: 4/5) 184vw, (max-aspect-ratio: 5/3) 167vh, 100vw';
 img.id='initial-photo';img.dataset.time=period;
 document.head.appendChild(img)
})();
