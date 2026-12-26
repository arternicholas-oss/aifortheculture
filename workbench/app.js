const $=id=>document.getElementById(id),safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'), asset='../assets/';
let n,lab,historyLab=[],v,raw,auditText,video,playing=false,rec=null,timer,liveData={},answer='',frame=0;
const val=()=>lab.slice(3).map((_,i)=>$('f'+i).value.trim());
const row=(k,s)=>'<div class="line"><strong>'+safe(k)+'</strong>'+safe(s)+'</div>',bar=p=>'<div class="meter"><i style="width:'+Math.max(0,Math.min(100,p))+'%"></i></div>',pct=(a,b)=>b>0?(100*a/b).toFixed(1)+'%':'—',photo=(src,cl='')=>'<img class="'+cl+'" src="'+asset+src+'.jpg" alt="'+src+'">';
labs.forEach((l,i)=>$('choose').add(new Option(String(i+1).padStart(2,'0')+'   '+l[0],i+1)));
function init(){
 stop();n=Number(location.hash.slice(1));if(!labs[n-1])n=1;lab=labs[n-1];$('choose').value=n;
 $('over').textContent='LESSON '+String(n).padStart(2,'0')+'    /    '+lab[0].toUpperCase();$('title').textContent=lab[1];$('goal').textContent=lab[2];
 $('fields').innerHTML=lab.slice(3).map((s,i)=>{let [k,t]=s.split('|');return '<label>'+safe(k)+'<input id="f'+i+'" value="'+safe(liveData[n]?.[i]??t)+'" maxlength="180"></label>'}).join('');
 $('fields').oninput=()=>{liveData[n]=val();$('check').textContent='';$('review').hidden=true;update()};
 $('check').textContent='';$('review').hidden=true;$('status').textContent='Export a copy before leaving. Edits stay in this tab.';answer='';video=null;
 if(n==3||n==8){
 $('result').innerHTML='<div class="cut"><canvas id="vid" width="288" height="512"></canvas><div><div id="times"></div><div class="row"><button id="play">Play cut</button><button id="end">Last frame</button><button id="render">Export clip</button></div><p id="clock" class="small"></p></div></div>';
 video=document.createElement('video');video.muted=true;video.playsInline=true;video.src='dryer.mp4';video.onseeked=paint;video.onloadeddata=()=>{video.currentTime=range()[0];paint()};
 $('play').onclick=()=>play(false);$('render').onclick=()=>play(true);$('end').onclick=()=>{stop();video.currentTime=Math.max(range()[0],range()[1]-1/24)};
 }
 update()
}
function range(){let a=+v[0],b=+v[1]+(n==3?+v[2]/+v[3]:0);return [a,b]}
function paint(){
 if(!video||!$('vid')||video.readyState<2)return;
 let c=$('vid').getContext('2d');c.drawImage(video,0,0,288,512);
 if(n==8){c.font='bold '+Math.max(8,Math.min(48,+v[4]||16))+'px Arial';c.textAlign='center';c.fillStyle='#100b1ad9';let y=5.12*Number(v[3]);c.fillRect(0,y-Number(v[4]),288,Number(v[4])+10);c.fillStyle='white';c.fillText(v[2],144,y,265)}
 $('clock').textContent=video.currentTime.toFixed(2)+' s   /   '+range()[1].toFixed(2)+' s';
 if(playing){if(video.currentTime>=range()[1]-.02||video.ended)stop();else frame=requestAnimationFrame(paint)}
}
function stop(){playing=false;cancelAnimationFrame(frame);if(video)video.pause();if(rec?.state==='recording')rec.stop()}
function download(blob,name){let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
async function play(record){
 stop();let [a,b]=range();if(!(a>=0&&b>a&&b<=8)){check();return}
 video.currentTime=a;await new Promise(resolve=>video.addEventListener('seeked',resolve,{once:true}));if(record){let chunks=[],stream=$('vid').captureStream(24);rec=new MediaRecorder(stream,{mimeType:'video/webm'});rec.ondataavailable=e=>chunks.push(e.data);rec.onstop=()=>{download(new Blob(chunks,{type:'video/webm'}),'Review-'+n+'.webm');stream.getTracks().forEach(t=>t.stop());$('status').textContent='Silent WebM exported. Watch the downloaded copy.'};rec.start()}
 playing=true;await video.play();paint()
}
function update(){
 v=val();let [a,b,c,d,e]=v,r='',q='';let words=s=>s.split(/\s+/).filter(Boolean).length;
 switch(n){
 case 1:r=photo('director')+row('Premise',a+' wants to '+b.toLowerCase()+'.')+row('The rule',c+'  /  '+d)+row('Reversal',e);q='Can viewers see the change? Replace an explanation with a physical action.';break;
 case 2:{let s=60*words(b)/+d;r=row('Frame one',a)+row('Dialogue',b)+row('Estimated delivery',s.toFixed(2)+' s   /   '+c+' s')+bar(s/+c*100)+row('Audience question',e);q=s>+c?'Over by '+(s-c).toFixed(2)+' seconds. Shorten the line.':'Fits the estimate. Time an actual read with the pause.';break}
 case 3:case 8:{let [i,o]=range();$('times').innerHTML=row('In → out',i.toFixed(2)+' → '+o.toFixed(2)+' s')+row('Cut length',(o-i).toFixed(2)+' s')+bar(o/8*100)+row(n==3?'Version':'Caption',n==3?e:c);q=!(i>=0&&o>i&&o<=8)?'Keep both points within the eight-second clip.':n==8&&(+d>80||+d<15||c.length>26)?'Review caption length and placement. Try a short line between 15% and 80%.':'Range fits. Play the cut to judge the timing.';if(video.readyState>=2){stop();video.currentTime=i;paint()}break}
 case 4:{let t=0;r=v.slice(0,4).map(z=>{let p=t;t+=parseFloat(z)||0;return row(p+'–'+t+' s',z.replace(/^\d+\.?\d*\s*/,''))+bar(100*(t-p)/+e)}).join('')+row('Runtime',t+' of '+e+' seconds');q=t==+e?'On time. Is the last beat a decision?':Math.abs(t-e)+' seconds '+(t>+e?'over. Cut a repeated beat.':'available.');break}
 case 5:r=photo('door')+row(a,b+'   →   '+c)+row(d,e);q=b.toLowerCase()==c.toLowerCase()?'Custody matches. Check that the opening answers the question.':'Missing handoff. Show the transfer or restore the prior holder.';break;
 case 6:{let split=x=>x.toLowerCase().split(',').map(z=>z.trim()).filter(Boolean),m=split(a).filter(z=>!split(b).includes(z));r=photo('continuity','compare')+row('Unmatched details',m.join(', ')||'None')+row(c,d+'   /   '+e);q=m.length?'Check the marked change against the action. This compares text, not pixels.':'Labels match. Compare the actual stills before approval.';break}
 case 7:r=photo('director')+row('Still prompt',a+'. '+b+'.')+row('Motion prompt',c)+row('Voice direction','“'+d+'”   /   '+e);q=words(a)<3?'Name a framing and lens feel.':'Read the line two ways. Check the last syllable against the mouth.';break;
 case 9:r=photo('shoe')+row('Audience',a+'   /   '+b)+row('Promise → proof',c+'   →   '+d)+row('Action',e);q=/ and /i.test(e)?'Two requests compete. Keep a single next step.':'Check that the demonstration supports the exact claim.';break;
 case 10:{let metric=(name,x)=>{let [s,t,z]=x.split(',').map(Number);if(!(s>=0&&t>0&&z>=0&&z<=t)){q='Check the three numbers. Completions cannot exceed visits.';return row(name,'Check input')}return row(name,pct(z,t)+' complete    /    '+(z?'$'+(s/z).toFixed(2):'—')+' per completion')+bar(100*z/t)};r=row('00–03   A / B',a+'   /   '+b)+row('03–15   Same body',c)+metric('Variant A',d)+metric('Variant B',e);q=q||'Compare cost as well as rate. Repeat before increasing spend.';break}
 case 11:case 12:{
 let t=n==11?e:b,tag=n==11?a:a+' • Hook Lab',btn=n==11?c:d,l=n==11?b:'Story object';
 r='<div class="phone"><h2>'+safe(tag)+'</h2><label>'+safe(l)+'<input id="prop" maxlength="90" value="'+safe(n==11?'':c)+'"></label><button id="make">'+safe(btn)+'</button><button id="reset">Reset</button><div id="err"></div><p id="answer">'+safe(answer)+'</p></div>'+row('Template',t);q=t.includes('{object}')?'Marker found. Test two different nouns.':'Missing {object}. Restore the braces.';break}
 case 13:{let score=c.toLowerCase()=='yes'?0:+b,access=d.toLowerCase()=='paid',test=access===(e.toLowerCase()=='yes');r=row('Round 1 ends',b+' points')+row('Replay starts',a+' seconds   /   '+score+' points')+row('Score reset',score?'FAIL':'PASS')+row('Practice checkout',d+'   /   access '+e)+row('Access check',test?'PASS':'FAIL');q=score||!test?'A state check failed. Revisit the reset and access rules.':'Both model checks pass. Live purchase and device testing are separate.';break}
 case 14:{let w=v.map(Number);r=['Visits','First stories','Confirmed readers','Orders'].map((z,i)=>row(z,v[i]+(i?'    /    '+pct(w[i],w[i-1])+' from prior step':''))+bar(w[i]/w[0]*100)).join('')+row('Net before ads','$'+(d*e).toFixed(2)+'    /    '+pct(+d,+a)+' visit to order');q=w.slice(1,4).some((x,i)=>x>w[i])?'Check the cohort. Later steps exceed the previous group.':'Compare losses using both counts and rates.';break}
 }
 if(!video)$('result').innerHTML=r;
 if(n==11||n==12){
 $('make').onclick=()=>{let x=$('prop').value.trim();$('err').textContent=x?'':(n==11?d:e);if(x){answer=(n==11?e:b).replaceAll('{object}',()=>x);$('answer').textContent=answer}};
 $('prop').onkeydown=ev=>{if(ev.key=='Enter')$('make').click()};
 $('reset').onclick=()=>{answer='';$('prop').value=$('answer').textContent=$('err').textContent=''};
 }
 auditText=v.some(s=>!s)?'Fill in all five fields.':q;raw=(video?$('times'):$('result')).innerText;
}
function check(){$('check').textContent=auditText}
$('audit').onclick=check;
$('keep').onclick=()=>{let group=historyLab[n]??=[];group.push({values:[...v],result:(video?$('times'):$('result')).innerText,check:auditText});$('status').textContent='Version '+group.length+' saved in this tab. Export before closing.'};
$('compare').onclick=()=>{let old=historyLab[n]?.[0];$('review').hidden=false;$('review').textContent=old?v.map((s,i)=>old.values[i]==s?'':lab[i+3].split('|')[0]+'    '+old.values[i]+'  →  '+s).filter(Boolean).join('\n')||'No fields changed since version 1.':'Save a version first.'};
$('out').onclick=()=>{let rows=(historyLab[n]||[]).concat([{values:v,result:(video?$('times'):$('result')).innerText,check:auditText}]);download(new Blob([lab[1]+'\n\n'+rows.map((z,j)=>'VERSION '+(j+1)+'\n'+z.values.map((s,i)=>lab[3+i].split('|')[0]+'   '+s).join('\n')+'\n\n'+z.result+'\n'+z.check).join('\n\n')]),'Studio-'+n+'.txt');$('status').textContent='Exported your versions and current draft.'};
$('choose').onchange=()=>location.hash=$('choose').value;window.onhashchange=init;init()
