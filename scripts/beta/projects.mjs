import {randomUUID} from 'node:crypto';
import {isProject} from '../../studio/model.js';
import {BetaError} from './config.mjs';
export const MAX_CLOUD_PROJECTS=20;
const uuid=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
const pick=(value,keys)=>Object.fromEntries(keys.filter(k=>value?.[k]!==undefined).map(k=>[k,value[k]]));
const invalid=()=>{throw new BetaError(400,'Revisa el proyecto y su versión.');};
export function validatePrincipal(actor){if(!/^user_[A-Za-z0-9]+$/.test(actor?.userId || ''))throw new BetaError(401,'Inicia sesión para continuar.');}
export function cloudProject(input,{id}={}){
 if(!isProject(input) || Buffer.byteLength(JSON.stringify(input))>249000)invalid();
 if(!['es-ES','en-US'].includes(input.locale))invalid();
 for(const field of ['name','objective','audience'])if(input[field].length>(field==='name'?200:3000))invalid();
 for(const s of input.scenes)for(const key of ['title','narration','subject','action','style','camera','light'])if(s[key].length>(key==='title'?200:['style','camera','light'].includes(key)?500:3000))invalid();
 const project=structuredClone(pick(input,['name','objective','audience','locale','format','referenceLibrary']));
 project.id=id || randomUUID();project.updatedAt=new Date().toISOString();
 project.scenes=input.scenes.map(s=>{
  const scene=structuredClone(pick(s,['title','narration','duration','subject','action','style','camera','light','visual','references']));scene.id=randomUUID();
  if(s.art){scene.art=structuredClone(pick(s.art,['look','lighting','focus','lens','framing','movement','prompt','avoid','positionX','positionY','provider']));scene.art.assetId='';scene.art.fileName='';}
  return scene;
 });
 if(input.audio)project.audio=structuredClone(pick(input.audio,['musicVolume','voiceVolume','fade','loop','duck','source','prompt']));
 if(!isProject(project))invalid();
 return project;
}
export function createProjectRepository(collection){
 const clean=row=>row?{project:row.project,revision:row.revision,savedAt:row.savedAt}:null;
 const locate=(actor,id)=>{validatePrincipal(actor);if(!uuid.test(id))throw new BetaError(404,'No se encuentra el proyecto.');return {id,ownerId:actor.userId};};
 return {
  async ensureIndexes(){await collection.createIndex({id:1},{unique:true,name:'project_id_unique'});await collection.createIndex({ownerId:1,savedAt:-1,id:1},{name:'owner_projects'});await collection.createIndex({ownerId:1,slot:1},{unique:true,name:'owner_project_slot_unique'});},
  async list(actor){validatePrincipal(actor);return collection.find({ownerId:actor.userId},{projection:{_id:0,id:1,name:1,revision:1,savedAt:1,format:1,sceneCount:1}}).sort({savedAt:-1,id:1}).limit(50).toArray();},
  async get(actor,id){const row=await collection.findOne(locate(actor,id));if(!row)throw new BetaError(404,'No se encuentra el proyecto.');return clean(row);},
  async create(actor,input){validatePrincipal(actor);const project=cloudProject(input),row={id:project.id,ownerId:actor.userId,revision:1,savedAt:project.updatedAt,name:project.name,format:project.format,sceneCount:project.scenes.length,project};for(let slot=0;slot<MAX_CLOUD_PROJECTS;slot++){try{await collection.insertOne({...row,slot});return clean(row);}catch(error){if(error.code===11000 && error.keyPattern?.ownerId===1 && error.keyPattern?.slot===1)continue;throw error;}}throw new BetaError(409,'Se alcanzó el límite de veinte proyectos de esta beta.','PROJECT_LIMIT');},
  async rename(actor,id,{name,baseRevision,...other}={}){
   if(Object.keys(other).length || typeof name!=='string' || !name.trim() || name.length>200 || !Number.isSafeInteger(baseRevision) || baseRevision<1 || baseRevision>=Number.MAX_SAFE_INTEGER)invalid();
   const filter=locate(actor,id),savedAt=new Date().toISOString();
   const row=await collection.findOneAndUpdate({...filter,revision:baseRevision},{$set:{name:name.trim(),'project.name':name.trim(),'project.updatedAt':savedAt,savedAt},$inc:{revision:1}},{returnDocument:'after',includeResultMetadata:false});
   if(!row){if(!await collection.findOne(filter,{projection:{id:1}}))throw new BetaError(404,'No se encuentra el proyecto.');throw new BetaError(409,'Hay una versión más reciente. Actualiza la lista antes de guardar.');}
   return clean(row);
  }
 };
}
