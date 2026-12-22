import {generationAttribution} from '../studio/generation-attribution.js';
import {spawn} from 'node:child_process';
import {budgetCents} from './runway-video.mjs';
import {randomUUID,randomInt} from 'node:crypto';
import {readFile,mkdir,writeFile,rename,readdir} from 'node:fs/promises';
import {ApiError} from './briefing-api.mjs';
export const outputRoot=new URL('../outputs/images/',import.meta.url);
const comfyBase='http://127.0.0.1:8188';
const idPattern=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const pngHeader=Buffer.from([137,80,78,71,13,10,26,10]);
export async function inspectProviders(fetcher=fetch,env=process.env) {
  const apiReady=Boolean(env.OPENAI_API_KEY && env.IMAGE_API_MODEL);
  let checkpoints=[];
  try {if(env.ENABLE_LOCAL_GENERATION==='true'){const response=await fetcher(`${comfyBase}/object_info/CheckpointLoaderSimple`,{signal:AbortSignal.timeout(2000)});if(response.ok){const data=await response.json();checkpoints=data.CheckpointLoaderSimple?.input?.required?.ckpt_name?.[0] || [];}}}
  catch{}
  return {budget:{limitCents:budgetCents(env.IMAGE_TOTAL_LIMIT_USD || '0'),reservationCents:50},gemini:{ready:!!(env.GEMINI_API_KEY && env.GEMINI_IMAGE_MODEL),model:env.GEMINI_IMAGE_MODEL || '',message:'Gemini genera una imagen a 1K. La disponibilidad y cuota se verifican al enviar.'},api:{ready:apiReady,model:env.IMAGE_API_MODEL || '',message:apiReady?'API configurada. Generación facturable; requiere autorización en la app.':'Configura OPENAI_API_KEY e IMAGE_API_MODEL en .env y reinicia el servidor.'},local:{ready:checkpoints.some(v=>typeof v==='string' && !/^svd(?:[_-].*)?\.safetensors$/i.test(v)),models:checkpoints.filter(v=>typeof v==='string' && !/^svd(?:[_-].*)?\.safetensors$/i.test(v)).slice(0,100),message:checkpoints.length?'ComfyUI conectado. Usa un checkpoint compatible con Stable Diffusion / SDXL.':'Generación local retirada del flujo activo.'}};
}
export function validateGeneration(body) {
  if(!body || !['api','gemini','local'].includes(body.provider) || typeof body.prompt!=='string' || body.prompt.trim().length<20 || body.prompt.length>6000 || typeof body.avoid!=='string' || body.avoid.length>6000 || !['16:9','9:16'].includes(body.format))throw new ApiError(400,'Revisa el prompt, formato y proveedor de imagen.');
  if(body.provider!=='local' && body.approvePaid!==true)throw new ApiError(403,'Autoriza esta generación facturable antes de enviarla.');
  let attribution;try{attribution=generationAttribution(body.attribution,{sceneRequired:true});}catch(error){throw new ApiError(400,error.message);}
  return {...attribution,provider:body.provider,prompt:body.prompt,avoid:body.avoid,format:body.format,checkpoint:typeof body.checkpoint==='string'?body.checkpoint:''};
}
export function buildComfyWorkflow(input,checkpoint,seed=randomInt(0,2147483647)) {
  const [width,height]=input.format==='16:9'?[1024,576]:[576,1024];
  return {
    '1':{class_type:'CheckpointLoaderSimple',inputs:{ckpt_name:checkpoint}},
    '2':{class_type:'CLIPTextEncode',inputs:{text:input.prompt,clip:['1',1]}},
    '3':{class_type:'CLIPTextEncode',inputs:{text:input.avoid,clip:['1',1]}},
    '4':{class_type:'EmptyLatentImage',inputs:{width,height,batch_size:1}},
    '5':{class_type:'KSampler',inputs:{seed,steps:24,cfg:6,sampler_name:'euler',scheduler:'normal',denoise:1,model:['1',0],positive:['2',0],negative:['3',0],latent_image:['4',0]}},
    '6':{class_type:'VAEDecode',inputs:{samples:['5',0],vae:['1',2]}},
    '7':{class_type:'SaveImage',inputs:{filename_prefix:'tAilorStudio',images:['6',0]}}
  };
}
export async function generateOpenAI(input,fetcher=fetch,env=process.env) {
  if(!env.OPENAI_API_KEY || !env.IMAGE_API_MODEL)throw new ApiError(503,'La API de imágenes no está configurada.');
  const response=await fetcher('https://api.openai.com/v1/images/generations',{method:'POST',headers:{Authorization:`Bearer ${env.OPENAI_API_KEY}`,'Content-Type':'application/json'},signal:AbortSignal.timeout(180000),body:JSON.stringify({model:env.IMAGE_API_MODEL,prompt:`${input.prompt}\n\nEvitar: ${input.avoid}`,n:1,size:input.format==='16:9'?'1536x1024':'1024x1536',quality:'low',output_format:'png'})});
  if(!response.ok)throw new ApiError(502,response.status===401?'La API ha rechazado la clave configurada.':response.status===429?'La API ha rechazado la solicitud por cuota o límite.':'El proveedor no ha completado la generación. Revisa modelo, acceso y configuración.');
  const result=await response.json();const data=result.data?.[0]?.b64_json;
  if(typeof data!=='string' || data.length>22000000)throw new ApiError(502,'El proveedor no devolvió una imagen válida.');
  return {bytes:Buffer.from(data,'base64'),metadata:{model:env.IMAGE_API_MODEL,quality:'low',size:input.format==='16:9'?'1536x1024':'1024x1536',usage:result.usage || null}};
}
export async function generateComfy(input,onProgress,fetcher=fetch,sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms))) {
  const providers=await inspectProviders(fetcher,{ENABLE_LOCAL_GENERATION:'true'});
  if(!providers.local.ready || !providers.local.models.includes(input.checkpoint))throw new ApiError(503,'Selecciona un checkpoint compatible instalado en ComfyUI.');
  const seed=randomInt(0,2147483647),workflow=buildComfyWorkflow(input,input.checkpoint,seed);
  const response=await fetcher(`${comfyBase}/prompt`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt:workflow,client_id:randomUUID()}),signal:AbortSignal.timeout(10000)});
  if(!response.ok)throw new ApiError(502,'ComfyUI rechazó el flujo. Comprueba que el checkpoint es compatible con los nodos estándar de SD / SDXL.');
  const submitted=await response.json();if(typeof submitted.prompt_id!=='string')throw new ApiError(502,'ComfyUI no devolvió un identificador de trabajo.');
  await onProgress({externalId:submitted.prompt_id,seed,checkpoint:input.checkpoint});
  const until=Date.now()+10*60*1000;
  while(Date.now()<until){
    await sleep(2000);
    const history=await fetcher(`${comfyBase}/history/${encodeURIComponent(submitted.prompt_id)}`,{signal:AbortSignal.timeout(10000)});
    if(!history.ok)throw new ApiError(502,'No se pudo consultar el trabajo de ComfyUI.');
    const data=(await history.json())[submitted.prompt_id];if(!data)continue;
    if(data.status?.status_str==='error')throw new ApiError(502,'ComfyUI no pudo ejecutar el modelo. Revisa memoria disponible y compatibilidad del checkpoint.');
    const image=data.outputs?.['7']?.images?.[0];if(!image){if(data.status?.completed)throw new ApiError(502,'ComfyUI terminó sin una imagen.');continue;}
    const query=new URLSearchParams({filename:image.filename,subfolder:image.subfolder || '',type:image.type || 'output'});
    const file=await fetcher(`${comfyBase}/view?${query}`,{signal:AbortSignal.timeout(30000)});if(!file.ok)throw new ApiError(502,'No se pudo recuperar la imagen de ComfyUI.');
    return {bytes:Buffer.from(await file.arrayBuffer()),metadata:{checkpoint:input.checkpoint,seed,externalId:submitted.prompt_id,width:input.format==='16:9'?1024:576,height:input.format==='16:9'?576:1024}};
  }
  throw new ApiError(504,'Se agotó el tiempo de consulta. El trabajo puede seguir en ComfyUI; compruébalo antes de generar otra vez.');
}
async function persistJob(job) {await mkdir(outputRoot,{recursive:true});const path=new URL(`${job.id}.json`,outputRoot),tmp=new URL(`${job.id}.tmp`,outputRoot);await writeFile(tmp,JSON.stringify(job,null,2));await rename(tmp,path);}
export async function getImageJob(id) {
  if(!idPattern.test(id))throw new ApiError(400,'Identificador de trabajo no válido.');
  try {const job=JSON.parse(await readFile(new URL(`${id}.json`,outputRoot),'utf8'));return job;}catch{throw new ApiError(404,'No se encuentra el trabajo de imagen.');}
}
export async function imageFile(id) {const job=await getImageJob(id);if(job.state!=='completed')throw new ApiError(409,'La imagen aún no está lista.');return readFile(new URL(`${id}.png`,outputRoot));}
let active=false;
export async function imageReservedCents(){
 await mkdir(outputRoot,{recursive:true});let total=0;
 for(const name of await readdir(outputRoot)){if(name.endsWith('.json')){const job=JSON.parse(await readFile(new URL(name,outputRoot),'utf8'));total+=job.reservedCents || 0;}}
 return total;
}
export async function submitImageJob(body) {
 const input=validateGeneration(body);
 if(input.provider==='local' && process.env.ENABLE_LOCAL_GENERATION!=='true')throw new ApiError(410,'La generación local está desactivada. Elige OpenAI o Gemini.');
 if(active)throw new ApiError(409,'Ya hay una imagen en generación. Espera a que termine.');
 active=true;
 try{
  const providers=await inspectProviders();if(!providers[input.provider].ready)throw new ApiError(503,providers[input.provider].message);
  if(input.provider==='local' && !providers.local.models.includes(input.checkpoint))throw new ApiError(400,'Selecciona un checkpoint de la lista.');
  const reservedCents=input.provider==='local'?0:50,total=await imageReservedCents(),limit=budgetCents(process.env.IMAGE_TOTAL_LIMIT_USD || '0');
  if(reservedCents && total+reservedCents>limit)throw new ApiError(409,'Se superaría el presupuesto total de imágenes en .env. No se ha enviado la solicitud.');
  const job={id:randomUUID(),state:'queued',createdAt:new Date().toISOString(),...input,reservedCents,totalReservedCents:total+reservedCents,approval:input.provider!=='local'?'paid-generation-approved-by-user':'local-generation',message:'Trabajo registrado.'};
  await persistJob(job);executeImageJob(job).catch(()=>{});return job;
 }catch(error){active=false;throw error;}
}
async function executeImageJob(job) {
  try {
    job.state='generating';job.message='Generando imagen…';await persistJob(job);
    const result=job.provider==='api'?await generateOpenAI(job):job.provider==='gemini'?await generateGemini(job):await generateComfy(job,async metadata=>{job.metadata=metadata;job.message='ComfyUI está procesando la escena…';await persistJob(job);});
    job.metadata=result.metadata;await persistJob(job);
    if(result.mimeType==='image/jpeg'){await writeFile(new URL(`${job.id}.source.jpeg`,outputRoot),result.bytes);result.bytes=await normalizeImage(result.bytes);}
    if(result.bytes.length>15*1024*1024 || !result.bytes.subarray(0,8).equals(pngHeader))throw new ApiError(502,'El generador no devolvió un PNG compatible de hasta 15 MB.');
    await writeFile(new URL(`${job.id}.png`,outputRoot),result.bytes);job.metadata=result.metadata;job.state='completed';job.message='Imagen lista para revisar.';
  }catch(error){job.state='failed';job.message=error instanceof ApiError?error.message:'No se pudo confirmar el resultado. No se reintentará automáticamente; revisa el proveedor antes de repetir.';}
  finally {job.finishedAt=new Date().toISOString();try{await persistJob(job);}finally{active=false;}}
}

