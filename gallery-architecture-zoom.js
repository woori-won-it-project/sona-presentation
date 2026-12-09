/* Expand only the architecture artwork on an explicit right-arrow press. */
(() => {
 const detail=document.querySelector('#detail');
 const motion=window.sonaMotionPreference??matchMedia('(prefers-reduced-motion: reduce)');
 let active=null,overlay=null,previousFocus=null;
 function close(){
  if(!overlay)return;
  overlay.remove();overlay=null;
  previousFocus?.focus?.({preventScroll:true});previousFocus=null;
 }
 function sync(){
  const page=detail.hidden?null:detail.querySelector('.pdf-page[data-pdf-page="36"].current');
  if(page===active)return;
  close();active=page;
 }
 function open(){
  previousFocus=document.activeElement;
  overlay=document.createElement('div');overlay.className='architecture-zoom-screen';
  overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');
  overlay.setAttribute('aria-label','시스템 아키텍처 확대');overlay.tabIndex=-1;
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox','275 250 1370 770.625');svg.setAttribute('preserveAspectRatio','xMidYMid meet');
  svg.setAttribute('role','img');svg.setAttribute('aria-label','시스템 아키텍처 전체 구성도');
  const image=document.createElementNS(ns,'image');
  image.setAttribute('href',active.querySelector('.pdf-original').getAttribute('src'));
  image.setAttribute('width','1920');image.setAttribute('height','1080');
  svg.append(image);overlay.append(svg);document.body.append(overlay);overlay.focus({preventScroll:true});
  if(!motion.matches)svg.animate([{opacity:0,transform:'scale(.94)'},{opacity:1,transform:'scale(1)'}],{duration:300,easing:'cubic-bezier(.2,.65,.25,1)'});
 }
 window.sonaArchitectureZoomKey=event=>{
  sync();
  if(!active||event.altKey||event.ctrlKey||event.metaKey||event.target?.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(event.target?.tagName))return false;
  const wasOpen=!!overlay;
  if(wasOpen&&['ArrowRight','ArrowDown','PageDown'].includes(event.key)&&!event.repeat){close();return false;}
  if((!wasOpen&&event.key==='ArrowRight')||(wasOpen&&['Escape','ArrowLeft','ArrowUp','PageUp','ArrowRight','ArrowDown','PageDown'].includes(event.key))){
   event.preventDefault();event.stopImmediatePropagation();
   if(!event.repeat){if(wasOpen)close();else open();}
   return true;
  }
  return false;
 };
 document.addEventListener('keydown',window.sonaArchitectureZoomKey,true);
 new MutationObserver(sync).observe(detail,{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden']});
 sync();
})();
