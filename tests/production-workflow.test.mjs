import {visualSettings} from '../studio/motion.js';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {demoProject,isProject} from '../studio/model.js';
import {artSettings,imageInput,imagePrompt} from '../studio/art.js';
import {defaultAudio} from '../studio/audio.js';
import {saveReference,bindReference,composeReferencePrompt,referenceBasis} from '../studio/visual-references.js';
import {planSceneRevision,createSceneRevision} from '../studio/scene-revision.js';
import {saveShotReview,shotReviewBasis,shotReviewState,REVIEW_CHECKS} from '../studio/shot-review.js';
import {projectPendingTasks,nextProjectTask,projectReferenceNotices} from '../studio/production-readiness.js';
import {importProject} from '../studio/project-import.js';
import {inspectExport} from '../studio/export-readiness.js';
import {imageGenerationRequest,recordRequestApproval,requestApproved,consumeRequestApproval} from '../studio/generation-consent.js';
const accepted={decision:'accepted',checks:Object.fromEntries(REVIEW_CHECKS.map(k=>[k,true])),notes:'Continuidad revisada.'};
function fixture(){
 let p=demoProject();p.scenes.forEach((s,i)=>{s.visual={...visualSettings(s,i),template:'image'};s.art={...artSettings(s),assetId:'local-'+i};});p.audio=defaultAudio();
 p=saveReference(p,{kind:'character',name:'Exploradora',description:'Abrigo rojo y gafas redondas.'});
 p=bindReference(p,p.scenes[1].id,p.referenceLibrary.entries[0].id,1);
 p.scenes[1].art.referenceBasis=referenceBasis(p,p.scenes[1]);
 for(let i=0;i<p.scenes.length;i++)p=saveShotReview(p,p.scenes[i].id,accepted,shotReviewBasis(p,i));
 return p;
}
test('corregir, recomponer, revisar e importar conservan el original y las decisiones vigentes',async()=>{
 const original=fixture(),before=structuredClone(original);
 let copy=createSceneRevision(original,planSceneRevision(original,original.scenes[1].id,{light:'Luz cálida de una lámpara de latón.'}));
 assert.ok(isProject(copy));assert.deepEqual(original,before);assert.deepEqual(copy.audio,original.audio);
 assert.deepEqual(copy.scenes[1].references,original.scenes[1].references);
 assert.deepEqual(projectPendingTasks(copy).slice(0,2).map(t=>[t.code,t.scene]),[['prompt',1],['image',1]]);
 assert.equal(shotReviewState(copy,0).status,'stale');assert.equal(shotReviewState(copy,1).status,'stale');
 const scene=copy.scenes[1];scene.art.prompt=composeReferencePrompt(copy,scene,imagePrompt(imageInput(scene,copy)));scene.art.referenceBasis=referenceBasis(copy,scene);
 assert.equal(projectPendingTasks(copy)[0].code,'image');scene.art.assetId='replacement-local';
 for(let i=0;i<copy.scenes.length;i++)copy=saveShotReview(copy,copy.scenes[i].id,accepted,shotReviewBasis(copy,i));
 assert.deepEqual(projectPendingTasks(copy),[]);assert.equal(nextProjectTask(copy).view,'preview');
 const restored=importProject(JSON.stringify({schemaVersion:'studio-project/1',project:copy}));
 assert.ok(isProject(restored));assert.deepEqual(projectPendingTasks(restored),[]);assert.equal(shotReviewState(restored,1).status,'accepted');
 const report=await inspectExport(restored,{readLocal:async()=>new Blob(['local fixture']),checkFile:async()=>{throw new Error('No remote files expected');}});
 assert.deepEqual(report.blockers,[]);assert.deepEqual(original,before);
 // A later reference edition is optional until explicitly bound to a shot.
 const id=restored.referenceLibrary.entries[0].id;
 const later=saveReference(restored,{id,baseVersion:1,name:'Exploradora',description:'Abrigo azul y gafas redondas.'});
 assert.equal(projectReferenceNotices(later).length,1);assert.deepEqual(projectPendingTasks(later),[]);assert.equal(shotReviewState(later,1).status,'accepted');
});
test('una copia no hereda autorización manual y una referencia local no garantiza un archivo exportable',async()=>{
 const original=fixture(),state={};const request=imageGenerationRequest(original.scenes[1],original);
 recordRequestApproval(state,'approvePaid',request,true);
 const copy=createSceneRevision(original,planSceneRevision(original,original.scenes[1].id,{action:'La exploradora abre la puerta.'}));
 const copiedRequest=imageGenerationRequest(copy.scenes[1],copy);
 assert.equal(requestApproved(state,'approvePaid',copiedRequest),false);
 assert.equal(consumeRequestApproval(state,'approvePaid',copiedRequest),false);
 assert.equal(requestApproved(state,'approvePaid',request),false);
 // Model references are not proof that the underlying bytes are available.
 const report=await inspectExport(original,{readLocal:async()=>null,checkFile:async()=>false});
 assert.equal(projectPendingTasks(original).length,0);assert.ok(report.blockers.length>0);
});
