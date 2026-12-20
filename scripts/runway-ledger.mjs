import {readdir,readFile} from 'node:fs/promises';
import {ApiError} from './briefing-api.mjs';
// Serialize reservation reads + writes across video and audio in this Node process.
let tail=Promise.resolve();
export async function withRunwayReservation(action){const previous=tail;let release;tail=new Promise(resolve=>{release=resolve;});await previous;try{return await action();}finally{release();}}
export async function runwaySpend(projectId,{audioOnly=false,roots=[new URL('../outputs/videos/',import.meta.url),new URL('../outputs/audio/',import.meta.url)]}={}){
 let cents=0;
 for(const root of roots){let files;try{files=await readdir(root);}catch(error){if(error.code==='ENOENT')continue;throw new ApiError(503,'No se pudo verificar el presupuesto de Runway.');}
  for(const file of files){if(!/^[0-9a-f-]{36}\.json$/.test(file))continue;
   let job;try{job=JSON.parse(await readFile(new URL(file,root),'utf8'));}catch{throw new ApiError(503,'No se pudo verificar el presupuesto de Runway.');}
   if(!(audioOnly?job.provider==='runway-audio':['runway-audio','runway-comparison'].includes(job.provider)) || (projectId!==undefined && job.projectId!==projectId))continue;
   if(!Number.isSafeInteger(job.reservedCents) || job.reservedCents<0)throw new ApiError(503,'No se pudo verificar el presupuesto de Runway.');
   cents+=job.reservedCents;
  }
 }
 return cents;
}
