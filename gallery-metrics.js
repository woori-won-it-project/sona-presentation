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
 // Slide 05 uses one raster typeface from the first frame through the hold.
 // The sheet uses 96?118 tiles: digits 0?9, original glyphs from column 10,
 // the prefix in column 20, and the two original chart labels in the last row.
 const complaintTileWidth=96,complaintTileHeight=118;
 const complaintGlyphs=new Image(),complaintNeutral=new Image();
 complaintGlyphs.src='assets/slides/page-007-metric-glyphs.png';
 complaintNeutral.src='assets/slides/page-007-donut-neutral.png';
 const complaintArtworkReady=Promise.all([complaintGlyphs.decode(),complaintNeutral.decode()]).then(()=>true,()=>false);

 function mountComplaintCounter(node,e,row,ctx){
  const [pageX,pageY,w,h]=e.box;
  const digits=value=>format(e,value).slice(e.prefix?.length||0);
  const original=digits(e.value),bounds=[...e.digitSlots,w];
  const drawGlyph=(column,width,x)=>ctx.drawImage(complaintGlyphs,
   column*complaintTileWidth,row*complaintTileHeight,width,h,pageX+Math.round(x),pageY,width,h);
  let previous;
  node._counter={e,delay:e.delay??0,update(value){
   const number=digits(value);
   if(number===previous)return;
   const missing=original.length-number.length;
   const shift=bounds[missing]-bounds[0];
   ctx.save();
   if(e.visualScale){
    const {scale,cx,cy}=e.visualScale;
    ctx.translate(cx,cy);ctx.scale(scale,scale);ctx.translate(-cx,-cy);
   }
   ctx.beginPath();
   ctx.rect(pageX,pageY,w,h);
   ctx.clip();
   ctx.fillStyle=e.background;
   ctx.fillRect(pageX,pageY,w,h);
   if(e.prefix)drawGlyph(20,bounds[0],0);
   for(let i=0;i<number.length;i++){
    const slot=i+missing,glyph=number[i];
    const donor=original.indexOf(glyph);
    const width=donor>=0?bounds[donor+1]-bounds[donor]:complaintTileWidth;
    const center=(bounds[slot]+bounds[slot+1])/2-shift;
    drawGlyph(donor>=0?10+donor:Number(glyph),width,center-width/2);
   }
   ctx.restore();
   node.dataset.counterValue=format(e,value);
   previous=number;
  }};
 }

 function mountComplaintDonut(node,ctx,pageX,pageY){
  const svg=svgElement('svg',{viewBox:'0 0 314 314'});
  const maskId='complaints-donut-reveal';
  const mask=svgElement('mask',{id:maskId,maskUnits:'userSpaceOnUse',x:0,y:0,width:314,height:314});
  mask.append(svgElement('rect',{width:157,height:314,fill:'white'}));
  mask.append(svgElement('circle',{class:'pdf-data-ring',cx:157,cy:157,r:115,fill:'none',
   stroke:'black','stroke-width':112,pathLength:100,'stroke-dasharray':'49 100',
   transform:'translate(314 0) scale(-1 1) rotate(-90 157 157)'}));
  // The original numbers underneath this layer are covered throughout the run.
  const leftLabel={x:14,y:127,width:62,height:54};
  const rightLabel={x:226,y:126,width:74,height:58};
  svg.append(mask,svgElement('rect',{...leftLabel,fill:'#2866a3'}));
  const sweep=svgElement('g',{mask:`url(#${maskId})`});
  sweep.append(svgElement('image',{href:complaintNeutral.src,width:314,height:314}),
   svgElement('rect',{...leftLabel,fill:'#bfc7cf'}));
  svg.append(sweep);
  for(const [i,{x,y,width,height}] of [leftLabel,rightLabel].entries()){
   ctx.drawImage(complaintGlyphs,i*complaintTileWidth,4*complaintTileHeight,width,height,
    pageX+x,pageY+y,width,height);
  }
  node.append(svg);
  node._sweep=sweep;
 }
 function mount(page){
  const effects=config[page.dataset.pdfPage];if(!effects)return null;
  const entranceDelay=['7','61','63','66','67','68','69'].includes(page.dataset.pdfPage)?0:1000;
  let layer=page.querySelector('.pdf-data-motion');if(layer)return layer;
  layer=document.createElement('div');layer.className='pdf-data-motion';layer.setAttribute('aria-hidden','true');
  const src=page.querySelector('.pdf-original').getAttribute('src');
  let complaintCanvas,complaintContext;
  if(page.dataset.pdfPage==='7'){
   // Match the slide's pixel grid so a fixed glyph samples at the same position.
   complaintCanvas=document.createElement('canvas');
   complaintCanvas.width=1920;complaintCanvas.height=1080;
   complaintCanvas.className='pdf-complaint-glyphs';
   complaintCanvas.style.cssText='position:absolute;inset:0;display:block;width:100%;height:100%';
   complaintContext=complaintCanvas.getContext('2d');
  }
  for(const [row,e] of effects.entries()){
   const [x,y,w,h]=e.box,node=document.createElement('div');node.className='pdf-data-item pdf-data-'+e.type;
   node.style.cssText=`left:${percent(x,1920)};top:${percent(y,1080)};width:${percent(w,1920)};height:${percent(h,1080)};--data-delay:${entranceDelay+(e.delay||0)}ms;--data-bg:${e.background}`;
   if(e.digitSlots){
    mountComplaintCounter(node,e,row,complaintContext);
   }else if(e.type==='count'){
    const svg=svgElement('svg',{viewBox:`0 0 ${w} ${h}`,preserveAspectRatio:'none'});
    const [bgX,bgY,bgW,bgH]=e.backgroundBox??[0,0,e.backgroundWidth??w,h];
    svg.append(svgElement('rect',{x:bgX,y:bgY,width:bgW,height:bgH,rx:e.radius||0,fill:e.background}));
    const textX=e.textX??0,textY=e.textY??h*.81;
    const text=svgElement('text',{x:e.textScale?0:textX,y:e.textScale?0:textY,fill:e.color,'font-size':e.size,'font-weight':e.weight||700,'font-family':'P, sans-serif'});
    const keepText=page.dataset.pdfPage==='54';
    if(keepText){
     text.setAttribute('x',w/2);
     text.setAttribute('text-anchor','middle');
     // Let wide values fit without moving the original background patch.
     svg.style.overflow=node.style.overflow='visible';
    }
    if(e.textScale)text.setAttribute('transform',`translate(${textX} ${textY}) scale(${e.textScale.join(' ')})`);
    const bar=waitsForMetricsStep(page)?effects.find(effect=>effect.type==='bar'&&effect.box[1]>=y&&effect.box[1]<y+h):null;
    if(bar){
     if(!e.textScale){
      node.classList.add('pdf-data-bar-number');
      node.style.setProperty('--bar-label-shift',`${-bar.box[2]}px`);
     }
     node.style.setProperty('--data-delay',`${entranceDelay+(bar.delay||0)}ms`);
    }
    svg.append(text);node.append(svg);
    node._counter={text,e,delay:bar?.delay??e.delay??0,originalValue:format(e,e.value),keepText};
    setCounterValue(node,preparesCounters(page)||waitsForMetricsStep(page)?(e.from||0):e.value);
   }else if(e.type==='bar'){
    const crop=document.createElement('div');crop.className='pdf-data-bar-crop';const img=new Image();img.src=src;img.alt='';
    img.style.cssText=`width:${1920/w*100}%;height:${1080/h*100}%;left:${-x/w*100}%;top:${-y/h*100}%`;
    crop.append(img);node.append(crop);
   }else if(e.type==='donut'){
    mountComplaintDonut(node,complaintContext,x,y);
   }
   layer.append(node);
  }
  if(complaintCanvas)layer.append(complaintCanvas);
  page.querySelector('.pdf-frame').append(layer);return layer;
 }
 function setCounterValue(node,value){
  const {text,e,originalValue,update}=node._counter;
  if(update){update(value);return}
  const label=format(e,value);
  if(text.textContent!==label)text.textContent=label;
  // Use the original pixels as soon as the displayed value matches the slide.
  // This keeps the settled frame exact without a second change after rounding.
  if(e.textScale)node.style.visibility=label===originalValue?'hidden':'';
 }
 function resetMetrics(layer){
  for(const node of layer.children){
   node.style.visibility='';
   if(node._sweep)node._sweep.style.visibility='';
   if(node._counter)setCounterValue(node,node._counter.e.from||0);
  }
 }
 function playMetrics(page,layer){
  const run=generation;
  resetMetrics(layer);
  page.classList.add('data-running');const start=performance.now(),entranceDelay=['7','61','63','66','67','68','69'].includes(page.dataset.pdfPage)?0:1000;
  const waitForArrival=waitsForArrival(page),counterDuration=1450+Math.max(0,...config[page.dataset.pdfPage].map(e=>e.delay||0));let counterStart=null;
  const endsAt=page.dataset.pdfPage==='7'?counterDuration:5000;
  function tick(now){
   if(run!==generation||!page.isConnected)return;
   const elapsed=now-start;
   if(waitForArrival&&counterStart===null&&elapsed>=1250&&now-lastScroll>=150)counterStart=now;
   const counterElapsed=waitForArrival?(counterStart===null?0:now-counterStart):elapsed-entranceDelay;
   for(const node of layer.children){if(node._sweep&&counterElapsed>=1450)node._sweep.style.visibility='hidden';
    if(!node._counter)continue;const {e,delay}=node._counter,p=Math.max(0,Math.min(1,(counterElapsed-delay)/(e.duration||1450))),ease=1-Math.pow(1-p,3),from=e.from||0;
    if(e.scramble&&p>0&&p<1){
     if(!node._lastShuffle||now-node._lastShuffle>=60){
      const progress=Math.max(0,Math.min(1,ease+(Math.random()-.5)*.08*(1-p)));
      const value=from+(e.value-from)*progress;
      // A scrambled frame must not reveal the original before the run is complete.
      const reachesOriginal=e.textScale&&format(e,value)===node._counter.originalValue;
      setCounterValue(node,reachesOriginal?e.value-Math.sign(e.value-from)*10**-(e.decimals||0):value);
      node._lastShuffle=now;
     }
    }else{setCounterValue(node,p===1?e.value:from+(e.value-from)*ease);node._lastShuffle=0}
    if(p===1&&!e.textScale&&!node._counter.keepText)node.style.visibility='hidden';
   }
   if(waitForArrival?(counterStart===null||now-counterStart<counterDuration):elapsed<endsAt)raf=requestAnimationFrame(tick);else raf=0;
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
  if(page.dataset.pdfPage==='7'){
   const run=generation;
   complaintArtworkReady.then(ready=>{
    if(ready&&run===generation&&page.isConnected)playMetrics(page,mount(page));
   });
   return;
  }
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
