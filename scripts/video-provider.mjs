import {generationAttribution} from '../studio/generation-attribution.js';
import {withRunwayReservation,runwaySpend} from './runway-ledger.mjs';
import {comparisonCents,videoLimits,validateComparison,runRunway} from './runway-video.mjs';
import {randomUUID,randomInt} from 'node:crypto';
import {readFile,mkdir,writeFile,rename,readdir} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {ApiError} from './briefing-api.mjs';
import {imageFile} from './image-providers.mjs';
const base='http://127.0.0.1:8188';
export const videoRoot=new URL('../outputs/videos/',import.meta.url);
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
export async function inspectVideoProvider(fetcher=fetch,env=process.env) {
  const runway={ready:!!process.env.RUNWAY_API_KEY,comparisonCents,projectLimitCents:videoLimits().project,totalLimitCents:videoLimits().total,message:process.env.RUNWAY_API_KEY?'Runway configurado; disponibilidad y saldo se comprobarán al enviar.':'Falta configurar RUNWAY_API_KEY en .env.'};
  if(env.ENABLE_LOCAL_GENERATION!=='true')return {runway,ready:false,models:[],message:'El motor de vídeo local está desactivado.'};
  try {const response=await fetcher(`${base}/object_info/ImageOnlyCheckpointLoader`,{signal:AbortSignal.timeout(2500)});if(!response.ok)throw new Error();const data=await response.json();const models=(data.ImageOnlyCheckpointLoader?.input?.required?.ckpt_name?.[0] || []).filter(name=>/^svd(?:[_-].*)?\.safetensors$/i.test(name));return {runway,ready:models.length>0,models,message:models.length?'Stable Video Diffusion local disponible.':'Falta el checkpoint svd.safetensors en ComfyUI.'};}
  catch {return {runway,ready:false,models:[],message:'No se pudo conectar con ComfyUI.'};}
}
export function validateVideoRequest(body) {
  if(!body || !uuid.test(body.sourceImageJobId || '') || !['sutil','moderado'].includes(body.motion) || !['16:9','9:16'].includes(body.format))throw new ApiError(400,'Selecciona una imagen generada y una intensidad de movimiento válida.');
  let attribution;try{attribution=generationAttribution(body.attribution,{sceneRequired:true});}catch(error){throw new ApiError(400,error.message);}
  return {...attribution,sourceImageJobId:body.sourceImageJobId,motion:body.motion,format:body.format};
}
export function buildVideoWorkflow(imageName,checkpoint,motion='sutil',seed=42,format='16:9') {
  const [width,height]=format==='16:9'?[768,432]:[432,768];
  return {
    '1':{class_type:'ImageOnlyCheckpointLoader',inputs:{ckpt_name:checkpoint}},
    '2':{class_type:'LoadImage',inputs:{image:imageName}},
    '3':{class_type:'SVD_img2vid_Conditioning',inputs:{clip_vision:['1',1],init_image:['2',0],vae:['1',2],width,height,video_frames:14,motion_bucket_id:motion==='sutil'?60:110,fps:6,augmentation_level:0}},
    '4':{class_type:'VideoLinearCFGGuidance',inputs:{model:['1',0],min_cfg:1}},
    '5':{class_type:'KSampler',inputs:{seed,steps:20,cfg:2.5,sampler_name:'euler',scheduler:'karras',denoise:1,model:['4',0],positive:['3',0],negative:['3',1],latent_image:['3',2]}},
    '6':{class_type:'VAEDecodeTiled',inputs:{samples:['5',0],vae:['1',2],tile_size:256,overlap:64,temporal_size:8,temporal_overlap:4}},
    '7':{class_type:'SaveImage',inputs:{filename_prefix:'tAilorStudio_motion',images:['6',0]}}
  };
}
async function save(job) {await mkdir(videoRoot,{recursive:true});const tmp=new URL(`${job.id}.tmp`,videoRoot);await writeFile(tmp,JSON.stringify(job,null,2));await rename(tmp,new URL(`${job.id}.json`,videoRoot));}
export async function getVideoJob(id) {if(!uuid.test(id))throw new ApiError(400,'Identificador de vídeo no válido.');try{return JSON.parse(await readFile(new URL(`${id}.json`,videoRoot),'utf8'));}catch{throw new ApiError(404,'No se encuentra el trabajo de vídeo.');}}
export async function getVideoFile(id) {const job=await getVideoJob(id);if(job.state!=='completed')throw new ApiError(409,'El clip aún no está listo.');return readFile(new URL(`${id}.mp4`,videoRoot));}
function encodeFrames(dir,output) {
  return new Promise((resolve,reject)=>{
    const child=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-framerate','6','-i',`${dir}/frame-%03d.png`,'-an','-c:v','libx264','-preset','fast','-crf','20','-pix_fmt','yuv420p','-movflags','+faststart',output],{stdio:['ignore','ignore','pipe']});
    let error='';child.stderr.on('data',data=>{error+=data.toString().slice(0,2000);});child.on('error',()=>reject(new ApiError(503,'FFmpeg no está disponible para codificar el clip.')));child.on('exit',code=>code===0?resolve():reject(new ApiError(502,'No se pudo codificar el clip de vídeo.')));
  });
}
export async function runVideoJob(job,{fetcher=fetch,sleep=ms=>new Promise(r=>setTimeout(r,ms)),encoder=encodeFrames}={}) {
  const source=await imageFile(job.sourceImageJobId),status=await inspectVideoProvider(fetcher);
  if(!status.ready)throw new ApiError(503,status.message);
  const form=new FormData();form.append('image',new Blob([source],{type:'image/png'}),`tailorstudio-${job.id}.png`);form.append('type','input');form.append('overwrite','false');
  const upload=await fetcher(`${base}/upload/image`,{method:'POST',body:form,signal:AbortSignal.timeout(30000)});if(!upload.ok)throw new ApiError(502,'ComfyUI no pudo recibir la imagen de origen.');
  const uploaded=await upload.json(),name=uploaded.subfolder?`${uploaded.subfolder}/${uploaded.name}`:uploaded.name;if(typeof name!=='string')throw new ApiError(502,'No se confirmó la imagen de origen.');
  const seed=randomInt(0,2147483647),checkpoint=status.models[0];
  const response=await fetcher(`${base}/prompt`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt:buildVideoWorkflow(name,checkpoint,job.motion,seed,job.format),client_id:randomUUID()}),signal:AbortSignal.timeout(10000)});
  if(!response.ok)throw new ApiError(502,'ComfyUI rechazó el flujo de animación.');const submitted=await response.json();if(!submitted.prompt_id)throw new ApiError(502,'No se confirmó el trabajo de animación.');
  job.metadata={externalId:submitted.prompt_id,seed,checkpoint,frames:14,fps:6};job.message='Generando movimiento en las personas…';await save(job);
  const end=Date.now()+20*60*1000;
  while(Date.now()<end){await sleep(2500);const response=await fetcher(`${base}/history/${encodeURIComponent(submitted.prompt_id)}`,{signal:AbortSignal.timeout(10000)});if(!response.ok)throw new ApiError(502,'No se pudo consultar la animación.');const result=(await response.json())[submitted.prompt_id];if(!result)continue;if(result.status?.status_str==='error')throw new ApiError(502,'El modelo de vídeo falló. Revisa memoria disponible y el registro de ComfyUI.');const images=result.outputs?.['7']?.images;if(!images?.length)continue;if(images.length!==14)throw new ApiError(502,'La animación no devolvió los 14 fotogramas esperados.');
    job.message='Codificando el clip MP4…';await save(job);const dir=new URL(`${job.id}/`,videoRoot);await mkdir(dir,{recursive:true});
    for(let i=0;i<images.length;i++){const image=images[i],query=new URLSearchParams({filename:image.filename,subfolder:image.subfolder || '',type:image.type || 'output'});const res=await fetcher(`${base}/view?${query}`,{signal:AbortSignal.timeout(30000)});if(!res.ok)throw new ApiError(502,'No se pudo recuperar un fotograma.');const bytes=Buffer.from(await res.arrayBuffer());if(bytes.length>15*1024*1024)throw new ApiError(502,'Fotograma demasiado grande.');await writeFile(new URL(`frame-${String(i).padStart(3,'0')}.png`,dir),bytes);}
    await encoder(fileURLToPath(dir),fileURLToPath(new URL(`${job.id}.mp4`,videoRoot)));job.metadata={...job.metadata,duration:14/6,width:job.format==='16:9'?768:432,height:job.format==='16:9'?432:768};return;
  }
  throw new ApiError(504,'Se agotó el tiempo de consulta. La animación puede seguir en ComfyUI; compruébalo antes de repetir.');
}
let active=false;
export async function submitVideoJob(body) {
  const input=validateVideoRequest(body);if(process.env.ENABLE_LOCAL_GENERATION!=='true')throw new ApiError(410,'La animación local está desactivada.');if(active)throw new ApiError(409,'Ya hay una animación en generación.');await imageFile(input.sourceImageJobId);const status=await inspectVideoProvider();if(!status.ready)throw new ApiError(503,status.message);
  const job={id:randomUUID(),...input,provider:'comfy-local',reservedCents:0,state:'queued',message:'Animación registrada.',createdAt:new Date().toISOString()};active=true;try{await save(job);}catch(error){active=false;throw error;}
  (async()=>{try{job.state='generating';await save(job);await runVideoJob(job);job.state='completed';job.message='Clip listo para revisar.';}catch(error){job.state='failed';job.message=error instanceof ApiError?error.message:'No se pudo confirmar la animación. No se repetirá automáticamente.';}finally{job.finishedAt=new Date().toISOString();try{await save(job);}finally{active=false;}}})().catch(()=>{});return job;
}
export async function recoverVideoJobs(){await mkdir(videoRoot,{recursive:true});for(const file of await readdir(videoRoot)){if(!file.endsWith('.json'))continue;try{const job=JSON.parse(await readFile(new URL(file,videoRoot),'utf8'));if(['queued','generating'].includes(job.state)){job.state='interrupted';job.message='Se reinició el servidor. Comprueba ComfyUI antes de repetir.';await save(job);}}catch{}}}

