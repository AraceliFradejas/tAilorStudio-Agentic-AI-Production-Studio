import {reviewSummary} from './shot-review.js';
import {visualSettings} from './motion.js';
import {sourceImageJob} from './video.js';
import {exportPlan} from './export-plan.js';
import {readImage} from './assets.js';
export async function inspectExport(project,{signal,readLocal=readImage,checkFile=async(kind,id)=>{
 const response=await fetch(`/api/${kind}/jobs/${id}/file`,{method:'HEAD',signal:signal?AbortSignal.any([signal,AbortSignal.timeout(8000)]):AbortSignal.timeout(8000)});return response.ok;
},getTrack=()=>null}={}){
 const review=reviewSummary(project);
 const blockers=[],warnings=[...(review.changes?['Hay planos con cambios solicitados en la revisión visual.']:[]),...(review.stale?['Hay revisiones visuales anteriores a los últimos cambios.']:[])],tracks=['voice','music'].map(kind=>({kind,track:getTrack(kind)}));let plan;
 try{plan=exportPlan(project);}catch(error){const missing=project.scenes.findIndex((scene,i)=>visualSettings(scene,i).template==='image' && !scene.art?.videoJobId && !scene.art?.assetId && !sourceImageJob(scene));return {blockers:[{message:error.message,fix:'scenes',scene:missing<0?0:missing,tab:missing<0?'script':'photo'}],warnings,sceneCount:project.scenes.length};}
 const checked=new Map();
 const available=async(kind,id)=>{signal?.throwIfAborted();const key=kind+':'+id;if(!checked.has(key)){try{checked.set(key,await checkFile(kind,id));}catch(error){if(signal?.aborted)throw error;checked.set(key,false);}}return checked.get(key);};
 for(let index=0;index<plan.scenes.length;index++){
  const entry=plan.scenes[index];signal?.throwIfAborted();
  if(entry.videoId){if(!await available('video',entry.videoId))blockers.push({message:'No se puede recuperar el clip aplicado.',scene:index,fix:'scenes',tab:'photo'});continue;}
  if(entry.visual.template!=='image')continue;
  let local=false;try{local=entry.scene.art?.assetId?Boolean(await readLocal(entry.scene.art.assetId)):false;}catch{}
  if(!local && !(entry.imageJob && await available('image',entry.imageJob)))blockers.push({message:'No se puede recuperar la imagen aplicada.',scene:index,fix:'scenes',tab:'photo'});
 }
 for(const {kind,track} of tracks){
  const id=project.audio?.[`${kind}JobId`];
  if(id && !track && !await available('audio',id)){blockers.push({message:kind==='voice'?'No se puede recuperar la locución aplicada.':'No se puede recuperar la música aplicada.',fix:'audio'});continue;}
  if(id && !track){blockers.push({message:'Una pista aplicada todavía no está cargada en la mezcla.',fix:'audio'});continue;}
  if(track && (!Number.isFinite(track.duration) || track.duration<=0)){blockers.push({message:'Una pista de audio no tiene una duración válida.',fix:'audio'});continue;}
  if(kind==='voice' && track && project.audio?.voiceVolume===0)warnings.push('La locución está silenciada en la mezcla.');
  if(kind==='voice' && track?.duration>plan.duration+.5)warnings.push('La locución dura más que la pieza y se recortará al final.');
 }
 if(!tracks[0].track && project.scenes.some(s=>s.narration.trim()))warnings.push('Hay texto de locución, pero no una pista de voz cargada. El texto no se sintetiza al exportar.');
 signal?.throwIfAborted();return {blockers,warnings,sceneCount:plan.scenes.length,duration:plan.duration,hasVoice:Boolean(tracks[0].track),hasMusic:Boolean(tracks[1].track)};
}
export function confirmExport(report,{dialog,signal,translate=v=>v,onFix=()=>{}}){
 const section=document.createElement('section');section.className='export-check';section.setAttribute('aria-label',translate('Comprobación de recursos'));
 const heading=document.createElement('h3');heading.textContent=translate(report.blockers.length?'Hay recursos por revisar':'Recursos comprobados');section.append(heading);
 const summary=document.createElement('p');summary.textContent=`${report.sceneCount} ${translate('escenas')} · ${report.duration || '—'} s · ${translate(report.hasVoice?'Con voz':'Sin voz')} · ${translate(report.hasMusic?'Con música':'Sin música')}`;section.append(summary);
 for(const issue of report.blockers){const row=document.createElement('div'),text=document.createElement('p'),button=document.createElement('button');text.textContent=(issue.scene!==undefined?`${translate('Escena')} ${issue.scene+1}: `:'')+translate(issue.message);button.className='secondary';button.textContent=translate(issue.fix==='audio'?'Revisar audio':'Revisar escena');button.onclick=()=>{dialog.close();onFix(issue);};row.append(text,button);section.append(row);}
 for(const warning of report.warnings){const p=document.createElement('p');p.className='export-warning';p.textContent=translate(warning);section.append(p);}
 const start=document.createElement('button');start.className='primary';start.textContent=translate('Iniciar exportación');start.disabled=Boolean(report.blockers.length || report.warnings.length);
 if(report.warnings.length && !report.blockers.length){const label=document.createElement('label'),checkbox=document.createElement('input');label.className='paid-consent';checkbox.type='checkbox';checkbox.onchange=()=>start.disabled=!checkbox.checked;label.append(checkbox,document.createTextNode(' '+translate('He revisado estos avisos y quiero exportar así.')));section.append(label);}
 section.append(start);dialog.querySelector('canvas').before(section);
 if(report.blockers.length)return Promise.resolve(false);
 return new Promise((resolve,reject)=>{const abort=()=>{start.onclick=null;reject(new DOMException('Exportación cancelada.','AbortError'));};start.onclick=()=>{signal?.removeEventListener('abort',abort);section.remove();resolve(true);};if(signal?.aborted)abort();else signal?.addEventListener('abort',abort,{once:true});});
}
