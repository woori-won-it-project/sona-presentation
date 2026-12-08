/* Existing presentation arrows focus team members in groups of two, two, one. */
(()=>{
 const detail=document.querySelector('#detail');
 const members=[{name:'김동하',x:88},{name:'김예지',x:440},{name:'선예린',x:792},{name:'엄지인',x:1144},{name:'이승태',x:1496}];
 const groups=[[0,1],[2,3],[4]];
 let active=null;
 function mount(page){
  if(page._teamZoom)return page._teamZoom;
  const frame=page.querySelector('.pdf-frame'),layer=document.createElement('div');layer.className='team-zoom';
  const shade=document.createElement('div');shade.className='team-zoom-shade';layer.append(shade);
  const cards=members.map((member,index)=>{
   const card=document.createElement('div');card.className='team-zoom-card';card.setAttribute('aria-hidden','true');
   const target=index===4?960:index%2===0?696:1224;
   card.style.cssText=`left:${member.x/1920*100}%;--team-shift:${(target-member.x-168)/19.2}cqw`;
   const image=new Image();image.src=page.querySelector('.pdf-original').getAttribute('src');image.alt='';
   image.style.cssText=`left:${-member.x/336*100}%;`;card.append(image);layer.append(card);return card;
  });
  let index=-1;
  const status=document.createElement('span');status.className='team-zoom-status';status.setAttribute('aria-live','polite');
  layer.append(status);frame.append(layer);
  function select(value){
   index=Math.max(-1,Math.min(groups.length,value));frame.classList.toggle('team-zoom-active',index>=0&&index<groups.length);
   cards.forEach((card,i)=>card.classList.toggle('selected',index>=0&&index<groups.length&&groups[index].includes(i)));
   status.textContent=index<0||index===groups.length?'팀원 전체 보기':groups[index].map(i=>members[i].name).join(' · ')+' · '+(index+1)+' / '+groups.length;
  }
  select(-1);const api={reset:()=>select(-1),step:direction=>{if(direction>0&&index<groups.length){select(index+1);return true}if(direction<0&&index>=0){select(index-1);return true}return false},close:()=>{if(index<0||index===groups.length)return false;select(-1);return true}};page._teamZoom=api;return api;
 }
 function sync(){
  const page=detail.hidden?null:detail.querySelector('.pdf-page[data-pdf-page="4"].current');
  if(page===active)return;if(active)active._teamZoom?.reset();active=page;if(page)mount(page).reset();
 }
 new MutationObserver(sync).observe(detail,{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden']});
 window.sonaTeamZoomStep=direction=>!detail.hidden&&!!active?._teamZoom.step(direction);
 document.addEventListener('keydown',event=>{if(event.key==='Escape'&&active?._teamZoom.close()){event.preventDefault();event.stopImmediatePropagation()}},true);
 sync();
})();
