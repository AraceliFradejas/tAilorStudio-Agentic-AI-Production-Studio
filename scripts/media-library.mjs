import {readdir,readFile,stat} from 'node:fs/promises';
import {inspectMediaFile} from './media-inspection.mjs';
import {ApiError} from './briefing-api.mjs';
const uuid=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
const text=(value,max=300)=>typeof value==='string'?value.slice(0,max):'';
export async function listMediaLibrary(kind,offset=0,{root=new URL('../outputs/',import.meta.url),inspect=inspectMediaFile}={}){
 if(!['image','video','voice','music'].includes(kind) || !Number.isInteger(offset) || offset<0 || offset>5000)throw new ApiError(400,'Consulta de biblioteca no válida.');
 const directory={image:'images',video:'videos',voice:'audio',music:'audio'}[kind],fileKind=['voice','music'].includes(kind)?'audio':kind,folder=new URL(`${directory}/`,root);
 let entries;try{entries=await readdir(folder,{withFileTypes:true});}catch(error){if(error.code==='ENOENT')return {items:[],nextOffset:null};throw error;}
 const names=entries.filter(e=>e.isFile() && e.name.endsWith('.json') && uuid.test(e.name.slice(0,-5))).map(e=>e.name);
 if(names.length>5000)throw new ApiError(409,'La biblioteca supera el límite local de consulta.');
 const candidates=[];
 for(const name of names){try{
  const path=new URL(name,folder),info=await stat(path);if(info.size>256000)continue;
  const job=JSON.parse(await readFile(path,'utf8')),id=name.slice(0,-5);
  if(job.id!==id || job.state!=='completed' || (fileKind==='audio' && job.kind!==kind))continue;
  candidates.push({job,id});
 }catch{}}
 candidates.sort((a,b)=>(Date.parse(b.job.createdAt)||0)-(Date.parse(a.job.createdAt)||0) || a.id.localeCompare(b.id));
 const items=[];let available=0,more=false;
 for(const {job,id} of candidates){
  try{await inspect(fileKind,id);}catch{continue;}
  if(available++<offset)continue;if(items.length===24){more=true;break;}
  items.push({id,kind,provider:text(job.provider,60),model:text(job.model || job.metadata?.model || job.voice,100),format:['16:9','9:16'].includes(job.format)?job.format:null,duration:Number.isFinite(job.duration || job.metadata?.duration)?(job.duration || job.metadata.duration):null,createdAt:text(job.createdAt,50),description:text(job.prompt || job.text),fileUrl:`/api/${fileKind}/jobs/${id}/file`});
 }
 return {items,nextOffset:more?offset+24:null};
}
