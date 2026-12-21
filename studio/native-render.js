import {nativeRenderPlan} from './native-render-plan.js';
import {readImage} from './assets.js';
import {PALETTES} from './motion.js';
import {inspectExport,confirmExport} from './export-readiness.js';
export function supportsNativeRender(project){try{nativeRenderPlan(project);return true;}catch{return false;}}
function wrapped(ctx,text,width,max){const lines=[];let line='';for(const word of String(text).slice(0,6000).split(/\s+/)){const trial=line?line+' '+word:word;if(line && ctx.measureText(trial).width>width){lines.push(line);line=word;if(lines.length===max)break;}else line=trial;}if(lines.length<max && line)lines.push(line);return lines.slice(0,max);}
export async function nativeOverlay(project,entry,index,plan){
 const canvas=document.createElement('canvas');canvas.width=plan.width;canvas.height=plan.height;const ctx=canvas.getContext('2d'),w=plan.width,h=plan.height,pad=w*.065,vertical=h>w,palette=PALETTES[entry.visual.palette];
 const shade=ctx.createLinearGradient(0,0,0,h);shade.addColorStop(0,'#00000066');shade.addColorStop(.4,'#00000000');shade.addColorStop(1,'#000000bb');ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);ctx.fillStyle=palette.ink;ctx.textBaseline='top';ctx.font=`500 ${Math.round(w*.015+6)}px Manrope,Arial,sans-serif`;ctx.fillText(project.name.slice(0,150),pad,h*.055,w-pad*2);
 const size=Math.round(vertical?w*.075:h*.08);ctx.font=`500 ${size}px Manrope,Arial,sans-serif`;wrapped(ctx,entry.scene.title,w-pad*2,vertical?3:2).forEach((line,i)=>ctx.fillText(line,pad,h*.54+i*size*1.18,w-pad*2));
 const small=Math.round(vertical?w*.034:h*.028);ctx.font=`400 ${small}px Manrope,Arial,sans-serif`;wrapped(ctx,entry.scene.narration,w-pad*2,3).forEach((line,i)=>ctx.fillText(line,pad,h*.83+i*small*1.3,w-pad*2));ctx.font='400 18px Arial,sans-serif';ctx.textAlign='right';ctx.fillText(`${String(index+1).padStart(2,'0')} / ${String(plan.scenes.length).padStart(2,'0')}`,w-pad,h*.95);
 return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('No se pudieron preparar los títulos.')),'image/png'));
}
async function fingerprint(project){const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(project)));return [...new Uint8Array(bytes)].map(v=>v.toString(16).padStart(2,'0')).join('');}
async function prepareForm(project,showText,tracks,signal){
 const plan=nativeRenderPlan(project),form=new FormData();form.append('manifest',JSON.stringify({project,showText}));
 if(showText)await Promise.race([document.fonts.ready,new Promise(resolve=>setTimeout(resolve,3000))]);
 for(let i=0;i<plan.scenes.length;i++){signal.throwIfAborted();const entry=plan.scenes[i];if(!entry.videoId && entry.scene.art?.assetId){const file=await readImage(entry.scene.art.assetId);if(file)form.append(`scene-${i}`,file,'scene-image');}if(showText)form.append(`overlay-${i}`,await nativeOverlay(project,entry,i,plan),`overlay-${i}.png`);}
 for(const kind of ['voice','music'])if(tracks[kind]){const response=await fetch(tracks[kind].url,{signal});if(!response.ok)throw new Error('No se pudo recuperar una pista cargada.');form.append(kind,await response.blob(),kind+'-audio');}
 return form;
}
export async function openNativeRender({project,getTrack,translate=v=>v,onFallback,onFix}){
 const plan=nativeRenderPlan(project),snapshot=structuredClone(project),tracks={voice:getTrack('voice'),music:getTrack('music')},controller=new AbortController(),dialog=document.createElement('dialog');let closed=false,timer,job=null;
 dialog.className='export-dialog native-render-dialog';dialog.setAttribute('aria-labelledby','native-title');dialog.innerHTML='<div class="export-dialog-heading"><div><p class="eyebrow">RENDER LOCAL</p><h2 id="native-title">MP4 en alta definición</h2></div><button class="secondary" data-native-close>Cerrar</button></div><p class="field-note">1080p · 24 fps · Imágenes y clips aplicados. El render se procesa en el servidor local sin generar medios nuevos ni consumir APIs.</p><label class="paid-consent"><input type="checkbox" data-native-text checked> Mostrar títulos y texto de locución</label><canvas hidden></canvas><div class="export-progress" hidden><progress max="1" value="0"></progress><output>0 %</output></div><p data-native-status role="status">Comprobando recursos…</p><p class="field-note" data-native-background hidden>Puedes cerrar esta ventana y volver a Exportar vídeo para consultar el render. El servidor local debe seguir encendido.</p><div class="export-actions"><button class="secondary" data-native-cancel hidden>Cancelar render</button><a class="primary" data-native-download hidden>Descargar MP4 HD</a><button class="text-button" data-native-fallback>Usar borrador WebM</button></div><details data-native-previous hidden><summary>Renders anteriores de este proyecto</summary><div></div></details>';
 document.body.append(dialog);dialog.querySelectorAll('p,h2,button,a,summary,label').forEach(el=>{if(!el.children.length)el.textContent=translate(el.textContent);});const label=dialog.querySelector('[data-native-text]').parentElement;label.lastChild.textContent=' '+translate('Mostrar títulos y texto de locución');dialog.showModal();
 const status=dialog.querySelector('[data-native-status]'),cancel=dialog.querySelector('[data-native-cancel]'),download=dialog.querySelector('[data-native-download]'),fallback=dialog.querySelector('[data-native-fallback]');
 dialog.querySelector('[data-native-close]').onclick=()=>dialog.close();dialog.addEventListener('close',()=>{closed=true;controller.abort();clearTimeout(timer);dialog.remove();},{once:true});fallback.onclick=()=>{dialog.close();onFallback();};
 async function request(path,body){const response=await fetch('/api/native-render/'+path,{...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{}),signal:controller.signal});const data=await response.json();if(!response.ok)throw new Error(data.error || 'No se pudo consultar el render.');return data;}
 const version=await fingerprint(snapshot);
 function show(result){job=result;if(closed)return;status.textContent=translate(job.projectVersion!==version?'Este render corresponde a una versión anterior del proyecto.':job.message);const active=['queued','running'].includes(job.state);dialog.querySelector('[data-native-text]').checked=job.showText;dialog.querySelector('[data-native-text]').disabled=true;dialog.querySelector('.export-progress').hidden=false;dialog.querySelector('progress').value=job.progress;dialog.querySelector('output').textContent=Math.round(job.progress*100)+' %';dialog.querySelector('[data-native-background]').hidden=!active;cancel.hidden=!active;fallback.hidden=active;
  if(job.state==='completed'){download.href=`/api/native-render/jobs/${job.id}/file`;download.download='tailorstudio-hd.mp4';download.hidden=false;}if(active)timer=setTimeout(poll,1800);
 }
 async function poll(){if(closed)return;try{const data=await request('jobs/'+job.id);show(data.job);}catch(error){if(!closed)status.textContent=translate('No se pudo actualizar el render. Vuelve a abrir la exportación para consultar su estado.');}}
 cancel.onclick=async()=>{cancel.disabled=true;clearTimeout(timer);try{const data=await request(`jobs/${job.id}/cancel`,{});show(data.job);}catch{if(!closed)await poll();}finally{cancel.disabled=false;}};
 try{
  const previous=await request('jobs?projectId='+snapshot.id);if(closed)return;
  const active=previous.jobs.find(j=>['queued','running'].includes(j.state));if(active){show(active);return dialog;}
  const completed=previous.jobs.filter(j=>j.state==='completed');if(completed.length){const section=dialog.querySelector('[data-native-previous]');section.hidden=false;for(const old of completed){const link=document.createElement('a');link.className='text-link';link.href=`/api/native-render/jobs/${old.id}/file`;link.textContent=`${old.width} × ${old.height} · ${new Date(old.createdAt).toLocaleString(document.documentElement.lang)}`;section.querySelector('div').append(link);}}
  const report=await inspectExport(snapshot,{signal:controller.signal,getTrack:kind=>tracks[kind]});status.textContent=translate(report.blockers.length?'Revisa los recursos indicados antes de exportar.':'Revisa el resumen e inicia la exportación cuando quieras.');
  if(!await confirmExport(report,{dialog,signal:controller.signal,translate,onFix:issue=>{onFix(issue);}}))return dialog;
  const showText=dialog.querySelector('[data-native-text]').checked;dialog.querySelector('[data-native-text]').disabled=true;fallback.hidden=true;status.textContent=translate('Preparando los recursos para el render HD…');
  const form=await prepareForm(snapshot,showText,tracks,controller.signal);status.textContent=translate('Enviando recursos al servidor local…');
  const response=await fetch('/api/native-render/jobs',{method:'POST',body:form,signal:controller.signal}),data=await response.json();if(!response.ok)throw new Error(data.error || 'No se pudo iniciar el render.');show(data.job);
 }catch(error){if(!closed){status.textContent=translate(error.message);fallback.hidden=false;}}
 return dialog;
}