export async function recoverImageJobs() {
  await mkdir(outputRoot,{recursive:true});
  for(const name of await readdir(outputRoot)){
    if(!name.endsWith('.json'))continue;
    try{const job=JSON.parse(await readFile(new URL(name,outputRoot),'utf8'));if(['queued','generating'].includes(job.state)){job.state='interrupted';job.message='El servidor se reinició durante este trabajo. No se reenviará automáticamente. Revisa el proveedor antes de repetir.';await persistJob(job);}}catch{}
  }
}

export async function generateGemini(input,fetcher=fetch,env=process.env){
 if(!env.GEMINI_API_KEY || !/^gemini-[a-z0-9.-]+$/.test(env.GEMINI_IMAGE_MODEL || ''))throw new ApiError(503,'Configura GEMINI_API_KEY y GEMINI_IMAGE_MODEL.');
 const response=await fetcher(`https://generativelanguage.googleapis.com/v1beta/models/${env.GEMINI_IMAGE_MODEL}:generateContent`,{method:'POST',headers:{'x-goog-api-key':env.GEMINI_API_KEY,'Content-Type':'application/json'},signal:AbortSignal.timeout(180000),body:JSON.stringify({contents:[{role:'user',parts:[{text:`${input.prompt}\n\nEvitar: ${input.avoid}`}]}],generationConfig:{candidateCount:1,responseModalities:['IMAGE'],thinkingConfig:{thinkingLevel:'minimal'},imageConfig:{aspectRatio:input.format,imageSize:'1K'}}})});
 if(!response.ok)throw new ApiError(502,`Gemini rechazó la generación (HTTP ${response.status}). Comprueba modelo, acceso y cuota antes de repetir.`);
 const result=await response.json(),part=result.candidates?.[0]?.content?.parts?.find(p=>['image/png','image/jpeg'].includes(p.inlineData?.mimeType));
 if(typeof part?.inlineData?.data!=='string' || part.inlineData.data.length>22000000)throw new ApiError(502,'Gemini no devolvió una imagen compatible. No se repetirá automáticamente.');
 return {bytes:Buffer.from(part.inlineData.data,'base64'),mimeType:part.inlineData.mimeType,metadata:{model:env.GEMINI_IMAGE_MODEL,size:'1K',format:input.format,usage:result.usageMetadata || null}};
}

export function normalizeImage(bytes){
 if(bytes.subarray(0,8).equals(pngHeader))return Promise.resolve(bytes);
 if(bytes[0]!==255 || bytes[1]!==216 || bytes.length>15*1024*1024)throw new ApiError(502,'Formato de imagen de origen no compatible.');
 return new Promise((resolve,reject)=>{
  const child=spawn('ffmpeg',['-hide_banner','-loglevel','error','-i','pipe:0','-frames:v','1','-f','image2pipe','-c:v','png','pipe:1'],{stdio:['pipe','pipe','ignore']});let size=0;const chunks=[];
  child.stdout.on('data',chunk=>{size+=chunk.length;if(size>15*1024*1024)child.kill();else chunks.push(chunk);});
  child.on('error',()=>reject(new ApiError(503,'No se pudo convertir el JPEG. El original se conserva en resultados.')));
  child.stdin.on('error',()=>{});child.on('close',code=>code===0?resolve(Buffer.concat(chunks)):reject(new ApiError(502,'No se pudo importar el JPEG. El original se conserva sin volver a generar.')));child.stdin.end(bytes);
 });
}
