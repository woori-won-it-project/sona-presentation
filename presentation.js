document.querySelector('#result p').textContent = resultCopy.description;
document.querySelector('#accuracy').textContent = resultCopy.accuracy;
document.querySelector('#critical').textContent = resultCopy.critical;
document.querySelector('.lineup').innerHTML=[3,0,4,1,2,5].map(n=>'<span class="doll" style="--x:'+n%3*50+'%;--y:'+Math.floor(n/3)*100+'%"><i></i></span>').join('');
const rail=document.querySelector('.rail'),scene=document.querySelector('.scene'),marks=document.querySelector('.marks'),prev=document.querySelector('#prev'),next=document.querySelector('#next');let current=-1;
function render(n){if(n===current)return;current=n;scene.style.backgroundPosition=n%3*50+'% '+Math.floor(n/3)*100+'%';scene.setAttribute('aria-label',frames[n][3]);scene.classList.remove('changed');void scene.offsetWidth;scene.classList.add('changed');phase.textContent=frames[n][0];desc.textContent=frames[n][1];note.textContent=frames[n][2];marks.innerHTML=frames.map((_,i)=>'<i class="'+(i<=n?'on':'')+'"></i>').join('');prev.disabled=n===0;next.textContent=n===5?'실험 결과 ↓':'다음 장면 →'}
function position(){let progress=-rail.getBoundingClientRect().top/Math.max(1,rail.offsetHeight-innerHeight);render(Math.max(0,Math.min(5,Math.floor(progress*6))))}
function setFrame(n){if(n>=6){document.querySelector('#result').scrollIntoView();return}const top=scrollY+rail.getBoundingClientRect().top;scrollTo(0,top+(rail.offsetHeight-innerHeight)*(Math.max(0,n)+.24)/6);position()}
prev.onclick=()=>setFrame(current-1);next.onclick=()=>setFrame(current+1);addEventListener('scroll',position,{passive:true});addEventListener('resize',position);position();
