/* A continuous, softly weighted mesh keeps the mascot's head and arms connected. */
(()=>{
 const detail=document.querySelector('#detail'),reduced=(window.sonaMotionPreference ?? matchMedia('(prefers-reduced-motion:reduce)'));
 let active=null,raf=0;
 const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
 const pulse=(t,a,b)=>t<=a||t>=b?0:Math.sin(Math.PI*(t-a)/(b-a))**2;
 function pose(x,y,t){
  const phase=(t%7.2)/7.2*9;
  const breath=Math.sin(t*Math.PI*2/3.6);
  let px=x,py=y;
  function joint(cx,cy,angle,weight){
   angle*=0.8;
   const dx=x-cx,dy=y-cy,c=Math.cos(angle),s=Math.sin(angle);
   px+=(dx*c-dy*s-dx)*weight;py+=(dx*s+dy*c-dy)*weight;
  }
  const head=(1-smooth(290,380,y))*smooth(130,240,x)*(1-smooth(540,680,x));
  const nod=pulse(phase,1.2,2.5)+.7*pulse(phase,2.65,3.65);
  joint(390,332,(nod*4.8+Math.sin(t*Math.PI*2/7.2)*1.1)*Math.PI/180,head);
  py+=head*nod*4;
  const right=smooth(410,560,x)*smooth(260,350,y);
  joint(450,396,(-12*pulse(phase,3.65,6.2)+4*pulse(phase,6,8.3)+Math.sin(t*Math.PI*2/3.6)*1.2)*Math.PI/180,right);
  const left=(1-smooth(200,340,x))*smooth(290,365,y);
  joint(286,380,(5.5*pulse(phase,.25,3.55)-3.5*pulse(phase,4.35,8.75))*Math.PI/180,left);
  const upper=1-smooth(440,500,y);
  const turn=Math.sin(t*Math.PI*2/7.2)*1.2*Math.PI/180,c=Math.cos(turn),s=Math.sin(turn),dx=px-380,dy=py-478;
  return [px+(dx*c-dy*s-dx)*upper+upper*Math.sin(t*Math.PI*2/7.2)*2.2,py+(dx*s+dy*c-dy)*upper-upper*breath*2.4];
 }
 function mount(page){
  if(page._mascotRig)return page._mascotRig;
  const host=page.querySelector('.sona-presenter');if(!host)return null;
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');if(!ctx)return null;
  canvas.className='mascot-rig';canvas.width=768;canvas.height=512;canvas.setAttribute('aria-hidden','true');
  const source=document.createElement('canvas');source.width=768;source.height=512;
  const sourceContext=source.getContext('2d');if(!sourceContext)return null;
  const image=new Image();let ready=false;
  const cols=24,rows=18,vertices=[],triangles=[];
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++)vertices.push([i*768/cols,j*512/rows]);
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const a=j*(cols+1)+i,b=a+1,c=a+cols+1,d=c+1;
   triangles.push([a,b,c],[b,d,c]);
  }
  function triangle(ids,points){
   const [a,b,c]=ids.map(i=>vertices[i]),[p,q,r]=ids.map(i=>points[i]);
   const ux=b[0]-a[0],uy=b[1]-a[1],vx=c[0]-a[0],vy=c[1]-a[1],det=ux*vy-vx*uy;
   const m0=((q[0]-p[0])*vy-(r[0]-p[0])*uy)/det;
   const m1=((q[1]-p[1])*vy-(r[1]-p[1])*uy)/det;
   const m2=((r[0]-p[0])*ux-(q[0]-p[0])*vx)/det;
   const m3=((r[1]-p[1])*ux-(q[1]-p[1])*vx)/det;
   ctx.save();ctx.beginPath();
   // Slightly overlap triangle edges to avoid antialiasing seams.
   const cx=(p[0]+q[0]+r[0])/3,cy=(p[1]+q[1]+r[1])/3;
   for(const [i,v] of [p,q,r].entries()){
    const dx=v[0]-cx,dy=v[1]-cy,len=Math.hypot(dx,dy),x=v[0]+dx/len*1.5,y=v[1]+dy/len*1.5;
    if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
   }
   ctx.closePath();ctx.clip();ctx.setTransform(m0,m1,m2,m3,p[0]-m0*a[0]-m2*a[1],p[1]-m1*a[0]-m3*a[1]);
   ctx.drawImage(source,0,0);ctx.restore();
  }
  function draw(t){
   if(!ready)return;
   ctx.clearRect(0,0,768,512);
   if(reduced.matches){ctx.drawImage(source,0,0);return}
   const points=vertices.map(([x,y])=>pose(x,y,t));
   for(const ids of triangles)triangle(ids,points);
  }
  const rig={draw,get ready(){return ready}};page._mascotRig=rig;host.append(canvas);
  image.onload=()=>{
   const w=image.naturalWidth/2,h=image.naturalHeight/2;
   sourceContext.drawImage(image,0,h,w,h,0,0,768,512);ready=true;
   draw(0);host.classList.add('mascot-rig-ready');
   if(active===page)restart();
  };
  image.src='assets/mascot/sona-teaching-sprites-v2.png';
  return rig;
 }
 function restart(){
  cancelAnimationFrame(raf);raf=0;
  if(!active||document.hidden)return;
  const rig=mount(active);if(!rig?.ready)return;
  rig.draw(0);if(reduced.matches)return;
  const start=performance.now();let last=-Infinity;
  function tick(now){
   if(!active||document.hidden)return;
   if(now-last>=1000/30){rig.draw((now-start)/1000);last=now}
   raf=requestAnimationFrame(tick);
  }
  raf=requestAnimationFrame(tick);
 }
 function sync(){
  const page=detail.hidden?null:detail.querySelector('.pdf-page[data-pdf-page="82"].current');
  if(page===active)return;active=page;restart();
 }
 new MutationObserver(sync).observe(detail,{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden']});
 reduced.addEventListener('change',restart);document.addEventListener('visibilitychange',restart);sync();
})();
