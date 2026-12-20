import {exportPlan,coverRect,exportFrame} from './export-plan.js';
import {PALETTES,sampleMotion} from './motion.js';
import {artSettings} from './art.js';
import {readImage} from './assets.js';
import {defaultAudio,musicGain} from './audio.js';
const abortError=()=>new DOMException('Exportación cancelada.','AbortError');
function check(signal){if(signal?.aborted)throw abortError();}
function mediaReady(element,signal){
 return new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>finish(new Error('No se pudo cargar un recurso para exportar.')),20000);
  function finish(error){clearTimeout(timer);element.removeEventListener('loadeddata',loaded);element.removeEventListener('error',failed);signal?.removeEventListener('abort',cancel);error?reject(error):resolve();}
  const loaded=()=>finish(),failed=()=>finish(new Error('No se pudo cargar un recurso para exportar.')),cancel=()=>finish(abortError());
  element.addEventListener('loadeddata',loaded,{once:true});element.addEventListener('error',failed,{once:true});signal?.addEventListener('abort',cancel,{once:true});
  if(signal?.aborted)cancel();else if(element.readyState>=2)loaded();else element.load();
 });
}
function lines(ctx,text,maxWidth,maxLines=3){
 const result=[];let line='';
 for(const word of String(text).split(/\s+/)){const trial=line?`${line} ${word}`:word;if(ctx.measureText(trial).width>maxWidth && line){result.push(line);line=word;}else line=trial;}
 if(line)result.push(line);
 const visible=result.slice(0,maxLines);
 if(result.length>maxLines){let last=visible.at(-1);while(last && ctx.measureText(last+'…').width>maxWidth)last=last.slice(0,-1);visible[visible.length-1]=last+'…';}
 return visible;
}
function text(ctx,value,x,y,width,size,color,maxLines=3,align='left'){
 ctx.font=`500 ${size}px Arial, sans-serif`;ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='top';
 const wrapped=lines(ctx,value,width,maxLines);wrapped.forEach((line,i)=>ctx.fillText(line,x,y+i*size*1.25,width));return wrapped.length*size*1.25;
}
export function paintExportFrame(ctx,project,plan,resources,time){
 const state=exportFrame(project,time),{scene,visual}=plan.scenes[state.index],resource=resources[state.index],{width:w,height:h}=plan;
 const palette=PALETTES[visual.palette],m=sampleMotion(state.progress,scene.duration),vertical=h>w,pad=w*.065;
 ctx.globalAlpha=1;ctx.fillStyle=palette.bg;ctx.fillRect(0,0,w,h);
 if(resource){
  const art=artSettings(scene),zoom=resource.tagName==='VIDEO'?1:art.movement==='Sin movimiento'?1:art.movement==='Desplazamiento lateral'?1.1:1+state.progress*.08;
  const rect=coverRect(resource.videoWidth || resource.width,resource.videoHeight || resource.height,w,h,art.movement==='Desplazamiento lateral'?25+state.progress*50:art.positionX,art.positionY,zoom);
  ctx.drawImage(resource,rect.x,rect.y,rect.width,rect.height);
  const shade=ctx.createLinearGradient(0,0,0,h);shade.addColorStop(0,'#00000066');shade.addColorStop(.4,'#00000011');shade.addColorStop(1,'#000000cc');ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);
 }else{
  ctx.strokeStyle=palette.accent+'18';ctx.lineWidth=1;
  for(let x=0;x<w;x+=60){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();}
  for(let y=0;y<h;y+=60){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();}
  ctx.strokeStyle=palette.accent+'44';ctx.lineWidth=2;
  for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(w*.72+m.travel,h*.35,w*(.1+i*.06),h*(.18+i*.06),m.turn*Math.PI/180,0,Math.PI*2);ctx.stroke();}
 }
 text(ctx,project.name,pad,h*.055,w*.8,Math.max(15,w*.015),palette.ink,1);
 ctx.globalAlpha=m.exit;
 if(visual.template==='flow'){
  text(ctx,scene.title,pad,h*.22,w-pad*2,w*(vertical?.062:.047),palette.ink,3);
  visual.items.forEach((item,i)=>{const boxW=vertical?w-pad*2:(w-pad*2-40)/3,boxH=vertical?110:145,x=vertical?pad:pad+i*(boxW+20),y=vertical?h*.43+i*135:h*.49;
   ctx.globalAlpha=m.items[i]*m.exit;ctx.fillStyle=palette.accent+'16';ctx.fillRect(x,y,boxW,boxH);ctx.strokeStyle=palette.accent+'77';ctx.strokeRect(x,y,boxW,boxH);text(ctx,`0${i+1}`,x+20,y+18,boxW-40,15,palette.accent,1);text(ctx,item,x+20,y+55,boxW-40,vertical?28:25,palette.ink,2);
  });
 }else{
  const image=visual.template==='image',centered=visual.template==='signature' || visual.template==='reveal',x=centered?w/2:pad,y=image?h*.55:h*(vertical?.36:.35);
  ctx.globalAlpha=m.exit*m.entrance;
  if(!image)text(ctx,visual.template==='signature'?'tAI / STUDIO':'✦',centered?w/2:pad,y-70,w-pad*2,28,palette.accent,1,centered?'center':'left');
  text(ctx,scene.title,x,y+(1-m.entrance)*30,w-pad*2,w*(vertical?.075:.06),palette.ink,3,centered?'center':'left');
 }
 ctx.globalAlpha=1;
 text(ctx,scene.narration,pad,h*.83,w-pad*2,w*(vertical?.034:.024),palette.ink,3);
 text(ctx,`${String(state.index+1).padStart(2,'0')} / ${String(project.scenes.length).padStart(2,'0')}`,w-pad,h*.95,w*.2,14,palette.ink,1,'right');
 ctx.fillStyle=palette.accent;ctx.fillRect(0,h-4,w*state.progress,4);
}
export async function recordDraft(project,{canvas,tracks=[],signal,onProgress=()=>{}}){
 if(!globalThis.MediaRecorder || !canvas.captureStream)throw new Error('Este navegador no admite la exportación WebM. Prueba en Chrome.');
 const mime=['video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'].find(type=>MediaRecorder.isTypeSupported(type));
 if(!mime)throw new Error('Este navegador no admite la exportación WebM. Prueba en Chrome.');
 const plan=exportPlan(project),ctx=canvas.getContext('2d',{alpha:false}),resources=[],audio=[],settings=project.audio || defaultAudio();
 let stream,recorder,audioContext,destination;
 const hasAudio=tracks.some(track=>track && settings[track.kind==='voice'?'voiceVolume':'musicVolume']>0);
 try{
  if(hasAudio){audioContext=new AudioContext();await audioContext.resume();destination=audioContext.createMediaStreamDestination();}
  canvas.width=plan.width;canvas.height=plan.height;
  for(const entry of plan.scenes){
   check(signal);let resource=null;
   if(entry.videoId){resource=document.createElement('video');resource.muted=true;resource.playsInline=true;resource.preload='auto';resource.src=`/api/video/jobs/${entry.videoId}/file`;resources.push(resource);await mediaReady(resource,signal);continue;}
   if(entry.visual.template==='image'){
    let file=entry.scene.art?.assetId?await readImage(entry.scene.art.assetId):null;
    if(!file && entry.imageJob){const response=await fetch(`/api/image/jobs/${entry.imageJob}/file`,{signal});if(!response.ok)throw new Error('Falta una imagen del proyecto. Vuelve a cargarla antes de exportar.');file=await response.blob();}
    if(!file)throw new Error('Falta una imagen del proyecto. Vuelve a cargarla antes de exportar.');
    resource=await createImageBitmap(file);
   }
   resources.push(resource);
  }
  if(hasAudio){for(const track of tracks){
   if(!track)continue;const element=new Audio(track.url);element.preload='auto';audio.push({element,kind:track.kind});await mediaReady(element,signal);
   const source=audioContext.createMediaElementSource(element),gain=audioContext.createGain();source.connect(gain);gain.connect(destination);audio.at(-1).gain=gain;
   element.loop=track.kind==='music' && settings.loop;
  }}
  check(signal);if(document.hidden)throw new Error('Mantén esta pestaña visible durante la exportación.');
  paintExportFrame(ctx,project,plan,resources,0);stream=canvas.captureStream(plan.fps);if(destination)for(const track of destination.stream.getAudioTracks())stream.addTrack(track);
  recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:6000000,audioBitsPerSecond:128000});
  const chunks=[];
  const completed=new Promise((resolve,reject)=>{recorder.ondataavailable=event=>{if(event.data.size)chunks.push(event.data);};recorder.onstop=()=>resolve(new Blob(chunks,{type:mime}));recorder.onerror=()=>reject(new Error('No se pudo grabar el borrador.'));});
  // Attach a handler immediately; a recorder error can occur before the frame loop exits.
  completed.catch(()=>{});
  const voice=audio.find(track=>track.kind==='voice');
  function mix(time){for(const track of audio)track.gain.gain.value=track.kind==='voice'?settings.voiceVolume:musicGain(settings,time,plan.duration,Boolean(voice && time<voice.element.duration && settings.voiceVolume>0));}
  mix(0);recorder.start(500);
  const started=performance.now();
  await Promise.all(audio.map(track=>track.element.play()));
  await new Promise((resolve,reject)=>{
   let frame,active=-1,finished=false;
   const finish=error=>{if(finished)return;finished=true;cancelAnimationFrame(frame);document.removeEventListener('visibilitychange',hidden);signal?.removeEventListener('abort',cancel);error?reject(error):resolve();};
   const hidden=()=>{if(document.hidden)finish(new Error('La exportación se detuvo al ocultar la pestaña. Vuelve a iniciarla.'));},cancel=()=>finish(abortError());
   document.addEventListener('visibilitychange',hidden);signal?.addEventListener('abort',cancel,{once:true});
   const tick=()=>{try{
    check(signal);if(recorder.state!=='recording')throw new Error('No se pudo grabar el borrador.');
    const time=Math.min(plan.duration,(performance.now()-started)/1000),state=exportFrame(project,time),resource=resources[state.index];
    if(active!==state.index){if(active>=0 && resources[active]?.tagName==='VIDEO')resources[active].pause();active=state.index;
     if(resource?.tagName==='VIDEO'){resource.currentTime=0;resource.playbackRate=Math.max(.25,Math.min(4,resource.duration/plan.scenes[active].scene.duration));resource.play().catch(()=>finish(new Error('No se pudo reproducir un clip para exportar.')));}
    }
    paintExportFrame(ctx,project,plan,resources,time);mix(time);onProgress(time/plan.duration);
    if(time>=plan.duration)finish();else frame=requestAnimationFrame(tick);
   }catch(error){finish(error);}};
   tick();
  });
  for(const track of audio)track.element.pause();for(const resource of resources)if(resource?.tagName==='VIDEO')resource.pause();
  recorder.stop();const blob=await completed;if(!blob.size)throw new Error('No se pudo grabar el borrador.');return {blob,duration:plan.duration,width:plan.width,height:plan.height};
 }finally{
  if(recorder && recorder.state!=='inactive')recorder.stop();
  for(const track of stream?.getTracks() || [])track.stop();for(const track of destination?.stream.getTracks() || [])track.stop();
  for(const track of audio){track.element.pause();track.element.removeAttribute('src');track.element.load();}
  for(const resource of resources){if(resource?.tagName==='VIDEO'){resource.pause();resource.removeAttribute('src');resource.load();}else resource?.close?.();}
  if(audioContext)await audioContext.close();
 }
}
