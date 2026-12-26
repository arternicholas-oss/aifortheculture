// Capture only a student-selected instance of this exercise. No network transfer.
(()=>{
 const go=document.querySelector('#record'),info=document.querySelector('#captureNote');
 const token=crypto.randomUUID();let recorder,stream;
 if(!navigator.mediaDevices?.setCaptureHandleConfig||!navigator.mediaDevices.getDisplayMedia||!window.MediaRecorder){go.hidden=true;info.textContent='Recording requires desktop Chrome.';return}
 navigator.mediaDevices.setCaptureHandleConfig({handle:token,permittedOrigins:[location.origin]});
 go.onclick=async()=>{
 if(recorder?.state==='recording'){recorder.stop();return}
 try{
 stream=await navigator.mediaDevices.getDisplayMedia({audio:false,video:{displaySurface:'browser',frameRate:20},preferCurrentTab:true,selfBrowserSurface:'include',surfaceSwitching:'exclude',monitorTypeSurfaces:'exclude'});
 const track=stream.getVideoTracks()[0],valid=()=>track.getCaptureHandle?.()?.handle===token;
 if(!valid()){track.stop();info.textContent='Select only this tab to begin.';return}
 const parts=[];let canceled=false;recorder=new MediaRecorder(stream,{mimeType:'video/webm',videoBitsPerSecond:3000000});
 track.oncapturehandlechange=()=>{if(!valid()){canceled=true;track.stop();if(recorder.state==='recording')recorder.stop()}};
 recorder.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};
 track.onended=()=>{if(recorder.state==='recording')recorder.stop()};
 recorder.onstop=()=>{track.stop();go.textContent='Record this lab';if(canceled){info.textContent='Capture cancelled.';return}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(parts,{type:'video/webm'}));a.download='Creator-Lab.webm';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);info.textContent='Saved locally.'};
 recorder.start(1000);go.textContent='Stop and save';info.textContent='Recording this tab only';
 }catch(err){stream?.getTracks().forEach(t=>t.stop());info.textContent='Recording unavailable or cancelled.'}
 }
})();
