/* Show the two vector profiles directly, without a circular magnifier. */
(() => {
 const detail=document.querySelector('#detail');
 const motion=window.sonaMotionPreference??matchMedia('(prefers-reduced-motion: reduce)');
 let active=null,overlay=null,previousFocus=null;
 function close(){
  if(!overlay)return;
  overlay.remove();overlay=null;previousFocus?.focus?.({preventScroll:true});previousFocus=null;
 }
 function sync(){
  const page=detail.hidden?null:detail.querySelector('.pdf-page[data-pdf-page="42"].current');
  if(page===active)return;
  close();active=page;
 }
 function open(){
  previousFocus=document.activeElement;
  overlay=document.createElement('div');overlay.className='persona-compare-screen';overlay.tabIndex=-1;
  overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-label','석주연과 김진수 프로필 확대');
  for(const [file,name] of [['persona-profile-seokjuyeon.svg','석주연 상세 프로필'],['persona-profile-kimjinsu.svg','김진수 상세 프로필']]){
   const image=document.createElement('img');image.src='assets/slides/'+file;image.alt=name;overlay.append(image);
  }
  document.body.append(overlay);overlay.focus({preventScroll:true});
  if(!motion.matches)overlay.animate([{opacity:0},{opacity:1}],{duration:220,easing:'ease-out'});
 }
 window.sonaPersonaCompareStep=direction=>{
  sync();
  if(!active)return false;
  if(overlay){if(direction<0){close();return true;}return false;}
  if(direction>0){open();return true;}
  return false;
 };
 window.sonaPersonaCompareKey=event=>{
  sync();
  if(!active||event.altKey||event.ctrlKey||event.metaKey||event.target?.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(event.target?.tagName))return false;
  const back=['Escape','ArrowLeft','ArrowUp','PageUp'].includes(event.key);
  const forward=['ArrowRight','ArrowDown','PageDown'].includes(event.key);
  if(overlay){
   if(forward&&!event.repeat)return false;
   if(back||forward){event.preventDefault();event.stopImmediatePropagation();if(back&&!event.repeat)close();return true;}
   return false;
  }
  if(event.key!=='ArrowRight')return false;
  event.preventDefault();event.stopImmediatePropagation();if(!event.repeat)open();return true;
 };
 document.addEventListener('keydown',window.sonaPersonaCompareKey,true);
 new MutationObserver(sync).observe(detail,{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden']});
 sync();
})();
