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
export function openSubtitles(project,translate=v=>v){
 const snapshot=structuredClone(project),rows=sceneSubtitles(snapshot),duration=totalDuration(snapshot),dialog=document.createElement('dialog');let url;
 dialog.className='history-dialog subtitles-dialog';dialog.setAttribute('aria-labelledby','subtitles-title');dialog.innerHTML='<div class="library-heading"><h2 id="subtitles-title">Subtítulos del montaje</h2><button class="secondary" data-close>Cerrar</button></div><p class="field-note">Borrador por escenas del proyecto actual. Ajusta los tiempos escuchando el vídeo: no hay reconocimiento de voz ni alineación automática. Los cambios se conservan solo mientras esta ventana esté abierta.</p><div data-rows></div><p role="status" data-status></p><button class="primary" data-prepare>Preparar SRT revisado</button><a class="text-link" data-download hidden>Descargar SRT</a>';
 dialog.querySelectorAll('h2,button,p,a').forEach(el=>el.textContent=translate(el.textContent));const container=dialog.querySelector('[data-rows]');
 for(const row of rows){const article=document.createElement('article'),title=document.createElement('h3');title.textContent=translate('Escena')+' '+row.scene;article.append(title);for(const [key,label] of [['start','Inicio (segundos)'],['end','Fin (segundos)'],['text','Texto del subtítulo']]){const field=document.createElement('label'),caption=document.createElement('span'),input=document.createElement(key==='text'?'textarea':'input');caption.textContent=translate(label);input.dataset.key=key;if(key==='text'){input.rows=3;input.maxLength=6000;input.value=row.text;}else{input.type='number';input.min=0;input.max=duration;input.step='.001';input.value=row[key]/1000;}field.append(caption,input);article.append(field);}container.append(article);}
 const link=dialog.querySelector('[data-download]'),status=dialog.querySelector('[data-status]');
 function invalidate(){link.hidden=true;link.removeAttribute('href');if(url){URL.revokeObjectURL(url);url=null;}}
 dialog.addEventListener('input',()=>{invalidate();status.textContent='';});dialog.querySelector('[data-close]').onclick=()=>dialog.close();dialog.addEventListener('close',()=>{invalidate();dialog.remove();},{once:true});
 dialog.querySelector('[data-prepare]').onclick=()=>{invalidate();try{const edited=[...container.children].map(article=>{const values={};for(const input of article.querySelectorAll('[data-key]'))values[input.dataset.key]=input.dataset.key==='text'?input.value:input.value.trim()===''?NaN:Math.round(Number(input.value)*1000);return values;});const text=subtitlesSrt(edited,duration);url=URL.createObjectURL(new Blob(['\ufeff',text],{type:'application/x-subrip;charset=utf-8'}));link.href=url;link.download='tailorstudio-subtitulos.srt';link.hidden=false;status.textContent=translate('SRT preparado. Descárgalo para conservar tus ajustes.');}catch(error){status.textContent=translate(error.message);}};
 document.body.append(dialog);dialog.showModal();return dialog;
}
