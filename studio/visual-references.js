// Project-local, immutable reference versions. No provider calls or media approvals.
export const REFERENCE_KINDS=['character','location','object'];
const uuid=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
const record=v=>v && typeof v==='object' && !Array.isArray(v);
const keys=(v,allowed)=>record(v) && Object.keys(v).every(k=>allowed.includes(k));
const text=(v,max)=>typeof v==='string' && v.trim().length>0 && v.length<=max;
export function validProjectReferences(p){
 if(!p || !Array.isArray(p.scenes))return false;
 const lib=p.referenceLibrary;
 if(lib!==undefined && (!keys(lib,['version','entries']) || lib.version!=='visual-references/1' || !Array.isArray(lib.entries) || lib.entries.length>20))return false;
 const entries=lib?.entries || [];
 if(new Set(entries.map(e=>e?.id)).size!==entries.length)return false;
 for(const e of entries){
  if(!keys(e,['id','kind','versions']) || !uuid.test(e.id) || !REFERENCE_KINDS.includes(e.kind) || !Array.isArray(e.versions) || !e.versions.length || e.versions.length>10)return false;
  if(e.versions.some((v,i)=>!keys(v,['version','name','description']) || v.version!==i+1 || !text(v.name,100) || !text(v.description,1500)))return false;
 }
 return (p.scenes || []).every(s=>s && (s.references===undefined || (Array.isArray(s.references) && s.references.length<=6 && new Set(s.references.map(r=>r?.referenceId)).size===s.references.length && s.references.every(r=>keys(r,['referenceId','version']) && entries.some(e=>e.id===r.referenceId && e.versions.some(v=>v.version===r.version))))));
}
function fail(){throw new Error('Revisa la ficha y sus referencias.');}
function ready(p){if(!validProjectReferences(p))fail();}
export function saveReference(p,{id,baseVersion,kind,name,description}){
 ready(p);if(!text(name,100) || !text(description,1500))fail();
 const copy=structuredClone(p);copy.referenceLibrary ||= {version:'visual-references/1',entries:[]};
 const entries=copy.referenceLibrary.entries;
 if(id){const e=entries.find(e=>e.id===id);if(!e || e.versions.at(-1).version!==baseVersion)throw new Error('La ficha ha cambiado. Reabre las referencias.');
  if(e.versions.length>=10)throw new Error('Esta ficha ya tiene diez versiones.');
  if(e.versions.at(-1).name===name.trim() && e.versions.at(-1).description===description.trim())throw new Error('Cambia la ficha antes de guardar otra versión.');
  e.versions.push({version:baseVersion+1,name:name.trim(),description:description.trim()});
 }else{
  if(!REFERENCE_KINDS.includes(kind))fail();if(entries.length>=20)throw new Error('El proyecto admite hasta veinte fichas.');
  entries.push({id:crypto.randomUUID(),kind,versions:[{version:1,name:name.trim(),description:description.trim()}]});
 }
 copy.updatedAt=new Date().toISOString();ready(copy);return copy;
}
export function bindReference(p,sceneId,referenceId,version){
 ready(p);const copy=structuredClone(p),s=copy.scenes.find(s=>s.id===sceneId),e=copy.referenceLibrary?.entries.find(e=>e.id===referenceId);
 if(!s || !e || !e.versions.some(v=>v.version===version))fail();
 const refs=(s.references || []).filter(r=>r.referenceId!==referenceId);
 if(refs.length>=6)throw new Error('Cada plano admite hasta seis fichas.');
 s.references=[...refs,{referenceId,version}];copy.updatedAt=new Date().toISOString();ready(copy);return copy;
}
export function unbindReference(p,sceneId,referenceId){
 ready(p);const copy=structuredClone(p),s=copy.scenes.find(s=>s.id===sceneId);if(!s)fail();
 s.references=(s.references || []).filter(r=>r.referenceId!==referenceId);copy.updatedAt=new Date().toISOString();return copy;
}
export function sceneReferences(p,s){
 ready(p);return (s.references || []).map(r=>{const e=p.referenceLibrary.entries.find(e=>e.id===r.referenceId),v=e.versions.find(v=>v.version===r.version);return {...v,id:e.id,kind:e.kind,latestVersion:e.versions.at(-1).version,outdated:r.version!==e.versions.at(-1).version};});
}
export function referenceUsage(p,id){return p.scenes.flatMap((s,i)=>(s.references || []).some(r=>r.referenceId===id)?[{sceneId:s.id,index:i,title:s.title,version:s.references.find(r=>r.referenceId===id).version}]:[]);}
export function referenceText(p,s){
 const refs=sceneReferences(p,s);if(!refs.length)throw new Error('Vincula una ficha a este plano antes de incorporarla.');
 const result=refs.map(r=>`${r.kind} / ${r.name} / v${r.version}: ${r.description}`).join('\n');
 if(result.length>4500)throw new Error('Las fichas vinculadas son demasiado extensas para esta descripción.');return result;
}
export function composeReferencePrompt(p,s,basePrompt){
 const prompt=basePrompt+'\n\nGuías textuales del plano (no imágenes de entrada):\n'+referenceText(p,s);
 if(typeof basePrompt!=='string' || prompt.length>6000)throw new Error('Las fichas vinculadas son demasiado extensas para esta descripción.');
 return prompt;
}
export function referenceBasis(p,s){return JSON.stringify(sceneReferences(p,s).map(r=>({id:r.id,version:r.version})));}
export function referencesNeedPrompt(p,s){return Boolean((s.references?.length || s.art?.referenceBasis) && s.art?.referenceBasis!==referenceBasis(p,s));}
