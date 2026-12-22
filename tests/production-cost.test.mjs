import {test} from 'node:test';
import assert from 'node:assert/strict';
import {productionCost,renderProductionCost} from '../studio/production-cost.js';
const op=(id,status,kind='image',reservedCents=50,scene=0)=>({id,runId:'run',status,kind,reservedCents,scene,input:{prompt:'Private prompt',key:'not-for-report'}});
test('distingue propuestas no enviadas y conserva reservas de rechazos, fallos e incertidumbre',()=>{
 const operations=[op('plan','planned'),op('accepted','accepted'),op('reject','rejected'),op('failed','failed'),op('interrupted','interrupted'),op('unknown','uncertain'),op('live','submitted')],before=structuredClone(operations),r=productionCost(operations,'run');
 assert.equal(r.reservedCents,300);assert.equal(r.plannedCents,50);assert.equal(r.submittedCount,6);assert.equal(r.acceptedCount,1);assert.equal(r.averageReservedPerAcceptedOperationCents,300);assert.equal(r.confirmedChargeCents,null);assert.equal(r.unreconciledReservationCents,300);assert.equal(productionCost(r.operations.map(o=>({...o,runId:'run'})),'run').reservedCents,300);assert.deepEqual(operations,before);
 assert.equal(r.groups.reduce((n,g)=>n+g.reservedCents,0),r.reservedCents);assert.equal(r.groups.find(g=>g.status==='failed').count,2);assert.equal(JSON.stringify(r).includes('Private prompt'),false);assert.equal(JSON.stringify(r).includes('not-for-report'),false);
});
test('una comparación cuenta una vez y el audio compartido no se asigna al primer plano',()=>{
 const video={...op('comparison','accepted','video',85,1),job:{variants:[{id:'one',estimatedCents:25},{id:'two',estimatedCents:60}]}},r=productionCost([video,op('voice','accepted','voice',3),op('music','awaiting_review','music',5)],'run');
 assert.equal(r.reservedCents,93);assert.equal(r.acceptedCount,2);assert.equal(r.sharedAudioReservedCents,8);assert.deepEqual(r.byScene,[{scene:1,count:1,reservedCents:85}]);assert.equal(r.byKind.reduce((n,g)=>n+g.reservedCents,0),93);assert.equal(r.byKind.find(g=>g.kind==='video').count,1);
});
test('sin aceptación la media es desconocida; una lista vacía no inventa cargos confirmados',()=>{
 assert.equal(productionCost([op('failed','failed')],'run').averageReservedPerAcceptedOperationCents,null);const r=productionCost([],'run');assert.equal(r.reservedCents,0);assert.equal(r.confirmedChargeCents,null);assert.equal(r.averageReservedPerAcceptedOperationCents,null);
 assert.match(renderProductionCost([],'run'),/No disponible; pendiente de conciliación/);
});
test('evita doble conteo y rechaza registros conflictivos, ajenos o incompletos',()=>{
 const a=op('same','accepted');assert.equal(productionCost([a,a],'run').reservedCents,50);
 for(const rows of [[a,{...a,status:'rejected'}],[{...a,runId:'another'}],[{...a,reservedCents:-1}],[{...a,reservedCents:NaN}],[{...a,status:'new-unknown'}],[{...a,scene:50}],[null],[{...a,reservedCents:Number.MAX_SAFE_INTEGER},op('second','failed')]])assert.throws(()=>productionCost(rows,'run'),/verificar/);
 assert.match(renderProductionCost([{...a,reservedCents:-1}],'run'),/No se pudo verificar/);assert.doesNotMatch(renderProductionCost([{...a,reservedCents:-1}],'run'),/0.00 USD/);
});

test('la descarga consulta solo el informe local y no prepara, envía ni revisa operaciones',async t=>{
 const {mediaAction}=await import('../studio/agentic-media.js');
 const before=globalThis.document,paths=[],report=productionCost([op('accepted','accepted')],'run');let blob,clicked=false,revoked=false;
 globalThis.document={createElement:()=>({click(){clicked=true;}})};t.after(()=>{globalThis.document=before;});
 t.mock.timers.enable({apis:['setTimeout']});t.after(()=>t.mock.timers.reset());
 t.mock.method(URL,'createObjectURL',value=>{blob=value;return 'blob:local-report';});t.mock.method(URL,'revokeObjectURL',()=>{revoked=true;});
 const state={media:[op('accepted','accepted')]},snapshot=structuredClone(state),ctx={request:async(path,body)=>{paths.push({path,body});return report;}};
 await mediaAction(ctx,'media-cost-report',state,{id:'run'});assert.deepEqual(paths,[{path:'runs/run/cost',body:undefined}]);assert.deepEqual(state,snapshot);assert.ok(clicked);assert.deepEqual(JSON.parse(await blob.text()),report);t.mock.timers.tick(1000);assert.ok(revoked);
});
