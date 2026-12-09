/* Memory-to-memo explanation followed by two actual persona memos. */
(() => {
 const detail=document.querySelector('#detail');
 const motion=window.sonaMotionPreference??matchMedia('(prefers-reduced-motion: reduce)');
 let active=null,overlay=null,previousFocus=null,step=0;
 function close(){
  if(!overlay)return;
  overlay.remove();overlay=null;step=0;previousFocus?.focus?.({preventScroll:true});previousFocus=null;
 }
 function sync(){
  const page=detail.hidden?null:detail.querySelector('.pdf-page[data-pdf-page="43"].current');
  if(page===active)return;close();active=page;
 }
 function open(value=1){
  const immediate=step===1&&value===2;
  if(!overlay)previousFocus=document.activeElement;
  else overlay.remove();
  step=value;
  overlay=document.createElement('div');overlay.className='memory-memo-screen'+(step===2?' memory-memo-comparison':' memory-memo-intro');overlay.tabIndex=-1;
  overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-label',step===1?'사람의 기억을 AI의 메모로':'금융지식 수준에 따른 두 페르소나 메모 비교');
  if(step===1){
   const panel=document.createElement('div');panel.className='memory-memo-window';
   const image=document.createElement('img');image.src='assets/slides/human-memory-ai-memo.svg';image.alt='설명서를 읽고 남은 기억이 같은 색의 조각으로 AI 메모에 기록되는 모습';panel.append(image);overlay.append(panel);
  }else{
   const header=document.createElement('div');header.className='memo-comparison-branch';
   header.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 48 1920 48" aria-hidden="true"><path d="M960 54V66H478V92M960 66H1442V92M466 80l12 12 12-12M1430 80l12 12 12-12" fill="none" stroke="#6c8da7" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
   const columns=document.createElement('div');columns.className='memo-comparison-columns';
   for(const [level,label] of [['high','금융지식 높음'],['low','금융지식 낮음']]){
    const card=document.createElement('section');card.className='memo-comparison-card';
    const heading=document.createElement('div');heading.className='memo-comparison-heading';
    const title=document.createElement('h2');title.textContent=label;
    const character=document.createElement('img');character.className='memo-persona-character';character.src='assets/slides/memo-character-'+level+'.png';character.alt=label+'을 나타내는 캐릭터';
    heading.append(title,character);
    const image=document.createElement('img');image.src='assets/slides/memo-financial-knowledge-'+level+'.png';image.alt=label+' 페르소나가 실제로 작성한 메모';
    card.append(heading,image);columns.append(card);
   }
   const panel=document.createElement('div');panel.className='memory-memo-window memory-memo-comparison-window';
   panel.append(header,columns);overlay.append(panel);
  }
  document.body.append(overlay);overlay.focus({preventScroll:true});
  if(!motion.matches&&!immediate)overlay.animate([{opacity:0},{opacity:1}],{duration:280,easing:'ease-out'});
 }
 window.sonaMemoryMemoStep=direction=>{
  sync();if(!active)return false;
  if(overlay){
   if(direction<0){if(step===2)open(1);else close();return true;}
   if(direction>0&&step===1){open(2);return true;}
   return false;
  }
  if(direction>0){open();return true;}return false;
 };
 window.sonaMemoryMemoKey=event=>{
  sync();
  if(!active||event.altKey||event.ctrlKey||event.metaKey||event.target?.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(event.target?.tagName))return false;
  const back=['Escape','ArrowLeft','ArrowUp','PageUp'].includes(event.key),forward=['ArrowRight','ArrowDown','PageDown'].includes(event.key);
  if(overlay){
   if(forward&&step===1){
    event.preventDefault();event.stopImmediatePropagation();
    if(!event.repeat)open(2);
    return true;
   }
   if(forward&&!event.repeat&&step===2)return false;
   if(back||forward){
    event.preventDefault();event.stopImmediatePropagation();
    if(!event.repeat){if(event.key==='Escape')close();else window.sonaMemoryMemoStep(back?-1:1);}
    return true;
   }
   return false;
  }
  if(event.key!=='ArrowRight')return false;
  event.preventDefault();event.stopImmediatePropagation();if(!event.repeat)open();return true;
 };
 document.addEventListener('keydown',window.sonaMemoryMemoKey,true);
 new MutationObserver(sync).observe(detail,{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden']});
 sync();
})();
