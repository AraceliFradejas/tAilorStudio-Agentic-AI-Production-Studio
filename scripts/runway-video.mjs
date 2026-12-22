import {generationAttribution} from '../studio/generation-attribution.js';
import {ApiError} from './briefing-api.mjs';
export const comparisonCents=85;
export function budgetCents(value='1.00'){
 if(typeof value!=='string' || !/^\d+(?:\.\d{1,2})?$/.test(value))return 0;
 const cents=Math.round(Number(value)*100);return Number.isSafeInteger(cents)?cents:0;
}
export function videoLimits(){return {project:budgetCents(process.env.RUNWAY_PROJECT_LIMIT_USD),total:budgetCents(process.env.RUNWAY_TOTAL_LIMIT_USD)};}

export function validateComparison(body){
 if(!body || body.confirmCost!==true || typeof body.projectId!=='string' || !/^[\w-]{1,100}$/.test(body.projectId) || typeof body.prompt!=='string' || !body.prompt.trim() || body.prompt.length>1000 || !['16:9','9:16'].includes(body.format))throw new ApiError(400,'Revisa la acción y confirma el coste de la comparación.');
 let attribution;try{attribution=generationAttribution(body.attribution,{projectId:body.projectId,sceneRequired:true});}catch(error){throw new ApiError(400,error.message);}
 return {...attribution,projectId:body.projectId,prompt:body.prompt.trim(),format:body.format};
}
export function runwayPayload(job,bytes){return {model:job.model,promptImage:`data:image/png;base64,${bytes.toString('base64')}`,promptText:job.prompt,ratio:job.format==='9:16'?'720:1280':'1280:720',duration:5,seed:job.seed};}
export async function runRunway(job,bytes,save,{fetcher=fetch,sleep=ms=>new Promise(r=>setTimeout(r,ms)),key=process.env.RUNWAY_API_KEY}={}){
 const headers={'Authorization':`Bearer ${key}`,'X-Runway-Version':'2024-11-06','Content-Type':'application/json'};
 // A submission is never retried: a lost response may still incur a charge.
 const response=await fetcher('https://api.dev.runwayml.com/v1/image_to_video',{method:'POST',headers,body:JSON.stringify(runwayPayload(job,bytes)),signal:AbortSignal.timeout(60000)});
 if(!response.ok)throw new ApiError(502,`Runway rechazó la solicitud (${response.status}). Comprueba la cuenta antes de repetir.`);
 const submitted=await response.json();if(typeof submitted.id!=='string')throw new ApiError(502,'No se confirmó la tarea. Comprueba Runway antes de repetir.');
 job.externalId=submitted.id;await save(job);
 for(let i=0;i<240;i++){
  await sleep(5000);
  const response=await fetcher(`https://api.dev.runwayml.com/v1/tasks/${encodeURIComponent(job.externalId)}`,{headers,signal:AbortSignal.timeout(15000)});
  if(!response.ok)throw new ApiError(502,'No se pudo consultar Runway. No se repetirá la generación.');
  const task=await response.json();
  if(['FAILED','CANCELED','CANCELLED'].includes(task.status))throw new ApiError(502,'Runway no completó el clip. Consulta la tarea antes de repetir.');
  if(task.status!=='SUCCEEDED')continue;
  const url=new URL(task.output?.[0]);if(url.protocol!=='https:')throw new ApiError(502,'Salida de vídeo no válida.');
  const file=await fetcher(url,{signal:AbortSignal.timeout(60000)});if(!file.ok)throw new ApiError(502,'El clip se generó, pero no se pudo descargar.');
  const chunks=[];let size=0;for await(const chunk of file.body){size+=chunk.length;if(size>100*1024*1024)throw new ApiError(502,'El vídeo supera el límite de descarga.');chunks.push(chunk);}
  job.metadata={duration:5,seed:job.seed,model:job.model,externalId:job.externalId};return Buffer.concat(chunks);
 }
 throw new ApiError(504,'Tiempo de consulta agotado. Comprueba Runway antes de repetir.');
}
