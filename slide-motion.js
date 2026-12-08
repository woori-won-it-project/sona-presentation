const stage=document.querySelector('#stage'),layers=document.querySelector('#layers');
let animationEnd;
function animateContents(){
 clearTimeout(animationEnd);stage.classList.remove('animating');layers.replaceChildren();
 const page=slides[current];
 if(!image.complete||!image.naturalWidth||!image.src.endsWith(page.image))return;
 stage.style.background=page.background;
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const fragment=document.createDocumentFragment();
 page.regions.forEach((r,i)=>{
  const piece=document.createElement('div');piece.className='slide-piece';piece.style.cssText=`left:${r.x}%;top:${r.y}%;width:${r.w}%;height:${r.h}%;--delay:${Math.min(i*65,650)}ms`;
  const picture=document.createElement('img');picture.src=page.image;picture.alt='';picture.style.cssText=`width:${10000/r.w}%;height:${10000/r.h}%;left:${-r.x/r.w*100}%;top:${-r.y/r.h*100}%`;
  piece.append(picture);fragment.append(piece);
 });
 layers.append(fragment);stage.classList.add('animating');
 animationEnd=setTimeout(()=>{stage.classList.remove('animating');layers.replaceChildren()},1250);
}
image.addEventListener('load',animateContents);
document.querySelector('#replay').onclick=animateContents;
const originalShow=show;
show=function(n){clearTimeout(animationEnd);stage.classList.remove('animating');layers.replaceChildren();originalShow(n);if(image.complete&&image.naturalWidth)animateContents()};
if(image.complete&&image.naturalWidth)animateContents();
