import {renderProductionCost} from './production-cost.js';
import {importProject} from './project-import.js';
const esc=v=>String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function mediaPanel(s,run){
 const ops=s.media || [];
 return `<section class="agentic-editor" data-agentic-media-root data-run-id="${run.id}"><h3>Producción supervisada</h3><p>Prepara una operación, revisa su contenido y autoriza el envío por separado. Los límites de .env también se aplican. Sin envío automático.</p><details class="media-new-operation" data-disclosure="media-new-operation" ${ops.length?'':'open'}><summary>Preparar un recurso</summary><div class="two-col"><label>Operación<select data-media-kind><option value="image">Imagen</option><option value="voice">Voz · Claudia</option><option value="music">Música instrumental · 15 s</option><option value="video">Comparación de vídeo · 2 clips de 5 s</option></select></label><label>Plano<select data-media-scene>${run.artifacts.script.value.scenes.map((v,i)=>`<option value="${i}">${i+1} · ${esc(v.title)}</option>`).join('')}</select></label><label>Proveedor de imagen<select data-media-provider><option value="api">OpenAI</option><option value="gemini">Gemini</option></select></label><label>Límite acumulado del recorrido · USD<input data-media-limit type="number" min="0.01" max="10" step="0.01" value="1"></label><label>Imagen aceptada para vídeo<select data-media-source><option value="">—</option>${ops.filter(o=>o.kind==='image' && o.status==='accepted').map(o=>`<option value="${o.id}">${o.scene+1} · ${esc(o.id)}</option>`).join('')}</select></label></div><button class="secondary" data-agentic-action="media-prepare">Preparar operación sin coste</button><button class="text-button" data-agentic-action="media-refresh">Actualizar resultados</button></details><div data-media-cost>${renderProductionCost(ops,run.id,{stale:s.syncError})}</div>${ops.map(mediaCard).join('')}${assemblyPanel(ops,run)}</section>`;
}
function mediaPreview(o){
 if(o.kind==='image')return `<img src="/api/image/jobs/${o.jobId}/file" alt="Resultado para revisión" style="max-width:100%;max-height:360px">`;
 if(o.kind==='video')return (o.job?.variants || []).filter(v=>v.state==='completed').map(v=>`<video controls preload="metadata" src="/api/video/jobs/${esc(v.id)}/file" style="max-width:100%;max-height:360px"></video>`).join('');
 return `<audio controls preload="metadata" src="/api/audio/jobs/${o.jobId}/file"></audio>`;
}
export async function mediaAction(ctx,action,s,run){
 const request=ctx.request.bind(ctx),parts=action.split(':'),op=s.media?.find(o=>o.id===parts[1]);
 if(action==='media-cost-report'){const report=await request(`runs/${run.id}/cost`);const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='tailorstudio-reservations.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);return;}
 if(action==='media-assemble'){
  if(!document.querySelector('[data-assembly-consent]')?.checked)throw new Error('Revisa la selección antes de crear el montaje.');
  const scenes=run.artifacts.script.value.scenes.map((_,scene)=>{const imageId=document.querySelector(`[data-assembly-image="${scene}"]`).value,video=document.querySelector(`[data-assembly-video="${scene}"]`).value;const [videoId,variantId]=video.split(':');return {scene,imageId,...(video?{videoId,variantId}:{})};});
  const data=await request(`runs/${run.id}/assembly`,{confirmAssembly:true,scenes,voiceId:document.querySelector('[data-assembly-voice]').value,musicId:document.querySelector('[data-assembly-music]').value});
  await ctx.h.add(importProject(JSON.stringify(data)),{preview:true});return;
 }

 if(action==='media-prepare')await request(`runs/${run.id}/media`,{kind:document.querySelector('[data-media-kind]').value,scene:Number(document.querySelector('[data-media-scene]').value),provider:document.querySelector('[data-media-provider]').value,sourceId:document.querySelector('[data-media-source]').value,limitCents:Math.round(Number(document.querySelector('[data-media-limit]').value)*100)});
 if(parts[0]==='media-submit'){
  if(!document.querySelector(`[data-media-consent="${op.id}"]`)?.checked)throw new Error('Revisa el contenido y autoriza esta operación.');
  await request(`media/${op.id}/submit`,{version:op.version,approvePaid:true,confirmFictional:true});
 }
 if(['media-accept','media-reject'].includes(parts[0]))await request(`media/${op.id}/review`,{version:op.version,decision:parts[0]==='media-accept'?'accept':'reject'});
 const data=await request(`runs/${run.id}/media`);s.media=await Promise.all(data.operations.map(async o=>(await request(`media/${o.id}`)).operation));
}
function assemblyPanel(ops,run){
 const accepted=ops.filter(o=>o.status==='accepted'),images=accepted.filter(o=>o.kind==='image');
 const ready=run.artifacts.script.value.scenes.every((_,i)=>images.some(o=>o.scene===i));
 if(!ready)return '<div class="assembly-waiting"><h3>Montar la pieza</h3><p>Primero acepta una imagen por plano. Después podrás elegir los clips y el audio para montar la pieza.</p></div>';
 return `<section class="agentic-editor"><h3>Montar la pieza</h3><p>Elige una imagen aceptada por plano. El vídeo debe proceder de esa misma imagen. La voz y la música son opcionales.</p>${run.artifacts.script.value.scenes.map((scene,i)=>`<fieldset><legend data-user-content>${i+1} · ${esc(scene.title)} · ${scene.duration} s</legend><label>Imagen aceptada<select data-assembly-image="${i}"><option value="">Selecciona una imagen</option>${images.filter(o=>o.scene===i).map(o=>`<option value="${o.id}">${esc(o.input.provider)} · ${esc(o.id)}</option>`).join('')}</select></label><label>Vídeo opcional<select data-assembly-video="${i}"><option value="">Usar imagen fija</option>${accepted.filter(o=>o.kind==='video' && o.scene===i).flatMap(o=>(o.job?.variants || []).filter(v=>v.state==='completed').map(v=>`<option value="${o.id}:${v.id}">${esc(v.model)} · ${esc(o.sourceId)}</option>`)).join('')}</select></label></fieldset>`).join('')}${['voice','music'].map(kind=>`<label>${kind==='voice'?'Locución aceptada':'Música aceptada'}<select data-assembly-${kind}><option value="">Sin pista</option>${accepted.filter(o=>o.kind===kind).map(o=>`<option value="${o.id}">${esc(o.id)}</option>`).join('')}</select></label>`).join('')}<p class="field-note">Se mantienen las duraciones del guion. Los clips se ajustan a cada escena; la voz puede necesitar ajuste temporal. Revisa la mezcla antes de exportar.</p>${!ready?'<p>Falta una imagen aceptada en algún plano para montar la pieza.</p>':''}<label class="paid-consent"><input type="checkbox" data-assembly-consent> He revisado la selección y quiero crear una copia para el montaje.</label><button class="primary" data-agentic-action="media-assemble" ${ready?'':'disabled'}>Crear montaje y abrir vista previa</button></section>`;
}

const kindLabels={image:'Imagen',voice:'Voz',music:'Música',video:'Vídeo'};
const operationLabels={planned:'Pendiente de autorización',submitting:'Enviando',submitted:'Generación enviada',awaiting_review:'Resultado para revisar',accepted:'Aceptado',rejected:'Rechazado',uncertain:'Envío sin confirmar',failed:'Error de generación',interrupted:'Interrumpido'};
function mediaCard(o){return `<article class="agentic-stage" data-media-operation="${o.id}"><b><span>${esc(kindLabels[o.kind] || o.kind)}</span> · ${o.scene+1} · <span>${esc(operationLabels[o.status] || o.status)}</span></b><p><span>Reserva preventiva:</span> ${(o.reservedCents/100).toFixed(2)} USD · <span>Límite autorizado del recorrido:</span> ${(o.limitCents/100).toFixed(2)} USD</p><p class="media-content" data-user-content>${esc(o.input.prompt || o.input.text || '')}</p>${o.input.avoid?`<p><span>Evitar:</span> <span data-user-content>${esc(o.input.avoid)}</span></p>`:''}<details><summary>Detalles técnicos de la operación</summary><pre data-user-content>${esc(JSON.stringify(o.input,null,2))}</pre></details>${o.status==='planned'?`<label class="paid-consent"><input type="checkbox" data-media-consent="${o.id}"> He revisado el contenido, autorizo el coste y confirmo que sigue siendo ficticio, sin identidades reales.</label><button class="primary" data-agentic-action="media-submit:${o.id}">Autorizar y enviar esta operación</button>`:''}${o.status==='awaiting_review'?mediaPreview(o):o.status==='accepted'?`<details><summary>Ver resultado aceptado</summary>${mediaPreview(o)}</details>`:''}${o.status==='awaiting_review'?`<button class="secondary" data-agentic-action="media-accept:${o.id}">Aceptar resultado revisado</button><button class="text-button" data-agentic-action="media-reject:${o.id}">Rechazar resultado</button>`:''}</article>`;}

export function captureMediaDraft(){
 const root=document.querySelector('[data-agentic-media-root]');
 return root?[...root.querySelectorAll('select,input[type="number"]')].map(el=>{const attr=[...el.attributes].find(a=>/^data-(media|assembly)-/.test(a.name));return attr?{name:attr.name,key:attr.value,value:el.value}:null;}).filter(Boolean):[];
}
export function restoreMediaDraft(draft=[]){
 const root=document.querySelector('[data-agentic-media-root]');if(!root)return;
 for(const row of draft){const el=[...root.querySelectorAll(`[${row.name}]`)].find(e=>e.getAttribute(row.name)===row.key);if(el && (el.tagName!=='SELECT' || [...el.options].some(o=>o.value===row.value)))el.value=row.value;}
}
export function watchMedia(ctx,p,s){
 const id=s.run?.id;if(!id || s.mediaWatch?.id===id || !s.media?.some(o=>['submitting','submitted'].includes(o.status)))return;
 const watch={id};s.mediaWatch=watch;
 const schedule=()=>{watch.timer=setTimeout(tick,4000);};
 const visibleRoot=()=>ctx.h.current()?.id===p.id && s.run?.id===id && document.querySelector('[data-agentic-media-root]')?.dataset.runId===id;
 async function tick(){
  if(s.mediaWatch!==watch)return;
  if(!visibleRoot()){s.mediaWatch=null;return;}
  if(document.hidden || s.busy){schedule();return;}
  try{
   const data=await ctx.request(`runs/${id}/media`);
   const operations=await Promise.all(data.operations.map(async o=>['submitting','submitted'].includes(o.status)?(await ctx.request(`media/${o.id}`)).operation:o));
   if(s.mediaWatch!==watch)return;
   if(!visibleRoot()){s.mediaWatch=null;return;}
   if(s.busy){schedule();return;}
   const root=document.querySelector('[data-agentic-media-root]');
   for(const op of operations){const previous=s.media.find(o=>o.id===op.id);if(JSON.stringify(previous)===JSON.stringify(op))continue;const article=root.querySelector(`[data-media-operation="${op.id}"]`);if(article){const template=document.createElement('template');template.innerHTML=mediaCard(op);article.replaceWith(template.content);}}
   s.media=operations;s.syncError=false;
   const costs=root.querySelector('[data-media-cost]'),wasOpen=costs?.querySelector('details')?.open;if(costs){costs.innerHTML=renderProductionCost(operations,id);if(wasOpen)costs.querySelector('details')?.setAttribute('open','');}
   const flow=document.querySelector('[data-agentic-flow-live]');if(flow)flow.innerHTML=ctx.flow(s);
   if(operations.some(o=>['submitting','submitted'].includes(o.status)))schedule();else s.mediaWatch=null;
  }catch{if(s.mediaWatch!==watch)return;s.syncError=true;s.mediaWatch=null;const costs=document.querySelector('[data-agentic-media-root]')?.querySelector('[data-media-cost]'),wasOpen=costs?.querySelector('details')?.open;if(costs && visibleRoot()){costs.innerHTML=renderProductionCost(s.media,id,{stale:true});if(wasOpen)costs.querySelector('details')?.setAttribute('open','');}const flow=document.querySelector('[data-agentic-flow-live]');if(flow && visibleRoot())flow.innerHTML=ctx.flow(s);}
 }
 schedule();
}
