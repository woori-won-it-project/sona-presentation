/* Keep the original portraits intact until the page entrance and scroll finish. */
(()=>{
 const detail=document.querySelector('#detail'),reduced=(window.sonaMotionPreference ?? matchMedia('(prefers-reduced-motion:reduce)'));
 let active=null,raf=0,lastScroll=performance.now();
 detail.addEventListener('scroll',()=>{lastScroll=performance.now()},{passive:true});
 function start(){
  cancelAnimationFrame(raf);raf=0;
  if(!active)return;
  active.classList.remove('characters-running');
  if(reduced.matches||document.hidden)return;
  const page=active,entered=performance.now();
  function wait(now){
   if(active!==page||!page.isConnected)return;
   const image=page.querySelector('.pdf-original');
   if(now-entered>=1250&&now-lastScroll>=150&&image?.complete&&image.naturalWidth){
    page.classList.add('characters-running');raf=0;return;
   }
   raf=requestAnimationFrame(wait);
  }
  raf=requestAnimationFrame(wait);
 }
 function sync(){
  const page=detail.hidden?null:detail.querySelector('.pdf-page[data-pdf-page="11"].current');
  if(page===active)return;
  if(active)active.classList.remove('characters-running');
  active=page;start();
 }
 new MutationObserver(sync).observe(detail,{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden']});
 reduced.addEventListener('change',start);document.addEventListener('visibilitychange',start);sync();
})();
