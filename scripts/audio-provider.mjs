import {randomUUID} from 'node:crypto';
import {mkdir,readdir,readFile,writeFile,rename} from 'node:fs/promises';
import {validateAudioInput,audioCents,audioPayload,VOICES,VOICE_MODEL,MUSIC_MODEL} from '../studio/audio-generation.js';
import {ApiError} from './briefing-api.mjs';
import {budgetCents,videoLimits} from './runway-video.mjs';
import {withRunwayReservation,runwaySpend} from './runway-ledger.mjs';
const root=new URL('../outputs/audio/',import.meta.url),uuid=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
const headers=key=>({Authorization:`Bearer ${key}`,'X-Runway-Version':'2024-11-06','Content-Type':'application/json'});
let active=false;
export async function audioStatus(){return {configured:!!process.env.RUNWAY_API_KEY,models:{voice:VOICE_MODEL,music:MUSIC_MODEL},voices:VOICES,limitCents:budgetCents(process.env.AUDIO_TOTAL_LIMIT_USD || '0'),projectLimitCents:budgetCents(process.env.AUDIO_PROJECT_LIMIT_USD || '0'),reservedCents:await runwaySpend(undefined,{audioOnly:true}),runwayReservedCents:await runwaySpend(),runwayLimitCents:videoLimits().total,bufferCents:2};}
async function save(job){await mkdir(root,{recursive:true});const tmp=new URL(`${job.id}.tmp`,root);await writeFile(tmp,JSON.stringify(job,null,2),{mode:0o600});await rename(tmp,new URL(`${job.id}.json`,root));}
export async function getAudioJob(id){if(!uuid.test(id))throw new ApiError(400,'Identificador de audio no válido.');try{return JSON.parse(await readFile(new URL(`${id}.json`,root),'utf8'));}catch{throw new ApiError(404,'No se encuentra el trabajo de audio.');}}
export async function getAudioFile(id){const job=await getAudioJob(id);if(job.state!=='completed' || !['mp3','wav'].includes(job.extension))throw new ApiError(409,'El audio aún no está listo.');return {bytes:await readFile(new URL(`${job.id}.${job.extension}`,root)),mime:job.extension==='wav'?'audio/wav':'audio/mpeg'};}
export function audioFormat(bytes){if(bytes.subarray(0,4).toString()==='RIFF' && bytes.subarray(8,12).toString()==='WAVE')return 'wav';if(bytes.subarray(0,3).toString()==='ID3' || (bytes[0]===255 && (bytes[1]&224)===224))return 'mp3';throw new ApiError(502,'El proveedor devolvió un formato de audio inesperado.');}
export async function runAudio(job,persist,{fetcher=fetch,sleep=ms=>new Promise(r=>setTimeout(r,ms)),key=process.env.RUNWAY_API_KEY}={}){
 // Never retry a submission: a timeout can still leave a billed remote task.
 const response=await fetcher(`https://api.dev.runwayml.com/v1/${job.kind==='voice'?'text_to_speech':'text_to_music'}`,{method:'POST',headers:headers(key),body:JSON.stringify(audioPayload(job)),signal:AbortSignal.timeout(60000)});
 if(!response.ok)throw new ApiError(502,`Runway rechazó el audio (HTTP ${response.status}). Comprueba la cuenta antes de repetir.`);
 const submitted=await response.json();if(!uuid.test(submitted.id || ''))throw new ApiError(502,'No se confirmó la tarea de audio. Comprueba Runway antes de repetir.');
 job.externalId=submitted.id;await persist(job);
 for(let i=0;i<180;i++){
  await sleep(5000);const response=await fetcher(`https://api.dev.runwayml.com/v1/tasks/${job.externalId}`,{headers:headers(key),signal:AbortSignal.timeout(15000)});
  if(!response.ok)throw new ApiError(502,'No se pudo consultar el audio. No se repetirá la generación.');
  const task=await response.json();if(['FAILED','CANCELED','CANCELLED'].includes(task.status))throw new ApiError(502,'Runway no completó el audio. Consulta la tarea antes de repetir.');
  if(task.status!=='SUCCEEDED')continue;
  const url=new URL(task.output?.[0]);if(url.protocol!=='https:' || url.username || url.password)throw new ApiError(502,'Salida de audio no válida.');
  const file=await fetcher(url,{signal:AbortSignal.timeout(60000)});if(!file.ok || !file.body)throw new ApiError(502,'El audio se generó, pero no se pudo descargar.');
  const chunks=[];let size=0;for await(const chunk of file.body){size+=chunk.length;if(size>20*1024*1024)throw new ApiError(502,'El audio supera el límite de descarga.');chunks.push(chunk);}
  const bytes=Buffer.concat(chunks);job.extension=audioFormat(bytes);return bytes;
 }
 throw new ApiError(504,'Tiempo de consulta de audio agotado. Comprueba Runway antes de repetir.');
}
export async function submitAudio(body){
 let input;try{input=validateAudioInput(body);}catch(error){throw new ApiError(400,error.message);}
 if(!process.env.RUNWAY_API_KEY)throw new ApiError(503,'Configura RUNWAY_API_KEY en .env y reinicia el servidor.');
 if(active)throw new ApiError(409,'Ya hay un audio en generación.');active=true;let job;
 try{
  await withRunwayReservation(async()=>{
   const cost=audioCents(input),reserved=cost+2,limits=videoLimits();
   const [audioTotal,audioProject,total,project]=await Promise.all([runwaySpend(undefined,{audioOnly:true}),runwaySpend(input.projectId,{audioOnly:true}),runwaySpend(),runwaySpend(input.projectId)]);
   if(audioTotal+reserved>budgetCents(process.env.AUDIO_TOTAL_LIMIT_USD || '0') || audioProject+reserved>budgetCents(process.env.AUDIO_PROJECT_LIMIT_USD || '0') || total+reserved>limits.total || project+reserved>limits.project)throw new ApiError(409,'El audio superaría el presupuesto configurado. No se ha enviado ninguna solicitud.');
   job={id:randomUUID(),...input,provider:'runway-audio',estimatedCents:cost,reservedCents:reserved,state:'queued',message:'Audio registrado.',createdAt:new Date().toISOString()};await save(job);
  });
  (async()=>{try{job.state='generating';job.message='Generando audio…';await save(job);const bytes=await runAudio(job,save);await writeFile(new URL(`${job.id}.${job.extension}`,root),bytes,{mode:0o600});job.state='completed';job.message='Audio listo para escuchar y revisar.';}
   catch(error){job.state='failed';job.message=error instanceof ApiError?error.message:'No se pudo confirmar el audio. Comprueba Runway antes de repetir.';}
   finally{job.finishedAt=new Date().toISOString();try{await save(job);}finally{active=false;}}
  })().catch(()=>{});return job;
 }catch(error){active=false;throw error;}
}
export async function recoverAudioJobs(){await mkdir(root,{recursive:true});for(const file of await readdir(root)){if(!/^[0-9a-f-]{36}\.json$/.test(file))continue;const job=JSON.parse(await readFile(new URL(file,root),'utf8'));if(['queued','generating'].includes(job.state)){job.state='interrupted';job.message='Se reinició el servidor. Comprueba la tarea de audio en Runway antes de repetir.';await save(job);}}}
