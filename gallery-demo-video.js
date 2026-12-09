/* A trusted ArrowRight gesture starts the demo with its original audio. */
(() => {
 const detail=document.querySelector('#detail');
 let active=null,started=false,pending=false,generation=0,player=null,home=null;
 function collapse(){
  if(!player)return;
  if(document.fullscreenElement===player)document.exitFullscreen().catch(()=>{});
  player.classList.remove('demo-video-expanded');
  if(home&&player.parentNode!==home)home.append(player);
 }
 function sync(){
  const page=detail.hidden?null:detail.querySelector('.demo-video-page.current');
  if(page===active)return;
  generation++;
  if(active){const video=player.querySelector('video');video.pause();video.currentTime=0;video.controls=false;player.querySelector('.demo-video-cue').hidden=false;collapse();}
  active=page;started=false;pending=false;
  player=page?.querySelector('.demo-video-player')??null;home=player?.parentNode??null;
 }
 window.sonaDemoVideoKey=event=>{
  sync();
  if(!active||event.key!=='ArrowRight'||event.altKey||event.ctrlKey||event.metaKey||event.target?.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(event.target?.tagName))return false;
  if(started&&!pending)return false;
  event.preventDefault();event.stopImmediatePropagation();
  if(event.repeat||pending)return true;
  const currentPlayer=player,video=player.querySelector('video'),run=generation;
  pending=true;video.muted=false;
  document.body.append(player);
  player.classList.add('demo-video-expanded');
  if(player.requestFullscreen)player.requestFullscreen().catch(()=>{});
  video.play().then(()=>{
   if(run!==generation){video.pause();return;}
   started=true;pending=false;video.controls=true;currentPlayer.querySelector('.demo-video-cue').hidden=true;
  }).catch(()=>{
   if(run!==generation)return;
   pending=false;collapse();
  });
  return true;
 };
 new MutationObserver(sync).observe(detail,{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden']});
 document.addEventListener('fullscreenchange',()=>{if(player&&!document.fullscreenElement)collapse();});
 document.addEventListener('keydown',event=>{if(event.key==='Escape'&&player?.classList.contains('demo-video-expanded')){collapse();event.preventDefault();event.stopImmediatePropagation();}},true);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)player?.querySelector('video').pause();});
 sync();
})();
