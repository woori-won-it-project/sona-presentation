/* Animate metrics on the active PDF detail. */
(()=>{
 const config=JSON.parse(document.querySelector('#pdf-motion-data').textContent);
 const detail=document.querySelector('#detail'),reduced=(window.sonaMotionPreference ?? matchMedia('(prefers-reduced-motion:reduce)'));
 let active=null,raf=0,generation=0,lastScroll=performance.now();
 const preparesCounters=page=>['54','66','69'].includes(page.dataset.pdfPage);
 const waitsForArrival=page=>page.dataset.pdfPage==='54';
 const waitsForMetricsStep=page=>['61','63'].includes(page.dataset.pdfPage);
 detail.addEventListener('scroll',()=>{lastScroll=performance.now()},{passive:true});
 const svgNS='http://www.w3.org/2000/svg';
 const percent=(n,base)=>n/base*100+'%';
 function svgElement(tag,attrs){const node=document.createElementNS(svgNS,tag);for(const [key,value] of Object.entries(attrs))node.setAttribute(key,value);return node}
 function format(e,n){return (e.prefix||'')+(e.comma?n.toLocaleString('en-US',{maximumFractionDigits:0}):n.toFixed(e.decimals||0))+(e.suffix||'')}
 function mount(page){
  const effects=config[page.dataset.pdfPage];if(!effects)return null;
  const entranceDelay=['7','61','63','66','67','68','69'].includes(page.dataset.pdfPage)?0:1000;
  let layer=page.querySelector('.pdf-data-motion');if(layer)return layer;
  layer=document.createElement('div');layer.className='pdf-data-motion';layer.setAttribute('aria-hidden','true');
  const src=page.querySelector('.pdf-original').getAttribute('src');
  for(const e of effects){
   const [x,y,w,h]=e.box,node=document.createElement('div');node.className='pdf-data-item pdf-data-'+e.type;
   node.style.cssText=`left:${percent(x,1920)};top:${percent(y,1080)};width:${percent(w,1920)};height:${percent(h,1080)};--data-delay:${entranceDelay+(e.delay||0)}ms;--data-bg:${e.background}`;
   if(e.type==='count'){
    const svg=svgElement('svg',{viewBox:`0 0 ${w} ${h}`,preserveAspectRatio:'none'});
    svg.append(svgElement('rect',{width:e.backgroundWidth??w,height:h,rx:e.radius||0,fill:e.background}));
    const text=svgElement('text',{x:e.textX||0,y:e.textY??h*.81,fill:e.color,'font-size':e.size,'font-weight':e.weight||700,'font-family':'P, sans-serif'});
    const bar=waitsForMetricsStep(page)?effects.find(effect=>effect.type==='bar'&&effect.box[1]>=y&&effect.box[1]<y+h):null;
    if(bar){
     node.classList.add('pdf-data-bar-number');
     node.style.setProperty('--bar-label-shift',`${-bar.box[2]}px`);
     node.style.setProperty('--data-delay',`${entranceDelay+(bar.delay||0)}ms`);
    }
    // Keep the original font size as the counter gains digits.
    text.textContent=format(e,preparesCounters(page)||waitsForMetricsStep(page)?(e.from||0):e.value);svg.append(text);node.append(svg);node._counter={text,e,delay:bar?.delay??e.delay??0};
   }else if(e.type==='bar'){
    const crop=document.createElement('div');crop.className='pdf-data-bar-crop';const img=new Image();img.src=src;img.alt='';
    img.style.cssText=`width:${1920/w*100}%;height:${1080/h*100}%;left:${-x/w*100}%;top:${-y/h*100}%`;
    crop.append(img);node.append(crop);
   }else if(e.type==='donut'){
    const svg=svgElement('svg',{viewBox:'0 0 314 314'});
    svg.append(svgElement('rect',{width:314,height:314,fill:e.background}));
    svg.append(svgElement('circle',{cx:157,cy:157,r:110,fill:'none',stroke:'#bfc8cf','stroke-width':94}));
    svg.append(svgElement('circle',{class:'pdf-data-ring',cx:157,cy:157,r:110,fill:'none',stroke:'#2b68a8','stroke-width':94,pathLength:100,'stroke-dasharray':'49 100',transform:'translate(314 0) scale(-1 1) rotate(-90 157 157)'}));
    for(const [x,fill,label] of [[43,'white','49'],[273,'#263b4a','51']]){const text=svgElement('text',{x,y:164,fill,'text-anchor':'middle','font-size':26,'font-family':'P, sans-serif'});text.textContent=label;svg.append(text)}node.append(svg);
   }
   layer.append(node);
  }
  page.querySelector('.pdf-frame').append(layer);return layer;
 }
 function resetMetrics(layer){
  for(const node of layer.children){node.style.visibility='';if(node._counter)node._counter.text.textContent=format(node._counter.e,node._counter.e.from||0);}
 }
 function playMetrics(page,layer){
  const run=generation;
  resetMetrics(layer);
  page.classList.add('data-running');const start=performance.now(),entranceDelay=['7','61','63','66','67','68','69'].includes(page.dataset.pdfPage)?0:1000;
  const waitForArrival=waitsForArrival(page),counterDuration=1450+Math.max(0,...config[page.dataset.pdfPage].map(e=>e.delay||0));let counterStart=null;
  function tick(now){
   if(run!==generation||!page.isConnected)return;
   const elapsed=now-start;
   if(waitForArrival&&counterStart===null&&elapsed>=1250&&now-lastScroll>=150)counterStart=now;
   const counterElapsed=waitForArrival?(counterStart===null?0:now-counterStart):elapsed-entranceDelay;
   for(const node of layer.children){if(node.classList.contains('pdf-data-donut')&&counterElapsed>=1450)node.style.visibility='hidden';
    if(!node._counter)continue;const {text,e,delay}=node._counter,p=Math.max(0,Math.min(1,(counterElapsed-delay)/(e.duration||1450))),ease=1-Math.pow(1-p,3),from=e.from||0;
    if(e.scramble&&p>0&&p<1){
     if(!node._lastShuffle||now-node._lastShuffle>=60){const progress=Math.max(0,Math.min(1,ease+(Math.random()-.5)*.08*(1-p)));text.textContent=format(e,from+(e.value-from)*progress);node._lastShuffle=now}
    }else{text.textContent=format(e,p===1?e.value:from+(e.value-from)*ease);node._lastShuffle=0}
    if(p===1)node.style.visibility='hidden';
   }
   if(waitForArrival?(counterStart===null||now-counterStart<counterDuration):elapsed<5000)raf=requestAnimationFrame(tick);else raf=0;
  }
  raf=requestAnimationFrame(tick);
 }
 function sync(){
  if(!reduced.matches)for(const prepared of detail.querySelectorAll('.pdf-page:is([data-pdf-page="54"],[data-pdf-page="66"],[data-pdf-page="69"])'))mount(prepared);
  const page=detail.hidden?null:detail.querySelector('.pdf-page.current');
  if(page===active)return;
  generation++;cancelAnimationFrame(raf);
  if(active){
   active.classList.remove('data-running','metrics-revealed');
   const layer=active.querySelector('.pdf-data-motion');
   if(preparesCounters(active)&&layer)resetMetrics(layer);
  }
  active=page;
  if(!page||(reduced.matches&&!waitsForMetricsStep(page)))return;
  const layer=mount(page);if(!layer)return;
  if(waitsForMetricsStep(page)){
   if(!page.classList.contains('metrics-revealed'))resetMetrics(layer);
   return;
  }
  playMetrics(page,layer);
 }
 window.sonaMetricsStep=direction=>{
  if(direction!==1||detail.hidden)return false;
  const page=detail.querySelector('.pdf-page.current');
  if(!page||!waitsForMetricsStep(page)||page.classList.contains('metrics-revealed'))return false;
  sync();
  page.classList.add('metrics-revealed');
  if(!reduced.matches)playMetrics(page,mount(page));
  return true;
 };
 new MutationObserver(sync).observe(detail,{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden']});
 reduced.addEventListener('change',()=>{if(active)active.classList.remove('data-running');active=null;sync()});
 sync();
})();
