import {sourceImageJob} from './video.js';
import {isProject} from './model.js';
import {importProject} from './project-import.js';
import {artSettings,imageInput,imagePrompt} from './art.js';

export const REVISION_FIELDS=['subject','action','style','camera','light'];
const invalid=()=>{throw new Error('Revisa los campos de la corrección.');};
export function planSceneRevision(project,sceneId,values){
 if(!isProject(project) || !values || typeof values!=='object' || Array.isArray(values) || Object.keys(values).some(k=>!REVISION_FIELDS.includes(k)))invalid();
 const index=project.scenes.findIndex(s=>s.id===sceneId);if(index<0)invalid();
 const source=project.scenes[index],changes={};
 for(const [key,value] of Object.entries(values)){
  if(typeof value!=='string' || value.length>(['style','camera','light'].includes(key)?500:3000))invalid();
  if(value!==source[key])changes[key]={before:source[key],after:value};
 }
 if(!Object.keys(changes).length)throw new Error('Cambia al menos un campo antes de revisar.');
 const art=source.art || {};
 return {version:'scene-revision/1',sourceSnapshot:JSON.stringify(project),sceneId,index,changes,impact:{image:Boolean(art.assetId || art.jobId || sourceImageJob(source)),video:Boolean(art.videoJobId || art.videoTaskId),preservedScenes:project.scenes.length-1}};
}
export function createSceneRevision(project,plan,{suffix='Corrección'}={}){
 if(plan?.version!=='scene-revision/1' || plan.sourceSnapshot!==JSON.stringify(project))throw new Error('El proyecto ha cambiado. Reabre la corrección antes de continuar.');
 // Recalculate from the values: a reviewed plan never grants media or cost approval.
 const checked=planSceneRevision(project,plan.sceneId,Object.fromEntries(Object.entries(plan.changes).map(([k,v])=>[k,v.after])));
 const copy=importProject(JSON.stringify({schemaVersion:'studio-project/1',project}));
 copy.name=`${project.name} · ${suffix}`;
 const scene=copy.scenes[checked.index];
 for(const [key,change] of Object.entries(checked.changes))scene[key]=change.after;
 scene.art=artSettings(scene);
 for(const [key,artKey] of [['light','lighting'],['camera','framing'],['style','look']])if(checked.changes[key])scene.art[artKey]=scene[key];
 // Detach only this shot. Source files remain available in the original project.
 scene.art.assetId='';scene.art.fileName='';
 for(const key of ['jobId','videoJobId','videoTaskId','referenceBasis'])delete scene.art[key];
 scene.art.prompt=imagePrompt(imageInput(scene,copy));
 // Historical approvals from an agent run do not approve a changed project.
 delete copy.production;
 copy.sceneRevision={version:'scene-revision/1',sourceProjectId:project.id,sourceSceneId:plan.sceneId,sceneId:scene.id,createdAt:copy.updatedAt,changes:checked.changes};
 if(!isProject(copy))invalid();
 return copy;
}
