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
export function selectSubtitleRender(jobs,version,duration){
 return Array.isArray(jobs)?jobs.find(job=>job.state==='completed' && job.projectVersion===version && Math.abs(job.duration-duration)<=.15 && /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(job.id)):undefined;
}
export function openSubtitles(project,translate=v=>v){
 const snapshot=structuredClone(project),rows=sceneSubtitles(snapshot),duration=totalDuration(snapshot),dialog=document.createElement('dialog'),controller=new AbortController();let url,closed=false,track;
 dialog.className='history-dialog subtitles-dialog';dialog.setAttribute('aria-labelledby','subtitles-title');
 dialog.innerHTML='<div class="library-heading"><h2 id="subtitles-title">Subtítulos del montaje</h2><button class="secondary" data-close>Cerrar</button></div><p class="field-note">Borrador por escenas del proyecto actual. Ajusta los tiempos escuchando el vídeo: no hay reconocimiento de voz ni alineación automática. Los cambios se conservan solo mientras esta ventana esté abierta.</p><p class="field-note" data-preview-status role="status">Buscando un render de esta versión…</p><section data-preview hidden><video controls playsinline preload="metadata"></video><p class="field-note" data-baked hidden>Este vídeo ya incluye texto dibujado. Los subtítulos de revisión se muestran encima y no modifican el MP4.</p><button class="secondary" data-refresh>Previsualizar ajustes</button></section><div data-rows></div><p role="status" data-status></p><button class="primary" data-prepare>Preparar SRT revisado</button><a class="text-link" data-download hidden>Descargar SRT</a>';
 dialog.querySelectorAll('h2,button,p,a').forEach(el=>el.textContent=translate(el.textContent));
 const container=dialog.querySelector('[data-rows]'),link=dialog.querySelector('[data-download]'),status=dialog.querySelector('[data-status]'),preview=dialog.querySelector('[data-preview]'),previewStatus=dialog.querySelector('[data-preview-status]'),player=preview.querySelector('video');player.setAttribute('aria-label',translate('Vídeo para revisar subtítulos'));
 for(const row of rows){
  const article=document.createElement('article'),title=document.createElement('h3');title.textContent=translate('Escena')+' '+row.scene;article.append(title);
  for(const [key,label] of [['start','Inicio (segundos)'],['end','Fin (segundos)'],['text','Texto del subtítulo']]){const field=document.createElement('label'),caption=document.createElement('span'),input=document.createElement(key==='text'?'textarea':'input');caption.textContent=translate(label);input.dataset.subtitleField=key;if(key==='text'){input.rows=3;input.maxLength=6000;input.value=row.text;}else{input.type='number';input.min=0;input.max=duration;input.step='.001';input.value=row[key]/1000;}field.append(caption,input);article.append(field);}
  const seek=document.createElement('button');seek.className='text-button';seek.textContent=translate('Escuchar desde aquí');seek.hidden=true;seek.dataset.seek='';seek.onclick=()=>{try{const edited=readRows();validateSubtitles(edited,duration);applyCues(edited);status.textContent=translate('Subtítulos actualizados en el reproductor. Revisa la sincronización.');player.currentTime=Number(article.querySelector('[data-subtitle-field=start]').value);player.play().catch(()=>{status.textContent=translate('Pulsa reproducir en el vídeo para escuchar.');});}catch(error){status.textContent=translate(error.message);}};article.append(seek);container.append(article);
 }
 function readRows(){return [...container.children].map(article=>{const values={};for(const input of article.querySelectorAll('[data-subtitle-field]'))values[input.dataset.subtitleField]=input.dataset.subtitleField==='text'?input.value:input.value.trim()===''?NaN:Math.round(Number(input.value)*1000);return values;});}
 function clearCues(){if(track)for(const cue of Array.from(track.cues || []))track.removeCue(cue);}
 function applyCues(edited){
  validateSubtitles(edited,duration);if(!track)return;clearCues();
  for(const row of edited){const text=row.text.replace(/[\u0000-\u001f\u007f]+/g,' ').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').trim();track.addCue(new VTTCue(row.start/1000,row.end/1000,text));}track.mode='showing';
 }
 function invalidate(){link.hidden=true;link.removeAttribute('href');if(url){URL.revokeObjectURL(url);url=null;}}
 dialog.addEventListener('input',event=>{event.stopPropagation();invalidate();clearCues();status.textContent=track?translate('Hay cambios pendientes. Previsualiza los ajustes antes de descargarlos.'):'';});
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
