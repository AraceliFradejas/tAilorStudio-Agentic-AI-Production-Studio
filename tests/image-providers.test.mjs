import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validateGeneration,inspectProviders,generateOpenAI,buildComfyWorkflow,generateComfy,getImageJob} from '../scripts/image-providers.mjs';
const input={provider:'local',prompt:'Una mesa de estudio iluminada lateralmente, sin texto ni personas.',avoid:'Marcas de agua',format:'16:9',checkpoint:'sdxl.safetensors'};
test('la API de pago requiere autorización explícita y rechaza datos inválidos',()=>{
 assert.throws(()=>validateGeneration({...input,provider:'api'}),e=>e.status===403);
 assert.equal(validateGeneration({...input,provider:'api',approvePaid:true}).provider,'api');
 assert.throws(()=>validateGeneration({...input,format:'bad'}));assert.throws(()=>validateGeneration({...input,prompt:'corto'}));
});
test('los estados de proveedor no exponen claves y reflejan disponibilidad',async()=>{
 const status=await inspectProviders(async()=>({ok:true,json:async()=>({CheckpointLoaderSimple:{input:{required:{ckpt_name:[['sdxl.safetensors']]}}}})}),{ENABLE_LOCAL_GENERATION:'true',OPENAI_API_KEY:'secret-test',IMAGE_API_MODEL:'image-model'});
 assert.equal(status.api.ready,true);assert.equal(status.local.ready,true);assert.ok(!JSON.stringify(status).includes('secret-test'));
 const unavailable=await inspectProviders(async()=>{throw new Error();},{});assert.equal(unavailable.local.ready,false);assert.equal(unavailable.api.ready,false);
});
test('el adaptador API solicita una única imagen y no reintenta errores',async()=>{
 let request,count=0;
 const result=await generateOpenAI(input,async(url,options)=>{count++;assert.equal(url,'https://api.openai.com/v1/images/generations');request=JSON.parse(options.body);return {ok:true,json:async()=>({data:[{b64_json:Buffer.from('fixture').toString('base64')}]})};},{OPENAI_API_KEY:'test',IMAGE_API_MODEL:'configured-model'});
 assert.equal(count,1);assert.equal(request.n,1);assert.equal(request.quality,'low');assert.equal(request.size,'1536x1024');assert.ok(request.prompt.includes(input.avoid));assert.equal(result.bytes.toString(),'fixture');
 count=0;await assert.rejects(generateOpenAI(input,async()=>{count++;return {ok:false,status:401};},{OPENAI_API_KEY:'test',IMAGE_API_MODEL:'configured-model'}));assert.equal(count,1);
});
test('el flujo local conserva prompt, negativos, semilla y orientación',()=>{
 const workflow=buildComfyWorkflow({...input,format:'9:16'},input.checkpoint,42);
 assert.equal(workflow['2'].inputs.text,input.prompt);assert.equal(workflow['3'].inputs.text,input.avoid);assert.equal(workflow['4'].inputs.width,576);assert.equal(workflow['4'].inputs.height,1024);assert.equal(workflow['5'].inputs.seed,42);assert.equal(workflow['1'].inputs.ckpt_name,input.checkpoint);
});
test('ComfyUI se envía una vez, conserva id y recupera su archivo',async()=>{
 const calls=[];let progress;
 const fakeFetch=async(url,options)=>{
  calls.push({url,options});
  if(url.includes('object_info'))return {ok:true,json:async()=>({CheckpointLoaderSimple:{input:{required:{ckpt_name:[[input.checkpoint]]}}}})};
  if(url.endsWith('/prompt'))return {ok:true,json:async()=>({prompt_id:'comfy-job'})};
  if(url.includes('/history/'))return {ok:true,json:async()=>({'comfy-job':{status:{completed:true},outputs:{'7':{images:[{filename:'image.png',subfolder:'',type:'output'}]}}}})};
  return {ok:true,arrayBuffer:async()=>new Uint8Array([1,2,3]).buffer};
 };
 const result=await generateComfy(input,async p=>{progress=p;},fakeFetch,async()=>{});
 assert.equal(progress.externalId,'comfy-job');assert.equal(result.bytes.length,3);assert.equal(calls.filter(c=>c.options?.method==='POST').length,1);assert.ok(calls.at(-1).url.includes('/view?'));
});
test('identificadores externos no pueden acceder a rutas arbitrarias',async()=>{
 await assert.rejects(getImageJob('../../.env'),e=>e.status===400);
});

test('Gemini requiere consentimiento y limita la salida a una imagen 1K',async()=>{
 const {generateGemini}=await import('../scripts/image-providers.mjs');
 assert.throws(()=>validateGeneration({...input,provider:'gemini'}),e=>e.status===403);
 let calls=0;
 const result=await generateGemini(input,async(url,options)=>{
  calls++;assert.ok(url.endsWith('/gemini-nano-banana-3:generateContent'));const payload=JSON.parse(options.body);
  assert.equal(payload.generationConfig.candidateCount,1);assert.equal(payload.generationConfig.maxOutputTokens,undefined);assert.equal(payload.generationConfig.imageConfig.imageSize,'1K');
  return {ok:true,json:async()=>({candidates:[{content:{parts:[{inlineData:{mimeType:'image/png',data:Buffer.from('fixture').toString('base64')}}]}}]})};
 },{GEMINI_API_KEY:'test',GEMINI_IMAGE_MODEL:'gemini-nano-banana-3'});
 assert.equal(calls,1);assert.equal(result.bytes.toString(),'fixture');
});
test('la verificación de cuentas no genera contenido ni devuelve claves',async()=>{
 const {inspectConnections}=await import('../scripts/provider-connections.mjs');let calls=0;
 const results=await inspectConnections(async(url,options)=>{calls++;assert.ok(!options.method || options.method==='GET');assert.ok(url.endsWith('/models'));return {ok:true,json:async()=>({data:[{id:'image-model'}]})};},{OPENAI_API_KEY:'private-test',GEMINI_API_KEY:'private-test',ANTHROPIC_API_KEY:'private-test',IMAGE_API_MODEL:'image-model'});
 assert.equal(calls,3);assert.ok(results.every(p=>p.state==='connected'));assert.ok(!JSON.stringify(results).includes('private-test'));
});

test('la configuración activa no consulta ComfyUI ni permite enviar generación local',async()=>{
 let calls=0;const state=await inspectProviders(async()=>{calls++;throw new Error('No debe conectarse');},{});
 assert.equal(calls,0);assert.equal(state.local.ready,false);
 const {submitImageJob}=await import('../scripts/image-providers.mjs');
 await assert.rejects(submitImageJob(input),e=>e.status===410);
});