export async function projectVideoSpend(projectId){return runwaySpend(projectId);}
export async function submitComparison(body){
 const input=validateComparison(body);
 if(!uuid.test(body.sourceImageJobId || ''))throw new ApiError(400,'Selecciona una imagen generada.');
 if(active)throw new ApiError(409,'Ya hay una animación en generación.');
 if(!process.env.RUNWAY_API_KEY)throw new ApiError(503,'Configura RUNWAY_API_KEY en .env y reinicia el servidor.');
 // Reserve synchronously before any await, including reads of the cost ledger.
 active=true;
 let job;
 try{
  const bytes=await imageFile(body.sourceImageJobId);if(bytes.length>3*1024*1024)throw new ApiError(400,'La imagen es demasiado grande para esta comparación (máximo 3 MB).');
  await withRunwayReservation(async()=>{
  const spent=await projectVideoSpend(input.projectId),total=await projectVideoSpend(),limits=videoLimits();if(spent+comparisonCents>limits.project || total+comparisonCents>limits.total)throw new ApiError(409,'La comparación superaría el límite de presupuesto configurado en .env. No se ha enviado ninguna solicitud.');
  job={id:randomUUID(),...input,sourceImageJobId:body.sourceImageJobId,provider:'runway-comparison',reservedCents:comparisonCents,projectReservedCents:spent+comparisonCents,seed:randomInt(0,2147483647),state:'queued',message:'Comparación registrada: 0,85 USD estimados.',createdAt:new Date().toISOString(),variants:[]};await save(job);
  });
  (async()=>{
   try{
    job.state='generating';await save(job);
    for(const [model,estimatedCents] of [['gen4_turbo',25],['gen4.5',60]]){
     const candidate={id:randomUUID(),provider:'runway',model,estimatedCents,prompt:job.prompt,format:job.format,seed:job.seed,state:'generating',createdAt:new Date().toISOString()};
     job.variants.push(candidate);job.message=`Generando ${model}…`;await save(candidate);await save(job);
     try{const bytesOut=await runRunway(candidate,bytes,save);await writeFile(new URL(`${candidate.id}.mp4`,videoRoot),bytesOut);candidate.state='completed';candidate.message='Clip listo para revisar.';}
     catch(error){candidate.state='failed';candidate.message=error instanceof ApiError?error.message:'No se pudo confirmar el resultado. Comprueba Runway antes de repetir.';}
     candidate.finishedAt=new Date().toISOString();await save(candidate);await save(job);
     // Stop on any ambiguous or rejected task instead of making another charge.
     if(candidate.state!=='completed')break;
    }
    job.state=job.variants.length===2 && job.variants.every(v=>v.state==='completed')?'completed':'failed';job.message=job.state==='completed'?'Compara rostros, gestos y fluidez. Elige el plano que quieras conservar.':'Comparación incompleta. Se conservan los clips disponibles; no hay reintentos automáticos.';
   }catch{job.state='failed';job.message='Comparación interrumpida. Comprueba Runway antes de repetir.';}
   finally{job.finishedAt=new Date().toISOString();try{await save(job);}finally{active=false;}}
  })().catch(()=>{});
  return job;
 }catch(error){active=false;throw error;}
}
