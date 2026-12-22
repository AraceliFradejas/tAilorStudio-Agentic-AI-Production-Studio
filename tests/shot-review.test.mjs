import {test} from 'node:test';
import assert from 'node:assert/strict';
import {demoProject,isProject,newScene} from '../studio/model.js';
import {artSettings} from '../studio/art.js';
import {saveReference,bindReference} from '../studio/visual-references.js';
import {shotReviewBasis,saveShotReview,shotReviewState,reviewSummary,REVIEW_CHECKS} from '../studio/shot-review.js';
import {inspectExport} from '../studio/export-readiness.js';
import {importProject} from '../studio/project-import.js';
function fixture(){const p=demoProject();p.scenes.forEach(s=>s.art={...artSettings(s),assetId:'local-image'});return p;}
const accepted={decision:'accepted',checks:Object.fromEntries(REVIEW_CHECKS.map(k=>[k,true])),notes:'Luz y continuidad revisadas.'};
function review(p,i=0,input=accepted){return saveShotReview(p,p.scenes[i].id,input,shotReviewBasis(p,i));}
test('la aceptación pertenece a los recursos revisados y se conserva al importar una copia',()=>{
 const p=fixture(),before=structuredClone(p),next=review(p);assert.deepEqual(p,before);assert.ok(isProject(next));assert.equal(shotReviewState(next,0).status,'accepted');assert.equal(reviewSummary(next).accepted,1);assert.deepEqual(next.scenes[0].art,p.scenes[0].art);
 const restored=importProject(JSON.stringify({schemaVersion:'studio-project/1',project:next}));assert.equal(shotReviewState(restored,0).status,'accepted');assert.equal(restored.scenes[0].review.reviewedAt,next.scenes[0].review.reviewedAt);
});
test('cambios de medio, encuadre, duración o vecino desactualizan la aceptación',()=>{
 const p=review(fixture());for(const change of [s=>s.art.assetId='another',s=>s.art.positionX=25,s=>s.art.lighting='Luz azul',s=>s.duration=9]){const next=structuredClone(p);change(next.scenes[0]);assert.equal(shotReviewState(next,0).status,'stale');}
 const next=structuredClone(p);next.scenes[1].art.assetId='new-neighbor';assert.equal(shotReviewState(next,0).status,'stale');
 const unrelated=structuredClone(p);unrelated.scenes[2].art.assetId='distant-shot';unrelated.audio={};assert.equal(shotReviewState(unrelated,0).status,'accepted');
 const candidate=structuredClone(p);candidate.scenes[0].art.jobId='candidate-not-applied';assert.equal(shotReviewState(candidate,0).status,'accepted');
});
test('crear otra versión de ficha conserva la revisión; actualizar el vínculo la desactualiza',()=>{
 let p=saveReference(fixture(),{kind:'object',name:'Estrella',description:'Papel marfil.'});const id=p.referenceLibrary.entries[0].id;p=review(bindReference(p,p.scenes[0].id,id,1));
 p=saveReference(p,{id,baseVersion:1,name:'Estrella',description:'Latón dorado.'});assert.equal(shotReviewState(p,0).status,'accepted');p=bindReference(p,p.scenes[0].id,id,2);assert.equal(shotReviewState(p,0).status,'stale');
});
test('rechaza aceptación sin comprobaciones o medios y bloquea la base obsoleta',()=>{
 const p=fixture(),basis=shotReviewBasis(p,0);assert.throws(()=>review(p,0,{...accepted,checks:{...accepted.checks,joins:false}}),/comprobaciones/);
 const missing=demoProject();assert.throws(()=>review(missing),/Aplica/);
 p.scenes[1].duration=9;assert.throws(()=>saveShotReview(p,p.scenes[0].id,accepted,basis),/han cambiado/);
 assert.throws(()=>review(p,0,{...accepted,decision:'changes',notes:''}),/comprobaciones/);
 const bad=fixture();bad.scenes[0].review={};assert.equal(isProject(bad),false);
});
test('las incidencias se guardan sin modificar medios y avisan antes de exportar',async()=>{
 const p=review(fixture(),0,{...accepted,decision:'changes',checks:{...accepted.checks,motion:false},notes:'La mano cambia de forma al final.'});assert.equal(shotReviewState(p,0).status,'changes');assert.equal(reviewSummary(p).changes,1);
 p.scenes.forEach(s=>s.visual={template:'image',palette:'sage',items:['Guion','Voz','Movimiento']});
 const report=await inspectExport(p,{readLocal:async()=>({}),getTrack:()=>null});assert.ok(report.warnings.includes('Hay revisiones visuales anteriores a los últimos cambios.'));
 const current=review(p,0,{...accepted,decision:'changes',notes:'Revisar la mano.'});const report2=await inspectExport(current,{readLocal:async()=>({}),getTrack:()=>null});assert.ok(report2.warnings.includes('Hay planos con cambios solicitados en la revisión visual.'));assert.equal(report2.blockers.length,0);
});
