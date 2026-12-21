import {stat} from 'node:fs/promises';
import {getImageJob} from './image-providers.mjs';
import {getVideoJob} from './video-provider.mjs';
import {getAudioJob} from './audio-provider.mjs';
import {ApiError} from './briefing-api.mjs';
const uuid=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
export async function inspectMediaFile(kind,id,{loaders={image:getImageJob,video:getVideoJob,audio:getAudioJob},root=new URL('../outputs/',import.meta.url),statFile=stat}={}){
 if(!['image','video','audio'].includes(kind) || !uuid.test(id))throw new ApiError(400,'Referencia de medio no válida.');
 const job=await loaders[kind](id);if(job.state!=='completed')throw new ApiError(409,'El medio todavía no está completado.');
 const extension=kind==='image'?'png':kind==='video'?'mp4':job.extension;
 if(kind==='audio' && !['wav','mp3'].includes(extension))throw new ApiError(409,'El formato de audio no es compatible.');
 const directory={image:'images',video:'videos',audio:'audio'}[kind],mime={png:'image/png',mp4:'video/mp4',wav:'audio/wav',mp3:'audio/mpeg'}[extension];
 let info;try{info=await statFile(new URL(`${directory}/${id}.${extension}`,root));}catch{throw new ApiError(404,'No se encuentra el archivo del medio en esta instalación.');}
 if(!info.isFile() || info.size<1)throw new ApiError(404,'El archivo del medio no está disponible.');
 return {mime,size:info.size};
}
