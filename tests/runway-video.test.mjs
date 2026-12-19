import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validateComparison,runwayPayload,runRunway} from '../scripts/runway-video.mjs';
const input={projectId:'personal-project',prompt:'Natural smile. Static camera.',format:'16:9',confirmCost:true};
test('la comparación requiere autorización explícita y limita la entrada',()=>{
 assert.throws(()=>validateComparison({...input,confirmCost:false}));
 assert.throws(()=>validateComparison({...input,prompt:' '}));
 assert.throws(()=>validateComparison({...input,projectId:'../../secret'}));
 assert.equal(validateComparison(input).prompt,input.prompt);
});
test('ambos modelos conservan acción, duración, semilla e imagen',()=>{
 const a=runwayPayload({...input,model:'gen4_turbo',seed:42},Buffer.from('image'));
 const b=runwayPayload({...input,model:'gen4.5',seed:42},Buffer.from('image'));
 assert.deepEqual({...a,model:b.model},b);assert.equal(a.duration,5);assert.equal(a.ratio,'1280:720');
});
test('Runway se envía una vez y conserva su tarea antes de consultar',async()=>{
 let calls=0,saved=false;
 const bytes=await runRunway({...input,model:'gen4_turbo',seed:42},Buffer.from('image'),async job=>{saved=job.externalId==='task';},{key:'test-key',sleep:async()=>{},fetcher:async(url,options)=>{
  calls++;if(calls===1){assert.equal(options.method,'POST');return {ok:true,json:async()=>({id:'task'})};}
  if(calls===2){assert.ok(saved);return {ok:true,json:async()=>({status:'SUCCEEDED',output:['https://example.com/result.mp4']})};}
  return {ok:true,body:[Buffer.from('clip')]};
 }});
 assert.equal(calls,3);assert.equal(bytes.toString(),'clip');
});
test('una respuesta de envío ambigua no causa otro cobro automático',async()=>{
 let calls=0;await assert.rejects(runRunway(input,Buffer.from('image'),async()=>{},{key:'test',fetcher:async()=>{calls++;throw new Error('timeout');}}));assert.equal(calls,1);
});

test('los límites admiten céntimos y bloquean valores inválidos',async()=>{
 const {budgetCents}=await import('../scripts/runway-video.mjs');
 assert.equal(budgetCents(),100);assert.equal(budgetCents('0'),0);assert.equal(budgetCents('0.85'),85);assert.equal(budgetCents('1.00'),100);
 for(const value of ['-1','NaN','Infinity','1.001','','1e3'])assert.equal(budgetCents(value),0);
});
