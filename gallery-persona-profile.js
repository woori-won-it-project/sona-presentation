/* Reveal the sharp persona profile only on an explicit arrow-key press. */
(()=>{
 const detail=document.querySelector('#detail');let active=null;
 function sync(){
  const page=detail.hidden?null:detail.querySelector('.pdf-page[data-pdf-page="42"]:not([data-persona-compare-only]).current');
  if(page===active)return;
  active?.classList.remove('profile-expanded');active=page;
  active?.classList.remove('profile-expanded');
 }
 new MutationObserver(sync).observe(detail,{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden']});
 window.sonaPersonaProfileKey=event=>{
  sync();
  if(!active||event.altKey||event.ctrlKey||event.metaKey||event.target?.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(event.target?.tagName))return false;
  const forward=['ArrowRight','ArrowDown'].includes(event.key),back=['ArrowLeft','ArrowUp','Escape'].includes(event.key);
  const open=active.classList.contains('profile-expanded');
  if((forward&&!open)||(back&&open)||((forward||back)&&event.repeat)){
   event.preventDefault();event.stopImmediatePropagation();
   if(!event.repeat)active.classList.toggle('profile-expanded',forward);
   return true;
  }
  return false;
 };
 document.addEventListener('keydown',window.sonaPersonaProfileKey,true);
 sync();
})();
