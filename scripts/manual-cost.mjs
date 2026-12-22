import {readdir,readFile,stat} from 'node:fs/promises';
import {generationAttribution} from '../studio/generation-attribution.js';
import {ApiError} from './briefing-api.mjs';
const uuid=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
const states=['queued','generating','completed','failed','interrupted'];
const fail=()=>{throw new ApiError(503,'No se pudieron verificar las reservas manuales del proyecto.');};
export async function manualProjectCost(projectId,{root=new URL('../outputs/',import.meta.url)}={}){
 if(!uuid.test(projectId))throw new ApiError(400,'Proyecto no válido para consultar reservas.');
 const records=[];
 for(const folder of ['images','videos','audio']){
  const directory=new URL(folder+'/',root);let entries;try{entries=await readdir(directory,{withFileTypes:true});}catch(error){if(error.code==='ENOENT')continue;fail();}
  const files=entries.filter(e=>e.isFile() && e.name.endsWith('.json') && uuid.test(e.name.slice(0,-5)));if(files.length>5000)fail();
  for(const entry of files){
   let job;try{const path=new URL(entry.name,directory);if((await stat(path)).size>256000)fail();job=JSON.parse(await readFile(path,'utf8'));}catch{fail();}
   if(!job || typeof job!=='object' || Array.isArray(job))fail();
   if(job.attribution===undefined)continue;
   try{generationAttribution(job.attribution,{projectId:job.projectId,sceneRequired:folder!=='audio',audio:folder==='audio'});}catch{fail();}
   if(job.attribution.projectId!==projectId)continue;
   if(job.id!==entry.name.slice(0,-5) || !states.includes(job.state) || !Number.isSafeInteger(job.reservedCents) || job.reservedCents<0)fail();
   const kind=folder==='images'?'image':folder==='videos'?'video':job.kind;
   if(!['image','video','voice','music'].includes(kind))fail();
   if(records.some(r=>r.id===job.id) || !({images:['api','gemini','local'],videos:['runway-comparison','comfy-local'],audio:['runway-audio']}[folder]).includes(job.provider))fail();
   const provider=({api:'OpenAI',gemini:'Gemini','runway-comparison':'Runway','runway-audio':'Runway',local:'Local','comfy-local':'Local'})[job.provider];if(!provider)fail();
   records.push({id:job.id,kind,provider,state:job.state,sceneId:job.attribution.sceneId || null,reservedCents:job.reservedCents,createdAt:typeof job.createdAt==='string'?job.createdAt.slice(0,50):null});
  }
 }
 const sum=rows=>{const n=rows.reduce((n,r)=>n+r.reservedCents,0);if(!Number.isSafeInteger(n))fail();return n;};
 records.sort((a,b)=>(a.createdAt || '').localeCompare(b.createdAt || '') || a.id.localeCompare(b.id));
 return {version:'manual-reservations/1',scope:'manual-project',projectId,currency:'USD',asOf:new Date().toISOString(),recordCount:records.length,reservedCents:sum(records),confirmedChargeCents:null,acceptedCount:null,byKind:['image','video','voice','music'].map(kind=>{const rows=records.filter(r=>r.kind===kind);return {kind,count:rows.length,reservedCents:sum(rows)};}),byState:states.map(state=>{const rows=records.filter(r=>r.state===state);return {state,count:rows.length,reservedCents:sum(rows)};}),sharedAudioReservedCents:sum(records.filter(r=>r.sceneId===null)),records};
}
