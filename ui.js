const menu=document.querySelector('.menu'),links=document.querySelector('.links');
function toggle(open){links.classList.toggle('open',open);menu.textContent=open?'Close':'Menu';menu.setAttribute('aria-expanded',String(open))}
menu.onclick=()=>toggle(!links.classList.contains('open'));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&links.classList.contains('open')){toggle(false);menu.focus()}});
links.onclick=()=>toggle(false);
const tracks=[...document.querySelectorAll('.track')];
tracks.forEach((track,i)=>{
 const audio=track.querySelector('audio'),btn=track.querySelector('button'),time=track.querySelector('.time'),slider=track.querySelector('input'),bars=track.querySelectorAll('i'),name=i?'B':'A';
 function state(playing){track.classList.toggle('playing',playing);btn.setAttribute('aria-label',(playing?'Pause':'Play')+' take '+name);btn.innerHTML=playing?'<svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor"><path d="M3 2h4v14H3zm8 0h4v14h-4z"/></svg>':'<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path d="M5 2L18 10L5 18Z"/></svg>'}
 state(false);
 btn.onclick=async()=>{if(!audio.paused){audio.pause();return}
 tracks.forEach(other=>{if(track!==other)other.querySelector('audio').pause()});
 try{await audio.play()}catch(e){if(e.name!=='AbortError'){document.querySelector('#audioerror').hidden=false;audio.controls=true}}}
 audio.onplay=()=>state(true);audio.onpause=()=>state(false);
 audio.ontimeupdate=()=>{let pos=Math.min(20,audio.currentTime);time.textContent='0:'+String(Math.floor(pos)).padStart(2,'0')+' / 0:20';slider.value=pos;bars.forEach((bar,j)=>bar.classList.toggle('on',j<bars.length*pos/20))};
 slider.oninput=()=>{audio.currentTime=Number(slider.value)};
});
const choices=document.querySelectorAll('.vote button');
choices.forEach(b=>b.onclick=()=>{choices.forEach(a=>a.setAttribute('aria-pressed',String(a===b)));let box=document.querySelector('.result');box.hidden=false;box.querySelector('h3').textContent=b.dataset.take==='A'?'A keeps it personal.':b.dataset.take==='B'?'B makes the hook bigger.':'Listen once more at 0:03.';box.focus({preventScroll:true});box.scrollIntoView({block:'nearest'})});
document.querySelectorAll('form').forEach(f=>{f.addEventListener('submit',e=>{if(!f.email.value.trim()){e.preventDefault();return}f.querySelector('button').textContent='Joining…'});window.addEventListener('pageshow',()=>f.querySelector('button').textContent='Join free')});

if(location.hash==='#film'&&!document.querySelector('#film'))location.replace('/start#film');