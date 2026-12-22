import {test} from 'node:test';
import assert from 'node:assert/strict';
import {demoProject,isProject} from '../studio/model.js';
import {artSettings} from '../studio/art.js';
import {defaultAudio} from '../studio/audio.js';
import {importProject} from '../studio/project-import.js';
import {planSceneRevision,createSceneRevision} from '../studio/scene-revision.js';
import {saveReference,bindReference,unbindReference,sceneReferences,referenceUsage,referenceText,validProjectReferences,composeReferencePrompt,referenceBasis,referencesNeedPrompt} from '../studio/visual-references.js';
function fixture(){const p=demoProject();p.scenes[0].art={...artSettings(p.scenes[0]),assetId:'keep-image'};p.audio=defaultAudio();return p;}
function add(p,kind='character',name='Exploradora',description='Abrigo granate, gafas rojas y pelo rizado.'){return saveReference(p,{kind,name,description});}
test('una versión nueva no modifica vínculos anteriores, medios ni el proyecto fuente',()=>{
 const original=fixture(),before=structuredClone(original);let p=add(original);const id=p.referenceLibrary.entries[0].id;
 p=bindReference(p,p.scenes[0].id,id,1);p=bindReference(p,p.scenes[1].id,id,1);const bound=structuredClone(p);
 const next=saveReference(p,{id,baseVersion:1,name:'Exploradora',description:'Abrigo azul y gafas rojas.'});
 assert.deepEqual(original,before);assert.deepEqual(p,bound);assert.deepEqual(next.scenes,p.scenes);assert.deepEqual(next.audio,p.audio);
 assert.equal(sceneReferences(next,next.scenes[0])[0].outdated,true);assert.match(referenceText(next,next.scenes[0]),/granate/);assert.doesNotMatch(referenceText(next,next.scenes[0]),/azul/);
 assert.equal(referenceUsage(next,id).length,2);
 const prompt=composeReferencePrompt(next,next.scenes[0],'Dirección aprobada');assert.match(prompt,/Dirección aprobada/);assert.match(prompt,/v1:/);assert.doesNotMatch(prompt,/azul/);assert.throws(()=>composeReferencePrompt(next,next.scenes[0],'x'.repeat(6000)),/extensas/);
 const updated=bindReference(next,next.scenes[0].id,id,2);assert.equal(sceneReferences(updated,updated.scenes[0])[0].outdated,false);assert.equal(referencesNeedPrompt(updated,updated.scenes[0]),true);updated.scenes[0].art.referenceBasis=referenceBasis(updated,updated.scenes[0]);assert.equal(referencesNeedPrompt(updated,updated.scenes[0]),false);delete updated.scenes[0].art.referenceBasis;assert.equal(sceneReferences(updated,updated.scenes[1])[0].outdated,true);
 assert.deepEqual(updated.scenes[0].art,p.scenes[0].art);assert.equal(updated.scenes[0].narration,p.scenes[0].narration);
 assert.match(referenceText(updated,updated.scenes[0]),/azul/);assert.equal(unbindReference(updated,updated.scenes[0].id,id).scenes[0].references.length,0);
});
test('JSON y corrección de un plano conservan las versiones y los vínculos fijados',()=>{
 let p=add(fixture(),'location','Taller','Nogal, latón y una ventana nevada.');const id=p.referenceLibrary.entries[0].id;p=bindReference(p,p.scenes[0].id,id,1);
 assert.ok(isProject(p));const imported=importProject(JSON.stringify({schemaVersion:'studio-project/1',project:p}));assert.deepEqual(imported.referenceLibrary,p.referenceLibrary);assert.deepEqual(imported.scenes[0].references,p.scenes[0].references);assert.notEqual(imported.scenes[0].id,p.scenes[0].id);
 const copy=createSceneRevision(p,planSceneRevision(p,p.scenes[0].id,{light:'Luz azul'}));assert.deepEqual(copy.referenceLibrary,p.referenceLibrary);assert.deepEqual(copy.scenes[0].references,p.scenes[0].references);
});
test('rechaza referencias huérfanas, estructuras inválidas, versiones obsoletas y límites',()=>{
 let p=add(fixture());const id=p.referenceLibrary.entries[0].id;
 assert.throws(()=>saveReference(p,{id,baseVersion:0,name:'Otra',description:'Cambio'}),/ha cambiado/);
 assert.throws(()=>saveReference(p,{id,baseVersion:1,name:'Exploradora',description:'Abrigo granate, gafas rojas y pelo rizado.'}),/Cambia/);
 assert.throws(()=>bindReference(p,p.scenes[0].id,id,99),/Revisa/);
 assert.throws(()=>add(p,'unknown'),/Revisa/);assert.throws(()=>add(p,'object',' ', 'Texto'),/Revisa/);
 for(const value of [null,{},[],{version:'other',entries:[]}]){const bad={...p,referenceLibrary:value};assert.equal(isProject(bad),false);}
 assert.equal(isProject({...p,scenes:[null]}),false);assert.equal(isProject({...p,scenes:{}}),false);
 const orphan=structuredClone(p);orphan.scenes[0].references=[{referenceId:id,version:2}];assert.equal(isProject(orphan),false);assert.throws(()=>importProject(JSON.stringify({schemaVersion:'studio-project/1',project:orphan})),/compatible/);
 p=bindReference(p,p.scenes[0].id,id,1);const duplicate=structuredClone(p);duplicate.scenes[0].references.push({...duplicate.scenes[0].references[0]});assert.equal(validProjectReferences(duplicate),false);
 for(let i=2;i<=10;i++)p=saveReference(p,{id,baseVersion:i-1,name:'Exploradora',description:`Vestuario ${i}`});assert.throws(()=>saveReference(p,{id,baseVersion:10,name:'Exploradora',description:'Otra'}),/diez/);
});
