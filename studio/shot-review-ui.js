import {REVIEW_CHECKS,shotReviewBasis,shotReviewState,saveShotReview} from './shot-review.js';
const labels={identity:'Identidad, vestuario y objetos coherentes',composition:'Luz, geometría y encuadre revisados',motion:'Movimiento o quietud intencionales',joins:'Uniones con los planos vecinos revisadas'};
const statuses={pending:'Pendiente de revisión',accepted:'Plano aceptado',changes:'Cambios solicitados',stale:'Revisión desactualizada'};
const esc=v=>String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const reviewStatusLabel=status=>statuses[status] || statuses.pending;
export function openShotReview({current,sceneId,mediaSource,commit,t,localize}){
 const p=current(),index=p.scenes.findIndex(s=>s.id===sceneId),basis=shotReviewBasis(p,index),state=shotReviewState(p,index),previous=state.review;
 const dialog=document.createElement('dialog');dialog.className='history-dialog shot-review-dialog';dialog.setAttribute('aria-labelledby','shot-review-title');let failed=false;const pending=new Set();
 const panels=[{i:index-1,label:'Plano anterior'},{i:index,label:'Plano seleccionado'},{i:index+1,label:'Plano siguiente'}].filter(row=>p.scenes[row.i]);
 dialog.innerHTML=`<div class="library-heading"><div><p class="eyebrow">REVISIÓN EDITORIAL</p><h2 id="shot-review-title">Revisar el plano</h2></div><button class="secondary" data-review-close>Cerrar</button></div><p class="field-note">Mira los recursos y sus uniones antes de marcar las comprobaciones. Esta revisión visual no acredita permisos, seguridad ni calidad de la mezcla.</p><div class="shot-review-media">${panels.map(row=>{
  const s=p.scenes[row.i],source=mediaSource(s),key=String(row.i);if(source)pending.add(key);else if(row.i===index)failed=true;
  return `<article><p>${row.label}</p><h3 data-user-content>${esc(s.title)}</h3>${source?(source.kind==='video'?`<video controls playsinline preload="metadata" src="${esc(source.url)}" data-review-media="${key}"></video>`:`<img src="${esc(source.url)}" alt="Imagen del plano para revisar" data-review-media="${key}">`):'<p>Sin imagen o clip disponible en este plano.</p>'}</article>`;
 }).join('')}</div>${state.status==='stale'?'<p class="review-warning">La revisión anterior corresponde a otros recursos o decisiones. Revisa de nuevo este plano y sus uniones.</p>':''}<fieldset><legend>Comprobaciones visuales</legend>${REVIEW_CHECKS.map(key=>`<label class="paid-consent"><input type="checkbox" data-review-check="${key}" ${state.status==='accepted' && previous.checks[key]?'checked':''}> ${labels[key]}</label>`).join('')}</fieldset><label>Decisión<select data-review-decision><option value="changes">Solicitar cambios</option><option value="accepted">Aceptar plano</option></select></label><label>Incidencias o notas<textarea rows="3" maxlength="1000" data-review-notes>${esc(previous?.notes || '')}</textarea></label><p class="field-note">Para solicitar cambios, describe el problema. Para aceptar, completa las cuatro comprobaciones. Las notas no modifican medios ni generan otro intento.</p><p role="status" data-review-message></p><button class="primary" data-review-save>Guardar revisión</button>`;
 document.body.append(dialog);dialog.querySelector('[data-review-decision]').value=state.status==='accepted'?'accepted':'changes';
 const message=dialog.querySelector('[data-review-message]'),save=dialog.querySelector('[data-review-save]'),decision=dialog.querySelector('[data-review-decision]');
 const refresh=()=>{save.disabled=decision.value==='accepted' && (failed || pending.size>0);if(failed)message.textContent=t('No se puede aceptar mientras falte un recurso de revisión. Puedes anotar cambios.');else if(pending.size)message.textContent=t('Cargando recursos para revisar…');else message.textContent='';};
 for(const el of dialog.querySelectorAll('[data-review-media]')){
  const loaded=()=>{pending.delete(el.dataset.reviewMedia);refresh();};
  el.addEventListener(el.tagName==='VIDEO'?'loadeddata':'load',loaded,{once:true});
  el.addEventListener('error',()=>{failed=true;pending.delete(el.dataset.reviewMedia);refresh();},{once:true});
  if(el.tagName==='IMG' && el.complete){if(el.naturalWidth)loaded();else{failed=true;pending.delete(el.dataset.reviewMedia);}}
  if(el.tagName==='VIDEO' && el.readyState>=2)loaded();
 }
 decision.onchange=refresh;dialog.querySelector('[data-review-close]').onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>{dialog.querySelectorAll('video').forEach(v=>{v.pause();v.removeAttribute('src');v.load();});dialog.remove();},{once:true});
 save.onclick=()=>{try{
  if(decision.value==='accepted' && (failed || pending.size))throw new Error('No se puede aceptar mientras falte un recurso de revisión. Puedes anotar cambios.');
  const input={decision:decision.value,checks:Object.fromEntries([...dialog.querySelectorAll('[data-review-check]')].map(el=>[el.dataset.reviewCheck,el.checked])),notes:dialog.querySelector('[data-review-notes]').value};
  commit(saveShotReview(current(),sceneId,input,basis));dialog.close();
 }catch(error){message.textContent=t(error.message);}};
 localize(dialog);refresh();dialog.showModal();return dialog;
}
