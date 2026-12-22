import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';import {join} from 'node:path';import {pathToFileURL} from 'node:url';import {randomUUID} from 'node:crypto';
import {manualProjectCost} from '../scripts/manual-cost.mjs';
import {renderManualCost} from '../studio/manual-cost-ui.js';
import {generationAttribution} from '../studio/generation-attribution.js';
import {validateGeneration,generateOpenAI} from '../scripts/image-providers.mjs';
import {validateComparison,runwayPayload} from '../scripts/runway-video.mjs';
import {validateAudioInput,audioPayload} from '../studio/audio-generation.js';
const projectId=randomUUID(),sceneId=randomUUID(),context={version:'manual-attribution/1',projectId,sceneId};
const image={provider:'api',prompt:'Una estrella marfil sobre una mesa de nogal iluminada lateralmente.',avoid:'Logos',format:'16:9',approvePaid:true};
test('la atribución es opcional, valida proyecto y plano y no sustituye consentimiento',()=>{
 assert.equal(validateGeneration(image).attribution,undefined);assert.deepEqual(validateGeneration({...image,attribution:context}).attribution,context);
 assert.deepEqual(validateComparison({projectId,prompt:'Slow camera',format:'16:9',confirmCost:true,attribution:context}).attribution,context);
 const audio={kind:'voice',projectId,text:'Una idea.',voice:'Claudia',language:'es',speed:1,confirmCost:true,attribution:{version:'manual-attribution/1',projectId}};assert.equal(validateAudioInput(audio).attribution.projectId,projectId);
 for(const a of [{...context,sceneId:'../../.env'},{...context,projectId:'bad'},{...context,extra:true},null])assert.throws(()=>validateGeneration({...image,attribution:a}));
 assert.throws(()=>validateAudioInput({...audio,attribution:context}));assert.throws(()=>generationAttribution(context,{projectId:randomUUID()}));assert.throws(()=>validateGeneration({...image,approvePaid:false,attribution:context}),e=>e.status===403);
});
test('los identificadores de atribución quedan fuera de los payloads enviados al proveedor',async()=>{
 const input=validateGeneration({...image,attribution:context});let payload;
 await generateOpenAI(input,async(_,options)=>{payload=JSON.parse(options.body);return {ok:true,json:async()=>({data:[{b64_json:Buffer.from('fixture').toString('base64')}]})};},{OPENAI_API_KEY:'test',IMAGE_API_MODEL:'model'});
 assert.equal(JSON.stringify(payload).includes(projectId),false);assert.equal(JSON.stringify(payload).includes(sceneId),false);
 assert.equal(audioPayload({kind:'music',model:'model',text:'Instrumental',duration:15,attribution:context}).attribution,undefined);
 assert.equal(runwayPayload({model:'model',prompt:'camera',format:'16:9',seed:1,attribution:context},Buffer.from('image')).attribution,undefined);
});
async function sandbox(fn){const directory=await mkdtemp(join(tmpdir(),'tailor-manual-cost-')),root=pathToFileURL(directory+'/');for(const name of ['images','videos','audio'])await mkdir(join(directory,name));const put=async(folder,job)=>{const path=join(directory,folder,job.id+'.json');await writeFile(path,JSON.stringify(job));return path;};try{await fn({root,put,directory});}finally{await rm(directory,{recursive:true,force:true});}}
test('suma solo atribuciones explícitas, conserva fallos y cuenta una comparación una vez',()=>sandbox(async({root,put})=>{
 const a={id:randomUUID(),provider:'api',state:'failed',reservedCents:50,attribution:context,prompt:'PRIVATE',approvePaid:true};const path=await put('images',a),before=await readFile(path,'utf8');
 const first=randomUUID(),second=randomUUID();await put('videos',{id:randomUUID(),projectId,provider:'runway-comparison',state:'completed',reservedCents:85,attribution:context,variants:[{id:first,estimatedCents:25},{id:second,estimatedCents:60}]});
 for(const id of [first,second])await put('videos',{id,provider:'runway',state:'completed',estimatedCents:60});
 await put('audio',{id:randomUUID(),projectId,kind:'voice',provider:'runway-audio',state:'interrupted',reservedCents:3,attribution:{version:'manual-attribution/1',projectId},text:'PRIVATE AUDIO'});
 await put('images',{id:randomUUID(),provider:'api',state:'completed',reservedCents:500,projectId});
 const r=await manualProjectCost(projectId,{root});assert.equal(r.recordCount,3);assert.equal(r.reservedCents,138);assert.equal(r.sharedAudioReservedCents,3);assert.equal(r.confirmedChargeCents,null);assert.equal(r.acceptedCount,null);assert.equal(r.byKind.find(k=>k.kind==='video').count,1);assert.equal(r.byState.find(s=>s.state==='failed').reservedCents,50);
 assert.equal(JSON.stringify(r).includes('PRIVATE'),false);assert.equal(await readFile(path,'utf8'),before);assert.equal((await manualProjectCost(randomUUID(),{root})).recordCount,0);
 const html=renderManualCost(r,{id:projectId,scenes:[{id:sceneId}]});assert.match(html,/1.38 USD/);assert.match(html,/Generado no significa aceptado/);
}));
test('un registro ilegible o una reserva inválida impiden mostrar un total falso',()=>sandbox(async({root,put,directory})=>{
 const job={id:randomUUID(),provider:'api',state:'completed',reservedCents:-1,attribution:context};await put('images',job);await assert.rejects(manualProjectCost(projectId,{root}),e=>e.status===503);
 job.reservedCents=50;const path=await put('images',job);await writeFile(path,'null');await assert.rejects(manualProjectCost(projectId,{root}),e=>e.status===503);await put('images',job);await writeFile(join(directory,'images',randomUUID()+'.json'),'{bad');await assert.rejects(manualProjectCost(projectId,{root}),e=>e.status===503);
 await assert.rejects(manualProjectCost('../../.env',{root}),e=>e.status===400);
}));
test('el estado vacío no reasigna históricos ni presenta cero como coste completo',()=>sandbox(async({root,put})=>{
 await put('images',{id:randomUUID(),provider:'gemini',state:'completed',reservedCents:50});const r=await manualProjectCost(projectId,{root});assert.equal(r.recordCount,0);assert.equal(r.confirmedChargeCents,null);
 const html=renderManualCost(r,{id:projectId,scenes:[]});assert.match(html,/no significa que el proyecto haya costado cero/);assert.doesNotMatch(html,/0.00 USD/);
}));
