import {saveReference,bindReference,unbindReference,sceneReferences,referenceUsage} from './visual-references.js';
const labels={character:'Personaje',location:'Escenario',object:'Objeto'};
const esc=v=>String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function openVisualReferences({current,sceneId,commit,t,localize}){
 const dialog=document.createElement('dialog');dialog.className='history-dialog reference-dialog';dialog.setAttribute('aria-labelledby','reference-title');let editing=null,snapshot;
 document.body.append(dialog);
 function render(){
  const p=current(),scene=p.scenes.find(s=>s.id===sceneId);if(!scene){dialog.close();return;}
  snapshot=JSON.stringify(p);
  const entries=p.referenceLibrary?.entries || [],bound=sceneReferences(p,scene),entry=entries.find(e=>e.id===editing),latest=entry?.versions.at(-1);
  dialog.innerHTML=`<div class="library-heading"><div><p class="eyebrow">CONTINUIDAD VISUAL</p><h2 id="reference-title">Fichas del proyecto</h2></div><button class="secondary" data-ref-close>Cerrar</button></div><p data-user-content>${esc(scene.title)}</p><p class="field-note">Guías textuales de personaje, escenario y objetos. Cada plano conserva la versión elegida. Guardar o vincular no cambia imágenes, vídeos ni audio.</p><details class="reference-form" ${editing || !entries.length?'open':''}><summary>${editing?'Crear otra versión':'Nueva ficha'}</summary><label>Tipo<select data-ref-kind ${editing?'disabled':''}>${Object.entries(labels).map(([k,v])=>`<option value="${k}" ${entry?.kind===k?'selected':''}>${v}</option>`).join('')}</select></label><label>Nombre de la ficha<input maxlength="100" data-ref-name value="${esc(latest?.name || '')}"></label><label>Descripción estable<textarea maxlength="1500" rows="3" data-ref-description>${esc(latest?.description || '')}</textarea></label><p class="field-note">Describe rasgos, materiales o elementos que deben mantenerse. No acredita permisos ni garantiza continuidad del generador.</p><button class="primary" data-ref-save>${editing?'Guardar nueva versión':'Guardar ficha'}</button>${editing?'<button class="text-button" data-ref-cancel>Cancelar edición</button>':''}</details><p role="status" data-ref-message></p><div class="reference-list">${entries.map(e=>{
   const last=e.versions.at(-1),link=bound.find(r=>r.id===e.id),usage=referenceUsage(p,e.id);
   return `<article class="reference-card"><p class="eyebrow">${labels[e.kind]}</p><h3 data-user-content>${esc(last.name)}</h3><p>Descripción más reciente</p><p class="reference-description" data-user-content>${esc(last.description)}</p><p><span>Última versión:</span> ${last.version}</p>${link?`<p><span>Versión vinculada a este plano:</span> ${link.version} · <strong>${link.outdated?'Hay una versión nueva':'Versión actual'}</strong></p>${link.outdated?`<p>Descripción vinculada a este plano</p><p class="reference-description" data-user-content>${esc(link.description)}</p>`:''}`:''}<details><summary>Historial de versiones</summary>${e.versions.map(v=>`<details><summary data-user-content>v${v.version} · ${esc(v.name)}</summary><p class="reference-description" data-user-content>${esc(v.description)}</p></details>`).join('')}</details><details><summary>Planos vinculados</summary>${usage.length?usage.map(u=>`<p data-user-content>${u.index+1}. ${esc(u.title)} · v${u.version}</p>`).join(''):'<p>Sin planos vinculados.</p>'}</details><label>Versión para este plano<select data-ref-version="${esc(e.id)}">${e.versions.map(v=>`<option value="${v.version}" ${v.version===(link?.version || last.version)?'selected':''}>v${v.version} · ${esc(v.name)}</option>`).join('')}</select></label><div class="history-actions"><button class="secondary" data-ref-bind="${esc(e.id)}">Vincular versión elegida</button><button class="text-button" data-ref-edit="${esc(e.id)}">Crear otra versión</button>${link?`<button class="text-button" data-ref-unbind="${esc(e.id)}">Desvincular de este plano</button>`:''}</div></article>`;
  }).join('')}</div><p class="field-note">Para usar estas guías, pulsa Componer con fichas en el editor de imagen. Revisa la descripción antes de autorizar una generación. No se envían imágenes de referencia.</p>`;
  localize(dialog);
 }
 const message=error=>{dialog.querySelector('[data-ref-message]').textContent=t(error.message);};
 dialog.addEventListener('click',event=>{
  const b=event.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-ref-close'))return dialog.close();
  try{
   if(JSON.stringify(current())!==snapshot)throw new Error('El proyecto ha cambiado. Reabre las referencias.');
   if((b.dataset.refBind || b.dataset.refUnbind || b.dataset.refEdit) && (editing || dialog.querySelector('[data-ref-name]')?.value || dialog.querySelector('[data-ref-description]')?.value))throw new Error('Guarda o cancela la ficha antes de cambiar los vínculos.');
   if(b.dataset.refEdit){editing=b.dataset.refEdit;render();return;}
   if(b.hasAttribute('data-ref-cancel')){editing=null;render();return;}
   let next;
   if(b.hasAttribute('data-ref-save')){const p=current(),e=p.referenceLibrary?.entries.find(e=>e.id===editing);next=saveReference(p,{id:editing,baseVersion:e?.versions.at(-1).version,kind:dialog.querySelector('[data-ref-kind]').value,name:dialog.querySelector('[data-ref-name]').value,description:dialog.querySelector('[data-ref-description]').value});}
   if(b.dataset.refBind){const select=[...dialog.querySelectorAll('[data-ref-version]')].find(el=>el.dataset.refVersion===b.dataset.refBind);next=bindReference(current(),sceneId,b.dataset.refBind,Number(select.value));}
   if(b.dataset.refUnbind)next=unbindReference(current(),sceneId,b.dataset.refUnbind);
   if(next){commit(next,snapshot);editing=null;render();dialog.querySelector('[data-ref-message]').textContent=t('Fichas guardadas. Los medios existentes se conservan.');}
  }catch(error){message(error);}
 });
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});render();dialog.showModal();return dialog;
}
