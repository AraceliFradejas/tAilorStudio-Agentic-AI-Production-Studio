import {isProject,totalDuration} from './model.js';
export function sceneSubtitles(project){
 if(!isProject(project) || totalDuration(project)>120)throw new Error('Revisa el proyecto: los subtítulos admiten hasta 120 segundos.');
 let start=0;return project.scenes.flatMap((scene,index)=>{const end=start+scene.duration,row={scene:index+1,start:Math.round(start*1000),end:Math.round(end*1000),text:scene.narration.trim()};start=end;return row.text?[row]:[];});
}
export function validateSubtitles(rows,duration){
 if(!Number.isFinite(duration) || duration<=0 || duration>120)throw new Error('Revisa el proyecto: los subtítulos admiten hasta 120 segundos.');
 if(!Array.isArray(rows) || !rows.length || rows.length>50)throw new Error('Añade texto de locución para preparar subtítulos.');
 let previous=0;for(const row of rows){if(!Number.isSafeInteger(row.start) || !Number.isSafeInteger(row.end) || row.start<previous || row.end<=row.start || row.end>Math.round(duration*1000))throw new Error('Revisa los tiempos: deben estar ordenados, sin solaparse y dentro del montaje.');
 if(typeof row.text!=='string' || !row.text.trim() || row.text.length>6000)throw new Error('Cada subtítulo necesita texto, con un máximo de 6000 caracteres.');previous=row.end;}
 return rows;
}
function stamp(ms){const hours=Math.floor(ms/3600000),minutes=Math.floor(ms/60000)%60,seconds=Math.floor(ms/1000)%60;return `${String(hours).padStart(2,'0')}:${String(minutes).padStart(2,'0')}:${String(seconds).padStart(2,'0')},${String(ms%1000).padStart(3,'0')}`;}
export function subtitlesSrt(rows,duration){
 validateSubtitles(rows,duration);return rows.map((row,i)=>`${i+1}\r\n${stamp(row.start)} --> ${stamp(row.end)}\r\n${row.text.replace(/[\u0000-\u001f\u007f]+/g,' ').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').trim()}\r\n`).join('\r\n');
}
export function parseSubtitlesSrt(text,duration){
 if(typeof text!=='string' || new TextEncoder().encode(text).length>1024*1024)throw new Error('El SRT supera el límite de 1 MB.');
 const normalized=text.replace(/^\ufeff/,'').replace(/\r\n?/g,'\n').trim();
 if(!normalized || normalized.includes('\u0000'))throw new Error('El archivo no contiene un SRT de texto compatible.');
 const blocks=normalized.split(/\n[ \t]*\n+/);if(blocks.length>50)throw new Error('El SRT admite hasta 50 entradas.');
 const time=value=>{const match=value.match(/^(\d{2}):([0-5]\d):([0-5]\d)[,.](\d{3})$/);if(!match)throw new Error('Revisa el formato de tiempos del SRT.');return ((Number(match[1])*60+Number(match[2]))*60+Number(match[3]))*1000+Number(match[4]);};
 const rows=blocks.map(block=>{const lines=block.split('\n');if(!/^[1-9]\d*$/.test(lines[0].trim()) || lines.length<3)throw new Error('El archivo no contiene un SRT de texto compatible.');const range=lines[1].trim().split(/\s+-->\s+/);if(range.length!==2)throw new Error('Revisa el formato de tiempos del SRT.');return {start:time(range[0]),end:time(range[1]),text:lines.slice(2).join(' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').trim()};});
 return validateSubtitles(rows,duration);
}
export function selectSubtitleRender(jobs,version,duration){
 return Array.isArray(jobs)?jobs.find(job=>job.state==='completed' && job.projectVersion===version && Math.abs(job.duration-duration)<=.15 && /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(job.id)):undefined;
}
export const SUBTITLE_DRAFT_KEY='tailorstudio.subtitle-drafts.v1';
function subtitleBasis(project){return JSON.stringify([project.locale,project.audio?.voiceJobId || '',project.scenes.map(s=>[s.id,s.narration,s.duration])]);}
function draftMap(storage){
 let raw;try{raw=storage.getItem(SUBTITLE_DRAFT_KEY);}catch{throw new Error('No se pudieron leer los subtítulos guardados. Descarga el SRT; no se han sobrescrito los datos.');}if(raw===null)return {schemaVersion:'subtitle-drafts/1',entries:{}};
 try{if(raw.length>2*1024*1024)throw new Error();const data=JSON.parse(raw);if(data?.schemaVersion!=='subtitle-drafts/1' || !data.entries || typeof data.entries!=='object' || Array.isArray(data.entries) || Object.keys(data.entries).length>50)throw new Error();
 for(const [id,entry] of Object.entries(data.entries)){if(!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(id) || !entry || typeof entry.basis!=='string' || entry.basis.length>400000 || !Number.isSafeInteger(entry.revision) || entry.revision<1 || typeof entry.savedAt!=='string' || !Number.isFinite(Date.parse(entry.savedAt)))throw new Error();validateSubtitles(entry.rows,entry.duration);}return data;
 }catch{throw new Error('No se pudieron leer los subtítulos guardados. Descarga el SRT; no se han sobrescrito los datos.');}
}
export function readSubtitleDraft(storage,project){
 const defaults=sceneSubtitles(project),entry=draftMap(storage).entries[project.id],token=entry?JSON.stringify(entry):null;
 if(!entry)return {state:'none',token,rows:defaults};
 const ready=entry.basis===subtitleBasis(project);
 return {state:ready?'ready':'stale',token,savedAt:entry.savedAt,rows:ready?entry.rows.map(row=>({...row})):defaults};
}
export function saveSubtitleDraft(storage,project,rows,expected){
 if(!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(project.id))throw new Error('Revisa el proyecto: los subtítulos admiten hasta 120 segundos.');
 sceneSubtitles(project);validateSubtitles(rows,totalDuration(project));
 const data=draftMap(storage),entry=data.entries[project.id];if((entry?JSON.stringify(entry):null)!==expected)throw new Error('Los subtítulos guardados han cambiado en otra ventana. Reabre el editor antes de guardar.');
 if(!entry && Object.keys(data.entries).length>=50)throw new Error('Se alcanzó el límite de borradores. Descarga el SRT para conservar tus ajustes.');
 data.entries[project.id]={basis:subtitleBasis(project),duration:totalDuration(project),rows:rows.map(({start,end,text})=>({start,end,text})),revision:(entry?.revision || 0)+1,savedAt:new Date().toISOString()};
 const raw=JSON.stringify(data);if(new TextEncoder().encode(raw).length>2*1024*1024)throw new Error('Se alcanzó el límite de borradores. Descarga el SRT para conservar tus ajustes.');
 try{storage.setItem(SUBTITLE_DRAFT_KEY,raw);}catch{throw new Error('No se pudieron guardar los subtítulos en este navegador. Descarga el SRT para conservar tus ajustes.');}
 return readSubtitleDraft(storage,project);
}
export function openSubtitles(project,translate=v=>v,storage=localStorage){
 const snapshot=structuredClone(project);let draft,draftError;try{draft=readSubtitleDraft(storage,snapshot);}catch(error){draftError=error.message;}
 const rows=draft?.rows || sceneSubtitles(snapshot),duration=totalDuration(snapshot),dialog=document.createElement('dialog'),controller=new AbortController();let url,closed=false,track,importCandidate,importUndo,importSequence=0;
 dialog.className='history-dialog subtitles-dialog';dialog.setAttribute('aria-labelledby','subtitles-title');
 dialog.innerHTML='<div class="library-heading"><h2 id="subtitles-title">Subtítulos del montaje</h2><button class="secondary" data-close>Cerrar</button></div><p class="field-note">Borrador por escenas del proyecto actual. Ajusta los tiempos escuchando el vídeo: no hay reconocimiento de voz ni alineación automática. Guarda los ajustes para retomarlos en este navegador o descarga el SRT para conservar una copia.</p><p class="field-note" data-draft-status role="status"></p><p class="field-note" data-preview-status role="status">Buscando un render de esta versión…</p><section data-preview hidden><video controls playsinline preload="metadata"></video><p class="field-note" data-baked hidden>Este vídeo ya incluye texto dibujado. Los subtítulos de revisión se muestran encima y no modifican el MP4.</p><button class="secondary" data-refresh>Previsualizar ajustes</button></section><details class="subtitle-import"><summary>Importar subtítulos SRT</summary><p class="field-note">Hasta 50 entradas y 1 MB, dentro de la duración del montaje. Importar permite revisar el archivo antes de guardarlo.</p><label><span>Archivo SRT</span><input type="file" accept=".srt,application/x-subrip,text/plain" data-subtitle-import></label><p data-import-status role="status"></p><button class="secondary" data-import-apply hidden>Aplicar SRT al editor</button><button class="text-button" data-import-undo hidden>Deshacer importación</button></details><div data-rows></div><p role="status" data-status></p><button class="secondary" data-save>Guardar ajustes</button><button class="primary" data-prepare>Preparar SRT revisado</button><a class="text-link" data-download hidden>Descargar SRT</a>';
 dialog.querySelectorAll('h2,button,p,a,summary,label span').forEach(el=>el.textContent=translate(el.textContent));
 const container=dialog.querySelector('[data-rows]'),link=dialog.querySelector('[data-download]'),status=dialog.querySelector('[data-status]'),preview=dialog.querySelector('[data-preview]'),previewStatus=dialog.querySelector('[data-preview-status]'),player=preview.querySelector('video');player.setAttribute('aria-label',translate('Vídeo para revisar subtítulos'));
 function renderRows(nextRows){container.replaceChildren();
 for(const [index,row] of nextRows.entries()){
  const article=document.createElement('article'),title=document.createElement('h3');title.textContent=translate('Subtítulo')+' '+(index+1);article.append(title);
  for(const [key,label] of [['start','Inicio (segundos)'],['end','Fin (segundos)'],['text','Texto del subtítulo']]){const field=document.createElement('label'),caption=document.createElement('span'),input=document.createElement(key==='text'?'textarea':'input');caption.textContent=translate(label);input.dataset.subtitleField=key;if(key==='text'){input.rows=3;input.maxLength=6000;input.value=row.text;}else{input.type='number';input.min=0;input.max=duration;input.step='.001';input.value=row[key]/1000;}field.append(caption,input);article.append(field);}
  const seek=document.createElement('button');seek.className='text-button';seek.textContent=translate('Escuchar desde aquí');seek.hidden=!track;seek.dataset.seek='';seek.onclick=()=>{try{const edited=readRows();validateSubtitles(edited,duration);applyCues(edited);status.textContent=translate('Subtítulos actualizados en el reproductor. Revisa la sincronización.');player.currentTime=Number(article.querySelector('[data-subtitle-field=start]').value);player.play().catch(()=>{status.textContent=translate('Pulsa reproducir en el vídeo para escuchar.');});}catch(error){status.textContent=translate(error.message);}};article.append(seek);container.append(article);
 }}
 renderRows(rows);
 function readRows(){return [...container.children].map(article=>{const values={};for(const input of article.querySelectorAll('[data-subtitle-field]'))values[input.dataset.subtitleField]=input.dataset.subtitleField==='text'?input.value:input.value.trim()===''?NaN:Math.round(Number(input.value)*1000);return values;});}
 function clearCues(){if(track)for(const cue of Array.from(track.cues || []))track.removeCue(cue);}
 function applyCues(edited){
  validateSubtitles(edited,duration);if(!track)return;clearCues();
  for(const row of edited){const text=row.text.replace(/[\u0000-\u001f\u007f]+/g,' ').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').trim();track.addCue(new VTTCue(row.start/1000,row.end/1000,text));}track.mode='showing';
 }
 const draftStatus=dialog.querySelector('[data-draft-status]'),saveButton=dialog.querySelector('[data-save]');
 function showDraft(){draftStatus.textContent=translate(draftError || (draft?.state==='ready'?'Ajustes recuperados de este navegador.':'none'===draft?.state?'Todavía no hay ajustes guardados.':'El guion, los tiempos o la voz generada han cambiado. Se muestra un borrador nuevo; guardar sustituirá los ajustes anteriores.'));saveButton.disabled=Boolean(draftError);}
 showDraft();saveButton.onclick=()=>{try{const edited=readRows();draft=saveSubtitleDraft(storage,snapshot,edited,draft?.token);showDraft();draftStatus.textContent=translate('Ajustes guardados en este navegador.');}catch(error){draftStatus.textContent=translate(error.message);}};
 function invalidate(){link.hidden=true;link.removeAttribute('href');if(url){URL.revokeObjectURL(url);url=null;}}
 dialog.addEventListener('input',event=>{event.stopPropagation();if(event.target.hasAttribute('data-subtitle-import'))return;invalidate();clearCues();if(!draftError)draftStatus.textContent=translate('Cambios de subtítulos sin guardar.');status.textContent=track?translate('Hay cambios pendientes. Previsualiza los ajustes antes de descargarlos.'):'';});
 const importInput=dialog.querySelector('[data-subtitle-import]'),importStatus=dialog.querySelector('[data-import-status]'),applyImport=dialog.querySelector('[data-import-apply]'),undoImport=dialog.querySelector('[data-import-undo]');
 importInput.addEventListener('change',async event=>{event.stopPropagation();const sequence=++importSequence,file=importInput.files?.[0];importCandidate=null;applyImport.hidden=true;if(!file)return;
  try{if(file.size>1024*1024)throw new Error('El SRT supera el límite de 1 MB.');if(!/\.srt$/i.test(file.name))throw new Error('Selecciona un archivo SRT.');const parsed=parseSubtitlesSrt(await file.text(),duration);if(closed || sequence!==importSequence)return;importCandidate=parsed;importStatus.textContent=translate('SRT válido. Revisa las entradas al aplicarlo; guardar sustituirá tu borrador anterior.')+' '+parsed.length+' '+translate('entradas');applyImport.hidden=false;}catch(error){if(!closed && sequence===importSequence)importStatus.textContent=translate(error.message);}
 });
 function replaceEntries(next){player.pause();invalidate();clearCues();renderRows(next);draftStatus.textContent=translate('Cambios de subtítulos sin guardar.');status.textContent=translate('Revisa las entradas importadas y los tiempos antes de guardar.');}
 applyImport.onclick=()=>{if(!importCandidate)return;importUndo=readRows();replaceEntries(importCandidate);importCandidate=null;applyImport.hidden=true;undoImport.hidden=false;};
 undoImport.onclick=()=>{if(!importUndo)return;replaceEntries(importUndo);importUndo=null;undoImport.hidden=true;importStatus.textContent=translate('Importación deshecha en el editor. El borrador guardado no cambia hasta guardar ajustes.');};
 dialog.querySelector('[data-close]').onclick=()=>dialog.close();dialog.addEventListener('close',()=>{closed=true;controller.abort();player.pause();clearCues();player.removeAttribute('src');player.load();invalidate();dialog.remove();},{once:true});
 dialog.querySelector('[data-refresh]').onclick=()=>{try{applyCues(readRows());status.textContent=translate('Subtítulos actualizados en el reproductor. Revisa la sincronización.');}catch(error){status.textContent=translate(error.message);}};
 dialog.querySelector('[data-prepare]').onclick=()=>{invalidate();try{const edited=readRows(),text=subtitlesSrt(edited,duration);applyCues(edited);url=URL.createObjectURL(new Blob(['\ufeff',text],{type:'application/x-subrip;charset=utf-8'}));link.href=url;link.download='tailorstudio-subtitulos.srt';link.hidden=false;status.textContent=translate('SRT preparado. Descárgalo para conservar tus ajustes.');}catch(error){status.textContent=translate(error.message);}};
 player.addEventListener('error',()=>{if(!closed && player.hasAttribute('src'))previewStatus.textContent=translate('No se pudo cargar el vídeo. Puedes seguir editando y descargar el SRT.');});
 document.body.append(dialog);dialog.showModal();loadPreview();return dialog;
 async function loadPreview(){try{
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(snapshot))),version=[...new Uint8Array(bytes)].map(v=>v.toString(16).padStart(2,'0')).join('');
  if(closed)return;const response=await fetch('/api/native-render/jobs?projectId='+encodeURIComponent(snapshot.id),{signal:controller.signal});if(!response.ok)throw new Error();const data=await response.json();if(closed)return;const render=selectSubtitleRender(data.jobs,version,duration);
  if(!render){previewStatus.textContent=translate('Exporta un MP4 de esta versión para revisar los subtítulos sobre el vídeo. Puedes preparar el SRT ahora.');return;}
  if(typeof VTTCue!=='function')throw new Error();track=player.addTextTrack('subtitles',translate('Subtítulos de revisión'),snapshot.locale?.startsWith('en')?'en':'es');applyCues(readRows());preview.hidden=false;dialog.classList.add('has-subtitle-preview');dialog.querySelector('[data-baked]').hidden=!render.showText;container.querySelectorAll('[data-seek]').forEach(button=>button.hidden=false);player.src=`/api/native-render/jobs/${render.id}/preview`;player.load();previewStatus.textContent=translate('Render de la versión actual. Reproduce el vídeo y revisa los subtítulos.');
 }catch{if(!closed)previewStatus.textContent=translate('No se pudo cargar el vídeo. Puedes seguir editando y descargar el SRT.');}}
}
