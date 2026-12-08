/* Baked wall lighting works with the existing unlit gallery materials. */
function buildGalleryWall(){
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=512;
 const ctx=canvas.getContext('2d');
 const ambient=ctx.createLinearGradient(0,0,0,512);
 ambient.addColorStop(0,'#bfb4a0');ambient.addColorStop(.4,'#cec3af');ambient.addColorStop(1,'#b9ac96');
 ctx.fillStyle=ambient;ctx.fillRect(0,0,512,512);
 // A tall, soft pool of light above each artwork, without a hard beam edge.
 ctx.save();ctx.translate(256,128);ctx.scale(1.08,1.55);
 const spot=ctx.createRadialGradient(0,-28,8,0,22,220);
 spot.addColorStop(0,'#fffffa');spot.addColorStop(.2,'#fffef7');
 spot.addColorStop(.5,'#fff9e7ce');spot.addColorStop(.78,'#fff7e34d');spot.addColorStop(1,'#fff7e300');
 ctx.fillStyle=spot;ctx.fillRect(-360,-300,720,650);ctx.restore();
 // Fine, deterministic plaster grain; no image download or moving noise.
 let seed=1847;
 for(let i=0;i<16000;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;const x=(seed>>>16)&511;
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;const y=(seed>>>16)&511;
  ctx.fillStyle=i%2?'#ffffff0a':'#685b4807';ctx.fillRect(x,y,1,1);
 }
 // The lower edge reads as a recessed warm strip, with a gradual upward spill.
 const cove=ctx.createLinearGradient(0,474,0,512);
 cove.addColorStop(0,'#ffe6b000');cove.addColorStop(.55,'#ffe6b05c');
 cove.addColorStop(.85,'#ffe5aadb');cove.addColorStop(1,'#fff9e8');
 ctx.fillStyle=cove;ctx.fillRect(0,474,512,38);
 ctx.fillStyle='#fff6df';ctx.fillRect(0,509,512,2);
 ctx.fillStyle='#b2a58b';ctx.fillRect(0,511,512,1);
 return canvas;
}

/* The mirrored artwork fades and blurs into the polished floor. */
function buildGalleryReflection(artwork){
 const canvas=document.createElement('canvas');canvas.width=384;canvas.height=432;
 const ctx=canvas.getContext('2d');
 ctx.filter='blur(5px)';ctx.drawImage(artwork,0,0,384,432);ctx.filter='none';
 const fade=ctx.createLinearGradient(0,0,0,432);
 fade.addColorStop(0,'#ffffff00');fade.addColorStop(.35,'#ffffff26');
 fade.addColorStop(.7,'#ffffff9c');fade.addColorStop(1,'#ffffffd9');
 ctx.globalCompositeOperation='destination-in';ctx.fillStyle=fade;ctx.fillRect(0,0,384,432);
 return canvas;
}

/* A recessed ceiling light: luminous glazing, fine mullions and a rounded rim. */
function buildGallerySkylight(){
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=1024;
 const ctx=canvas.getContext('2d');
 const halo=ctx.createRadialGradient(512,512,412,512,512,508);
 halo.addColorStop(0,'#fff8eabc');halo.addColorStop(.55,'#fff8ea52');halo.addColorStop(1,'#fff8ea00');
 ctx.fillStyle=halo;ctx.fillRect(0,0,1024,1024);
 const rim=ctx.createRadialGradient(500,500,364,512,512,458);
 rim.addColorStop(0,'#ffffff');rim.addColorStop(.27,'#f8f7f1');rim.addColorStop(.65,'#dddcd5');rim.addColorStop(1,'#efeee7');
 ctx.fillStyle=rim;ctx.beginPath();ctx.arc(512,512,458,0,Math.PI*2);ctx.fill();
 ctx.strokeStyle='#ffffffb0';ctx.lineWidth=3;ctx.beginPath();ctx.arc(512,512,453,0,Math.PI*2);ctx.stroke();
 ctx.save();ctx.beginPath();ctx.arc(512,512,370,0,Math.PI*2);ctx.clip();
 const glass=ctx.createRadialGradient(470,460,24,512,512,400);
 glass.addColorStop(0,'#ffffff');glass.addColorStop(.7,'#f2f7fa');glass.addColorStop(1,'#d9e3e9');
 ctx.fillStyle=glass;ctx.fillRect(130,130,764,764);
 ctx.strokeStyle='#8b99a24d';ctx.lineWidth=2;
 for(let p=152;p<900;p+=72){ctx.beginPath();ctx.moveTo(p,130);ctx.lineTo(p,894);ctx.stroke();ctx.beginPath();ctx.moveTo(130,p);ctx.lineTo(894,p);ctx.stroke()}
 ctx.restore();
 ctx.strokeStyle='#8b98a559';ctx.lineWidth=3;ctx.beginPath();ctx.arc(512,512,370,0,Math.PI*2);ctx.stroke();
 ctx.strokeStyle='#ffffffa0';ctx.lineWidth=10;ctx.beginPath();ctx.arc(512,512,382,0,Math.PI*2);ctx.stroke();
 return canvas;
}
