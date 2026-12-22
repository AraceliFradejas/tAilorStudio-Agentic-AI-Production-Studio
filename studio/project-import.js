import {isProject} from './model.js';
const uuid=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
export function importProject(text) {
 if(typeof text!=='string' || text.length>250000)throw new Error('El proyecto JSON supera el límite de 250 KB.');
 let data;try{data=JSON.parse(text);}catch{throw new Error('El archivo no contiene un JSON válido.');}
 if(data?.schemaVersion!=='studio-project/1' || !isProject(data.project))throw new Error('El archivo no es un proyecto compatible.');
 const p=structuredClone(data.project);
 if(p.scenes.some(s=>s.art?.videoJobId!==undefined && !uuid.test(s.art.videoJobId)))throw new Error('El proyecto contiene una referencia de vídeo inválida.');
 const revisionIndex=p.sceneRevision?.version==='scene-revision/1'?p.scenes.findIndex(s=>s.id===p.sceneRevision.sceneId):-1;
 p.id=crypto.randomUUID();p.scenes.forEach(s=>s.id=crypto.randomUUID());p.updatedAt=new Date().toISOString();
 if(revisionIndex>=0)p.sceneRevision.sceneId=p.scenes[revisionIndex].id;
 return p;
}
