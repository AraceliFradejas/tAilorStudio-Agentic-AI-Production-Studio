import {spawn,execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {mkdir,readFile,writeFile,rename,readdir,rm,chmod,stat} from 'node:fs/promises';
import {join} from 'node:path';
import {randomUUID,createHash} from 'node:crypto';
import {nativeRenderPlan} from '../studio/native-render-plan.js';
import {nativeArguments} from './native-render-ffmpeg.mjs';
import {imageFile} from './image-providers.mjs';
import {getVideoFile} from './video-provider.mjs';
import {ApiError} from './briefing-api.mjs';
const exec=promisify(execFile),uuid=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
export const MAX_NATIVE_UPLOAD=100*1024*1024;
export async function readNativeForm(req){
 if(!req.headers['content-type']?.startsWith('multipart/form-data;'))throw new ApiError(415,'Se requiere una carga de medios para el render.');
 const chunks=[];let size=0;for await(const chunk of req){size+=chunk.length;if(size>MAX_NATIVE_UPLOAD)throw new ApiError(413,'Los recursos del render superan 100 MB.');chunks.push(chunk);}
 try{return await new Request('http://localhost/render',{method:'POST',headers:{'Content-Type':req.headers['content-type']},body:Buffer.concat(chunks)}).formData();}catch{throw new ApiError(400,'La carga del render no es válida.');}
}
export async function probeNative(path,signal){
 const {stdout}=await exec('ffprobe',['-v','error','-max_alloc','67108864','-protocol_whitelist','file,pipe','-format_whitelist','image2,png_pipe,jpeg_pipe,webp_pipe,mov,mp3,wav,ogg,flac,matroska,webm,aac','-show_entries','format=duration:stream=codec_type,codec_name,width,height,nb_frames','-of','json',path],{signal,timeout:15000,maxBuffer:64000});return JSON.parse(stdout);
}
export async function encodeNative(plan,sources,audio,output,{signal,onProgress=()=>{}}={}){
 const {args,hasAudio}=nativeArguments(plan,sources,audio,output);
 await new Promise((resolve,reject)=>{
  const child=spawn('ffmpeg',args,{signal,timeout:600000,stdio:['ignore','pipe','pipe']});let buffer='';
  child.stderr.on('data',()=>{});child.stdout.on('data',data=>{buffer+=data.toString();const lines=buffer.split('\n');buffer=lines.pop().slice(-8000);for(const line of lines)if(line.startsWith('out_time_us=')){const seconds=Number(line.slice(12))/1000000;if(Number.isFinite(seconds))onProgress(Math.min(.99,seconds/plan.duration));}});
  child.on('error',reject);child.on('close',code=>code===0?resolve():reject(new ApiError(422,'El render local no pudo completarse.')));
 });
 const info=await probeNative(output,signal),video=info.streams?.find(s=>s.codec_type==='video'),audioStream=info.streams?.find(s=>s.codec_type==='audio');
 if(video?.codec_name!=='h264' || video.width!==plan.width || video.height!==plan.height || Number(video.nb_frames)!==plan.frames || Math.abs(Number(info.format?.duration)-plan.duration)>.15 || Boolean(audioStream)!==hasAudio || (audioStream && audioStream.codec_name!=='aac'))throw new ApiError(422,'No se pudo verificar el MP4 generado.');
}
export async function createNativeRenderer({directory,encode=encodeNative,probe=probeNative,readImage=imageFile,readVideo=getVideoFile}={}){
 await mkdir(directory,{recursive:true,mode:0o700});const queues=new Map();let active=null,closed=false;
 const persist=job=>{const payload=JSON.stringify(job),prior=queues.get(job.id) || Promise.resolve();const promise=prior.catch(()=>{}).then(async()=>{const temp=join(directory,job.id+'.tmp');await writeFile(temp,payload,{mode:0o600});await rename(temp,join(directory,job.id+'.json'));});queues.set(job.id,promise);return promise;};
 const get=async id=>{if(!uuid.test(id))throw new ApiError(400,'Render no válido.');try{const job=JSON.parse(await readFile(join(directory,id+'.json'),'utf8'));if(job.id!==id || !uuid.test(job.projectId) || typeof job.createdAt!=='string')throw new Error();return job;}catch{throw new ApiError(404,'Render no encontrado.');}};
 const names=(await readdir(directory)).filter(n=>uuid.test(n.slice(0,-5)) && n.endsWith('.json'));
 for(const name of names){try{const job=await get(name.slice(0,-5));if(['queued','running'].includes(job.state)){job.state='interrupted';job.message='El render se interrumpió. No se repite automáticamente.';await persist(job);await rm(join(directory,'inputs',job.id),{recursive:true,force:true});await rm(join(directory,job.id+'.tmp.mp4'),{force:true});await rm(join(directory,job.id+'.mp4'),{force:true});}}catch{}}
 const onExit=()=>active?.controller.abort();process.once('exit',onExit);
 async function materialize(form,plan,dir,signal){
  const sources=[],audio={};let bytesTotal=0;
  const write=async(name,value)=>{const bytes=typeof value?.arrayBuffer==='function'?Buffer.from(await value.arrayBuffer()):value;if(!Buffer.isBuffer(bytes))throw new ApiError(400,'Falta un archivo para el render.');bytesTotal+=bytes.length;if(bytes.length<1 || bytesTotal>200*1024*1024)throw new ApiError(413,'Los recursos del render superan el límite local.');const path=join(dir,name);await writeFile(path,bytes,{mode:0o600});return path;};
  for(let i=0;i<plan.scenes.length;i++){
   signal.throwIfAborted();const entry=plan.scenes[i],type=entry.videoId?'video':'image';
   const path=await write(`scene-${i}.bin`,type==='video'?await readVideo(entry.videoId):form.get(`scene-${i}`) || (entry.imageJob?await readImage(entry.imageJob):null));
   const info=await probe(path,signal),video=info.streams?.find(s=>s.codec_type==='video'),duration=Number(info.format?.duration);
   if(!video || video.width<1 || video.height<1 || video.width*video.height>16000000 || (type==='image' && !['png','mjpeg','webp'].includes(video.codec_name)) || (type==='video' && (!Number.isFinite(duration) || duration<=0 || duration>120)))throw new ApiError(422,'Un recurso visual no es compatible con el render HD.');
   const source={path,type,duration};if(type==='image'){source.path=join(dir,`scene-${i}.`+({png:'png',mjpeg:'jpg',webp:'webp'}[video.codec_name]));await rename(path,source.path);}
   if(form.get(`overlay-${i}`)){source.overlay=await write(`overlay-${i}.png`,form.get(`overlay-${i}`));const overlay=await probe(source.overlay,signal),stream=overlay.streams?.find(s=>s.codec_type==='video');if(stream?.codec_name!=='png' || stream.width!==plan.width || stream.height!==plan.height)throw new ApiError(422,'Los títulos no tienen las dimensiones del render.');}
   sources.push(source);
  }
  for(const kind of ['voice','music'])if(form.get(kind)){const path=await write(kind+'.bin',form.get(kind)),info=await probe(path,signal),duration=Number(info.format?.duration);if(!info.streams?.some(s=>s.codec_type==='audio') || !Number.isFinite(duration) || duration<=0)throw new ApiError(422,'Una pista de audio no es compatible con el render HD.');audio[kind]={path,duration};}
  return {sources,audio};
 }
 async function drive(job,plan,inputs,dir,controller){
  const partial=join(directory,job.id+'.tmp.mp4');
  try{job.state='running';job.message='Procesando MP4 HD en el servidor local…';await persist(job);let previous=0;
   await encode(plan,inputs.sources,inputs.audio,partial,{signal:controller.signal,onProgress:value=>{if(job.state!=='running' || value-previous<.02)return;previous=value;job.progress=value;persist(job).catch(()=>{});}});
   if(job.state==='cancelled')return;const info=await stat(partial);if(info.size<32 || info.size>=150*1024*1024)throw new ApiError(422,'El render supera el límite local de tamaño.');await chmod(partial,0o600);controller.signal.throwIfAborted();await rename(partial,join(directory,job.id+'.mp4'));controller.signal.throwIfAborted();job.state='completed';job.progress=1;job.message='MP4 HD listo para descargar.';
  }catch(error){if(job.state!=='cancelled'){job.state='failed';job.message=error.code==='ENOENT'?'El render HD requiere FFmpeg y FFprobe instalados.':error instanceof ApiError?error.message:'El render local no pudo completarse.';}}
  finally{job.finishedAt=new Date().toISOString();await persist(job).catch(()=>{});await rm(dir,{recursive:true,force:true});await rm(partial,{force:true});if(job.state!=='completed')await rm(join(directory,job.id+'.mp4'),{force:true});if(active?.job?.id===job.id)active=null;}
 }
 return {
  get,
  async list(projectId){if(!uuid.test(projectId))throw new ApiError(400,'Proyecto no válido.');const items=[];for(const name of await readdir(directory))if(name.endsWith('.json') && uuid.test(name.slice(0,-5))){try{const job=await get(name.slice(0,-5));if(job.projectId===projectId)items.push(job);}catch{}}return items.sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).slice(0,5);},
  async submit(form,{signal}={}){
   if(active || closed)throw new ApiError(409,'Hay otro render local en preparación.');const controller=new AbortController(),preparation=signal?AbortSignal.any([controller.signal,signal]):controller.signal;active={controller};let dir;
   try{
    const raw=form.get('manifest');if(typeof raw!=='string' || Buffer.byteLength(raw)>250000)throw new ApiError(400,'El manifiesto del render no es válido.');let manifest;try{manifest=JSON.parse(raw);}catch{throw new ApiError(400,'El manifiesto del render no es válido.');}
    if(!manifest || Object.keys(manifest).some(k=>!['project','showText'].includes(k)) || typeof manifest.showText!=='boolean' || !uuid.test(manifest.project?.id))throw new ApiError(400,'Revisa el proyecto y las opciones de render.');
    let plan;try{plan=nativeRenderPlan(manifest.project);}catch(error){throw new ApiError(400,error.message);}
    const allowed=new Set(['manifest','voice','music']);plan.scenes.forEach((s,i)=>{if(!s.videoId)allowed.add(`scene-${i}`);if(manifest.showText)allowed.add(`overlay-${i}`);});const seen=new Set();for(const key of form.keys()){if(!allowed.has(key) || seen.has(key))throw new ApiError(400,'La carga contiene archivos no admitidos.');seen.add(key);}
    if(manifest.showText && plan.scenes.some((_,i)=>!form.has(`overlay-${i}`)))throw new ApiError(400,'Faltan los títulos de una escena.');
    const files=await readdir(directory);if(files.filter(n=>n.endsWith('.json')).length>=200)throw new ApiError(409,'Se alcanzó el límite local de renders guardados.');let stored=0;for(const name of files)if(/^[0-9a-f-]{36}\.mp4$/.test(name))stored+=(await stat(join(directory,name))).size;if(stored+150*1024*1024>512*1024*1024)throw new ApiError(409,'Se alcanzó el límite de almacenamiento de renders.');
    const id=randomUUID();dir=join(directory,'inputs',id);await mkdir(dir,{recursive:true,mode:0o700});const inputs=await materialize(form,plan,dir,preparation);preparation.throwIfAborted();
    const job={id,projectId:manifest.project.id,name:manifest.project.name.slice(0,200),projectVersion:createHash('sha256').update(JSON.stringify(manifest.project)).digest('hex'),showText:manifest.showText,width:plan.width,height:plan.height,fps:plan.fps,duration:plan.duration,state:'queued',progress:0,createdAt:new Date().toISOString(),message:'Render registrado. Sin consumo de APIs.'};await persist(job);active.job=job;active.promise=drive(job,plan,inputs,dir,controller);return structuredClone(job);
   }catch(error){if(dir)await rm(dir,{recursive:true,force:true});active=null;if(signal?.aborted)throw new ApiError(499,'Preparación del render cancelada.');if(error.code==='ENOENT')throw new ApiError(503,'El render HD requiere FFmpeg y FFprobe instalados.');throw error;}
  },
  async cancel(id){if(active?.job?.id!==id || !['queued','running'].includes(active.job.state))throw new ApiError(409,'Este render no está activo.');active.job.state='cancelled';active.job.message='Render cancelado.';active.controller.abort();await persist(active.job);return get(id);},
  async fileInfo(id){const job=await get(id);if(job.state!=='completed')throw new ApiError(409,'El render no está listo.');const path=join(directory,id+'.mp4'),info=await stat(path);return {path,size:info.size};},
  async file(id){const job=await get(id);if(job.state!=='completed')throw new ApiError(409,'El render no está listo.');return readFile(join(directory,id+'.mp4'));},
  async idle(){if(active?.promise)await active.promise;},
  async close(){closed=true;active?.controller.abort();if(active?.promise)await active.promise;process.removeListener('exit',onExit);}
 };
}
