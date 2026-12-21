import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {assembleProject} from '../scripts/agentic/assembly.mjs';
import {POLICY_VERSION} from '../scripts/agentic/contracts.mjs';
import {isProject} from '../studio/model.js';
import {exportPlan} from '../studio/export-plan.js';
import {importProject} from '../studio/project-import.js';
function fixture(){
 const run={id:randomUUID(),projectId:randomUUID(),status:'completed',policyVersion:POLICY_VERSION,locale:'es-ES',format:'16:9',approvals:{brief:'b',script:'s',visual:'v'},artifacts:{brief:{version:'b',value:{}},script:{version:'s',value:{name:'Ficción',objective:'Una idea',audience:'Creadores',musicPrompt:'Piano',scenes:[{title:'Idea',narration:'Todo empieza aquí.',duration:15,subject:'Persona ficticia',action:'Dibuja',style:'Editorial',camera:'Medio',light:'Suave'}]}},visual:{version:'v',value:{style:'Editorial',shots:[{prompt:'Una creadora ficticia dibuja junto a una ventana.',avoid:'Logos',camera:'Medio',light:'Suave'}]}}}};
 const op=(kind)=>({id:randomUUID(),runId:run.id,kind,scene:0,status:'accepted',version:randomUUID(),jobId:randomUUID(),input:{provider:'api'},artifactVersions:{brief:'b',script:'s',visual:'v'}});
 const image=op('image'),voice=op('voice'),music=op('music'),video={...op('video'),sourceId:image.id,sourceVersion:image.version},variantId=randomUUID();
 const operations=[image,voice,music,video],selection={confirmAssembly:true,scenes:[{scene:0,imageId:image.id,videoId:video.id,variantId}],voiceId:voice.id,musicId:music.id};
 const verify=async()=>({state:'completed',variants:[{id:variantId,state:'completed'}]});
 return {run,operations,selection,verify};
}
test('monta copia válida con imagen, variante elegida, voz y música; conserva duración y origen',async()=>{const f=fixture(),before=JSON.stringify(f.run),result=await assembleProject(f),p=result.project;assert.ok(isProject(p));assert.equal(JSON.stringify(f.run),before);assert.notEqual(p.id,f.run.projectId);assert.equal(p.scenes[0].duration,15);assert.equal(p.scenes[0].art.videoJobId,f.selection.scenes[0].variantId);assert.equal(p.audio.voiceJobId,f.operations[1].jobId);assert.equal(p.audio.musicJobId,f.operations[2].jobId);assert.equal(p.production.media.length,4);assert.equal(exportPlan(p).scenes[0].videoId,p.scenes[0].art.videoJobId);assert.ok(isProject(importProject(JSON.stringify(result))));});
test('permite montaje de imágenes sin audio ni vídeo y exportación con referencia al servidor',async()=>{const f=fixture();f.selection={confirmAssembly:true,scenes:[{scene:0,imageId:f.operations[0].id}]};const p=(await assembleProject(f)).project,plan=exportPlan(p);assert.equal(plan.scenes[0].imageJob,f.operations[0].jobId);assert.equal(plan.scenes[0].videoId,undefined);assert.equal(p.audio.voiceJobId,undefined);});
test('rechaza medios pendientes, ajenos, versiones distintas y vídeo de otra imagen',async()=>{for(const alter of [f=>f.operations[0].status='awaiting_review',f=>f.operations[0].runId=randomUUID(),f=>f.operations[0].artifactVersions.visual='stale',f=>f.operations[3].sourceId=randomUUID(),f=>f.operations[3].sourceVersion='stale',f=>f.selection.scenes[0].variantId=randomUUID()]){const f=fixture();alter(f);await assert.rejects(assembleProject(f));}});
test('rechaza selección incompleta, duplicada, campos ajenos y falta de revisión',async()=>{for(const alter of [f=>f.selection.scenes=[],f=>f.selection.confirmAssembly=false,f=>f.selection.prompt='nuevo',f=>f.selection.scenes.push(f.selection.scenes[0]),f=>f.selection.scenes[0].scene=2]){const f=fixture();alter(f);await assert.rejects(assembleProject(f));}});
test('un archivo ausente interrumpe el montaje sin modificar artefactos ni aceptar otros medios',async()=>{const f=fixture(),before=JSON.stringify(f.operations);f.verify=async()=>{throw new Error('archivo ausente');};await assert.rejects(assembleProject(f),/ausente/);assert.equal(JSON.stringify(f.operations),before);});
test('el controlador conecta aceptación, comprobación de archivos y proyecto exportable sin regenerar',async()=>{
 const {createMediaOrchestrator}=await import('../scripts/agentic/media.mjs'),{mkdtemp,rm}=await import('node:fs/promises'),{tmpdir}=await import('node:os'),{join}=await import('node:path');
 const directory=await mkdtemp(join(tmpdir(),'tailor-assembly-')),f=fixture();let sent=0,files=0,m;
 try{m=await createMediaOrchestrator({directory,getRun:()=>f.run,adapters:{image:{submit:async()=>{sent++;return {id:randomUUID()};},get:async()=>({state:'completed'}),file:async()=>{files++;return Buffer.from('existing-file');}}}});
  const op=m.prepare(f.run.id,{kind:'image',scene:0,provider:'api',limitCents:50});await m.submit(op.id,{version:op.version,approvePaid:true,confirmFictional:true});await m.refresh(op.id);m.review(op.id,{version:op.version,decision:'accept'});
  const result=await m.assemble(f.run.id,{confirmAssembly:true,scenes:[{scene:0,imageId:op.id}]});assert.ok(isProject(result.project));assert.equal(exportPlan(result.project).duration,15);assert.equal(sent,1);assert.equal(files,1);
 }finally{m?.close();await rm(directory,{recursive:true,force:true});}
});
