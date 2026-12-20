import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {mkdtemp,writeFile,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {ApiError} from './briefing-api.mjs';
const run=promisify(execFile);
export const MAX_EXPORT_BYTES=100*1024*1024;
let converting=false;
export function validateWebm(bytes){
 if(!Buffer.isBuffer(bytes) || bytes.length<32 || bytes.length>MAX_EXPORT_BYTES)throw new ApiError(413,'El borrador debe ocupar entre 32 bytes y 100 MB.');
 if(!bytes.subarray(0,4).equals(Buffer.from([0x1a,0x45,0xdf,0xa3])))throw new ApiError(415,'Se requiere un borrador WebM.');
}
export function validateProbe(probe){
 const streams=probe.streams || [],video=streams.filter(s=>s.codec_type==='video'),audio=streams.filter(s=>s.codec_type==='audio');
 if(!probe.format?.format_name?.includes('webm') || video.length!==1 || audio.length>1 || streams.length!==video.length+audio.length)throw new ApiError(422,'El WebM contiene pistas no admitidas.');
 if(!['vp8','vp9'].includes(video[0].codec_name) || audio.some(s=>s.codec_name!=='opus'))throw new ApiError(422,'El WebM contiene pistas no admitidas.');
 const {width,height}=video[0];
 if(!Number.isInteger(width) || !Number.isInteger(height) || width<2 || height<2 || width>1280 || height>1280 || width*height>1280*720 || width%2 || height%2)throw new ApiError(422,'El borrador supera las dimensiones admitidas de 720p.');
 const packets=probe.packets || [];if(packets.length>15000)throw new ApiError(422,'El WebM contiene demasiados paquetes.');
 const times=packets.map(p=>({start:Number(p.pts_time),duration:Number(p.duration_time || 0)}));
 if(!times.length || times.some(p=>!Number.isFinite(p.start) || !Number.isFinite(p.duration) || p.start<-.5 || p.duration<0))throw new ApiError(422,'No se pudo verificar la duración del borrador.');
 const start=Math.min(...times.map(p=>p.start)),end=Math.max(...times.map(p=>p.start+p.duration));
 if(end-start>.05 && end-start<=120.5)return {width,height,duration:end-start,audio:audio.length===1};
 throw new ApiError(422,'La conversión admite hasta 120 segundos de vídeo.');
}
export function mp4Arguments(input,output){
 return ['-hide_banner','-loglevel','error','-nostdin','-y','-threads','2','-max_alloc','67108864','-protocol_whitelist','file,pipe','-f','matroska','-i',input,
  '-map','0:v:0','-map','0:a:0?','-map_metadata','-1','-t','120','-vf','fps=24,format=yuv420p','-filter_threads','1','-c:v','libx264','-threads','2','-preset','fast','-crf','18','-c:a','aac','-b:a','160k','-movflags','+faststart','-fs',String(MAX_EXPORT_BYTES),output];
}
export async function convertWebm(bytes,{signal}={}){
 validateWebm(bytes);let directory;
 try{
  directory=await mkdtemp(join(tmpdir(),'tailorstudio-export-'));const input=join(directory,'draft.webm'),output=join(directory,'draft.mp4');
  await writeFile(input,bytes,{mode:0o600});
  const {stdout}=await run('ffprobe',['-v','error','-max_alloc','67108864','-protocol_whitelist','file,pipe','-f','matroska','-show_packets','-show_entries','format=format_name:stream=codec_type,codec_name,width,height:packet=pts_time,duration_time','-of','json',input],{signal,timeout:15000,maxBuffer:4*1024*1024});
  const expected=validateProbe(JSON.parse(stdout));
  await run('ffmpeg',mp4Arguments(input,output),{signal,timeout:120000,maxBuffer:512*1024});
  const mp4=await readFile(output);if(mp4.length<32 || mp4.length>=MAX_EXPORT_BYTES)throw new ApiError(422,'No se pudo completar un MP4 dentro del límite de tamaño.');
  const inspected=await run('ffprobe',['-v','error','-show_entries','stream=codec_type,codec_name,width,height:format=duration','-of','json',output],{signal,timeout:10000,maxBuffer:64000});
  const result=JSON.parse(inspected.stdout),duration=Number(result.format?.duration),video=result.streams?.find(s=>s.codec_type==='video'),audio=result.streams?.find(s=>s.codec_type==='audio');
  if(!Number.isFinite(duration) || Math.abs(duration-expected.duration)>.5 || video?.codec_name!=='h264' || video.width!==expected.width || video.height!==expected.height || Boolean(audio)!==expected.audio || (audio && audio.codec_name!=='aac'))throw new ApiError(422,'La conversión no conservó la duración o las pistas del borrador.');
  return mp4;
 }catch(error){
  if(signal?.aborted || error.name==='AbortError')throw new ApiError(499,'Conversión cancelada.');
  if(error instanceof ApiError)throw error;
  if(error.code==='ENOENT')throw new ApiError(503,'La conversión a MP4 requiere FFmpeg y FFprobe instalados en este equipo.');
  throw new ApiError(422,'No se pudo convertir el borrador a MP4. Conserva el WebM y revisa el archivo.');
 }finally{if(directory)await rm(directory,{recursive:true,force:true});}
}
export async function serveMp4(req,res){
 if(converting)throw new ApiError(409,'Ya hay una conversión a MP4 en curso.');
 if(req.headers['content-type']?.split(';')[0]!=='video/webm')throw new ApiError(415,'Se requiere un borrador WebM.');
 if(Number(req.headers['content-length'] || 0)>MAX_EXPORT_BYTES)throw new ApiError(413,'El borrador debe ocupar entre 32 bytes y 100 MB.');
 converting=true;const controller=new AbortController();
 const disconnected=()=>{if(!res.writableEnded)controller.abort();};req.on('aborted',disconnected);res.on('close',disconnected);
 try{
  const chunks=[];let size=0;
  for await(const chunk of req){size+=chunk.length;if(size>MAX_EXPORT_BYTES)throw new ApiError(413,'El borrador debe ocupar entre 32 bytes y 100 MB.');chunks.push(chunk);}
  const mp4=await convertWebm(Buffer.concat(chunks),{signal:controller.signal});
  if(!res.destroyed){res.writeHead(200,{'Content-Type':'video/mp4','Content-Length':mp4.length,'Content-Disposition':'attachment; filename="tailorstudio-draft.mp4"','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(mp4);}
 }finally{req.removeListener('aborted',disconnected);res.removeListener('close',disconnected);converting=false;}
}
