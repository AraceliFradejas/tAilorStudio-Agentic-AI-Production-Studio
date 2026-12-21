const esc=value=>String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const names={image:'Imágenes',video:'Clips',voice:'Locuciones',music:'Música'};
export async function openMediaLibrary({kinds,format,translate=v=>v,onSelect}){
 const t=value=>esc(translate(value)),dialog=document.createElement('dialog');dialog.className='media-library-dialog';dialog.setAttribute('aria-labelledby','library-title');
 let kind=kinds[0],items=[],nextOffset=null,busy=false,controller,closed=false;
 dialog.innerHTML=`<div class="library-heading"><div><p class="eyebrow">BIBLIOTECA LOCAL</p><h2 id="library-title">Reutiliza lo que ya has creado</h2></div><button class="secondary" data-library-close>Cerrar</button></div><p class="field-note">Explora archivos generados en esta instalación. Escucha o revisa el resultado antes de aplicarlo. No consume APIs.</p><div class="library-tabs" role="group" aria-label="Tipo de recurso">${kinds.map(k=>`<button class="secondary" data-library-kind="${k}" aria-pressed="${kind===k}">${t(names[k])}</button>`).join('')}</div><p data-library-status role="status"></p><div class="library-grid"></div><button class="secondary" data-library-more hidden>Mostrar más</button>`;
 document.body.append(dialog); // Localise interface text while keeping generated descriptions intact.
 dialog.querySelectorAll('h2,p,button').forEach(el=>{if(!el.children.length)el.textContent=translate(el.textContent);});
 dialog.querySelector('.library-tabs').setAttribute('aria-label',translate('Tipo de recurso'));dialog.showModal();
 const status=dialog.querySelector('[data-library-status]'),grid=dialog.querySelector('.library-grid'),more=dialog.querySelector('[data-library-more]');
 const pause=()=>dialog.querySelectorAll('audio,video').forEach(el=>el.pause());
 dialog.querySelector('[data-library-close]').onclick=()=>{if(!busy || !dialog.dataset.applying)dialog.close();};
 dialog.addEventListener('cancel',event=>{if(dialog.dataset.applying)event.preventDefault();});
 dialog.addEventListener('close',()=>{closed=true;controller?.abort();pause();dialog.remove();},{once:true});
 function card(item){const mismatch=format && item.format && item.format!==format;
  const preview=kind==='image'?`<img loading="lazy" src="${esc(item.fileUrl)}" alt="${t('Imagen guardada')}">`:kind==='video'?`<video controls preload="metadata" src="${esc(item.fileUrl)}"></video>`:`<audio controls preload="none" src="${esc(item.fileUrl)}"></audio>`;
  return `<article class="library-card">${preview}<p class="library-caption" data-user-content>${esc(item.model || item.provider || names[kind])}${item.format?' · '+esc(item.format):''}${item.duration?' · '+esc(Number(item.duration.toFixed(1)))+' s':''}</p><p data-user-content>${esc(item.description)}</p>${mismatch?`<p class="field-note">${t('Este formato se recortará para encajar en tu proyecto.')}</p>`:''}<button class="primary" data-library-use="${item.id}">${t('Usar este recurso')}</button></article>`;
 }
 async function load(append=false){
  if(busy)return;busy=true;if(!append){items=[];grid.innerHTML='';}controller?.abort();controller=new AbortController();status.textContent=translate('Buscando recursos guardados…');more.hidden=true;
  try{const response=await fetch(`/api/library?kind=${kind}&offset=${append?nextOffset:0}`,{signal:controller.signal}),data=await response.json();if(!response.ok)throw new Error(data.error || 'No se pudo consultar la biblioteca.');if(closed)return;
   items=append?[...items,...data.items]:data.items;nextOffset=data.nextOffset;grid.innerHTML=items.map(card).join('');status.textContent=translate(items.length?'Recursos disponibles para revisar.':'Todavía no hay recursos de este tipo en esta instalación.');more.hidden=nextOffset===null;
  }catch(error){if(!closed)status.textContent=translate(error.message);}finally{busy=false;}
 }
 dialog.addEventListener('click',async event=>{const button=event.target.closest('button');if(!button || busy)return;
  if(button.dataset.libraryKind){pause();kind=button.dataset.libraryKind;dialog.querySelectorAll('[data-library-kind]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.libraryKind===kind)));await load();}
  if(button.hasAttribute('data-library-more'))await load(true);
  if(button.dataset.libraryUse){const item=items.find(i=>i.id===button.dataset.libraryUse);if(!item)return;busy=true;dialog.dataset.applying='true';pause();dialog.querySelectorAll('button').forEach(b=>b.disabled=true);status.textContent=translate('Aplicando el recurso…');
   try{await onSelect(item);dialog.close();}catch(error){status.textContent=translate(error.message);}finally{busy=false;delete dialog.dataset.applying;dialog.querySelectorAll('button').forEach(b=>b.disabled=false);}
  }
 });
 await load();return dialog;
}
