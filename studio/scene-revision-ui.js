import {REVISION_FIELDS,planSceneRevision,createSceneRevision} from './scene-revision.js';
const labels={subject:'Sujeto',action:'Acción',style:'Estilo',camera:'Encuadre',light:'Luz'};
const esc=v=>String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function openSceneRevision({project,sceneId,current,add,t,localize}){
 const source=structuredClone(project),scene=source.scenes.find(s=>s.id===sceneId);if(!scene)return;
 const dialog=document.createElement('dialog');dialog.className='history-dialog scene-revision-dialog';dialog.setAttribute('aria-labelledby','revision-title');let plan=null,busy=false;
 dialog.innerHTML=`<div class="library-heading"><div><p class="eyebrow">CORRECCIÓN DE UN PLANO</p><h2 id="revision-title">Corregir en una copia</h2></div><button class="secondary" data-revision-close>Cerrar</button></div><p data-user-content>${esc(scene.title)}</p><p class="field-note">El original permanece disponible. Revisa qué cambia antes de crear la copia; no se generan medios ni se consume saldo.</p><div class="revision-fields">${REVISION_FIELDS.map(key=>`<label>${labels[key]}<textarea rows="2" maxlength="${['style','camera','light'].includes(key)?500:3000}" data-revision-field="${key}">${esc(scene[key])}</textarea></label>`).join('')}</div><button class="secondary" data-revision-review>Revisar alcance</button><section data-revision-impact hidden></section><p role="status" data-revision-message></p><button class="primary" data-revision-create disabled>Crear copia con esta corrección</button>`;
 document.body.append(dialog);localize(dialog);dialog.showModal();
 const message=dialog.querySelector('[data-revision-message]'),apply=dialog.querySelector('[data-revision-create]'),impact=dialog.querySelector('[data-revision-impact]');
 dialog.querySelector('[data-revision-close]').onclick=()=>{if(!busy)dialog.close();};
 dialog.addEventListener('cancel',e=>{if(busy)e.preventDefault();});
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});
 dialog.addEventListener('input',()=>{plan=null;apply.disabled=true;impact.hidden=true;message.textContent='';});
 dialog.querySelector('[data-revision-review]').onclick=()=>{
  try{
   if(JSON.stringify(current())!==JSON.stringify(source))throw new Error('El proyecto ha cambiado. Reabre la corrección antes de continuar.');
   const values=Object.fromEntries([...dialog.querySelectorAll('[data-revision-field]')].map(el=>[el.dataset.revisionField,el.value]));
   plan=planSceneRevision(source,sceneId,values);
   impact.innerHTML=`<h3>Cambios para revisar</h3>${Object.entries(plan.changes).map(([key,v])=>`<article><strong>${labels[key]}</strong><p><span>Antes:</span> <span data-user-content>${esc(v.before)}</span></p><p><span>Después:</span> <span data-user-content>${esc(v.after)}</span></p></article>`).join('')}<p>La imagen y la animación de este plano quedan pendientes en la copia. Los archivos anteriores siguen en el original.</p><p>Las demás escenas, la duración, la locución y la música se conservan. Revisa la continuidad con los planos vecinos.</p><p class="field-note">La descripción de imagen se recompone con estos campos. La generación posterior requiere su propia revisión y autorización de coste.</p>`;
   impact.hidden=false;apply.disabled=false;message.textContent='';localize(impact);
  }catch(error){plan=null;apply.disabled=true;message.textContent=t(error.message);}
 };
 apply.onclick=async()=>{
  if(!plan || busy)return;busy=true;apply.disabled=true;
  dialog.querySelectorAll('textarea,button').forEach(el=>el.disabled=true);
  try{const copy=createSceneRevision(current(),plan,{suffix:t('Corrección')});await add(copy,plan);dialog.close();}
  catch(error){message.textContent=t(error.message);dialog.querySelectorAll('textarea,button').forEach(el=>el.disabled=false);apply.disabled=!plan;}
  finally{busy=false;}
 };
 return dialog;
}
