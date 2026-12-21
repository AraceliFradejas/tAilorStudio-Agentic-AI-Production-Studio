import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';import {join} from 'node:path';import {randomUUID} from 'node:crypto';
import {createAgenticEngine} from '../scripts/agentic/engine.mjs';
import {authorizeCapability,POLICY_VERSION,validateArtifact} from '../scripts/agentic/contracts.mjs';
import {proposalProject} from '../scripts/agentic/service.mjs';
import {ollamaSpecialist} from '../scripts/agentic/provider.mjs';
import {isProject} from '../studio/model.js';
const input=()=>({projectId:randomUUID(),projectVersion:'a'.repeat(64),scenario:'coastal-studio',locale:'es-ES',format:'16:9',model:'test-local'});
const brief={name:'Estudio ficticio',objective:'Mostrar un proceso creativo ficticio.',audience:'Creadores',tone:'Cálido',message:'Una idea toma forma.',assumptions:[],questions:[]};
const script={name:'Una idea toma forma',objective:'Presentación de ficción.',audience:'Creadores',musicPrompt:'Piano instrumental',assumptions:[],questions:[],scenes:[{title:'La idea',narration:'Un espacio para crear.',duration:15,subject:'Una persona adulta ficticia',action:'Dibuja',style:'Editorial',camera:'Plano general',light:'Suave'}]};
const visual={style:'Editorial',palette:'Ámbar',continuity:'Personaje ficticio de espaldas',shots:[{sceneIndex:0,prompt:'Una persona ficticia dibuja junto a una ventana con luz suave.',avoid:'Logos y texto',camera:'Plano medio',light:'Luz lateral cálida'}]};
const results={brief,script,visual};
const decision=r=>({approved:true,stage:r.currentStage,version:r.artifacts[r.currentStage].version,projectVersion:r.projectVersion,qualityVersion:r.artifacts[r.currentStage].quality.version,acknowledgedWarnings:r.artifacts[r.currentStage].quality.issues.map(i=>i.id)});
async function sandbox(fn){const directory=await mkdtemp(join(tmpdir(),'tailor-agentic-'));let engine;try{await fn(directory,async options=>(engine=await createAgenticEngine({directory,...options})));}finally{await engine?.close();await rm(directory,{recursive:true,force:true});}}

test('LangGraph ejecuta tres especialistas, pausa para revisión y genera un proyecto nuevo sin medios',async()=>sandbox(async(_,open)=>{
 const calls=[],engine=await open({generate:async stage=>{calls.push(stage);return {value:results[stage]};}});
 let run=engine.create(input());await engine.idle();run=engine.get(run.id);assert.equal(run.status,'awaiting_review');assert.deepEqual(calls,['brief']);
 assert.throws(()=>proposalProject(run),/Faltan etapas/);
 for(let i=0;i<3;i++){await engine.approve(run.id,decision(run));await engine.idle();run=engine.get(run.id);}
 assert.equal(run.status,'completed');assert.deepEqual(calls,['brief','script','visual']);assert.equal(Object.keys(run.attempts).length,3);
 const p=proposalProject(run).project;assert.ok(isProject(p));assert.equal(p.scenes[0].art.prompt,visual.shots[0].prompt);assert.notEqual(p.id,run.projectId);assert.equal(p.scenes[0].art.assetId,'');
}));
test('un checkpoint SQLite recupera revisiones tras reiniciar sin repetir al especialista anterior',async()=>sandbox(async(_,open)=>{
 const calls=[],generate=async stage=>{calls.push(stage);return {value:results[stage]};};
 let engine=await open({generate}),run=engine.create(input());await engine.idle();run=engine.get(run.id);await engine.close();engine=await open({generate});
 assert.equal(engine.get(run.id).status,'awaiting_review');await engine.approve(run.id,decision(run));await engine.idle();assert.deepEqual(calls,['brief','script']);
}));
test('aprobaciones obsoletas, dobles y simultáneas no repiten llamadas',async()=>sandbox(async(_,open)=>{
 let count=0;const engine=await open({generate:async stage=>{count++;return {value:results[stage]};}});let run=engine.create(input());await engine.idle();run=engine.get(run.id);
 await assert.rejects(engine.approve(run.id,{...decision(run),version:'b'.repeat(64)}),/aprobación/);await assert.rejects(engine.approve(run.id,{...decision(run),projectVersion:'b'.repeat(64)}),/aprobación/);assert.equal(count,1);
 const approvals=await Promise.allSettled([engine.approve(run.id,decision(run)),engine.approve(run.id,decision(run))]);assert.equal(approvals.filter(r=>r.status==='fulfilled').length,1);await engine.idle();assert.equal(count,2);
 await assert.rejects(engine.approve(run.id,decision(run)));assert.equal(count,2);
}));
test('la cancelación se conserva aunque el proveedor devuelva después un resultado',async()=>sandbox(async(_,open)=>{
 let release;const engine=await open({generate:async()=>new Promise(resolve=>release=()=>resolve({value:brief}))});const run=engine.create(input());
 while(!release)await new Promise(r=>setImmediate(r));engine.cancel(run.id);release();await engine.idle();assert.equal(engine.get(run.id).status,'cancelled');assert.deepEqual(engine.get(run.id).artifacts,{});
}));
test('un fallo de contrato detiene la etapa sin reintentar ni continuar',async()=>sandbox(async(_,open)=>{
 let calls=0;const engine=await open({generate:async()=>{calls++;return {value:{...brief,tools:['paid.generate']}};}});const run=engine.create(input());await engine.idle();assert.equal(engine.get(run.id).status,'failed');assert.equal(calls,1);await assert.rejects(engine.approve(run.id,{approved:true}));
}));
test('el servidor rechaza escenarios libres, permisos inyectados y modelos cloud',async()=>sandbox(async(_,open)=>{
 let calls=0;const engine=await open({generate:async()=>{calls++;return {value:brief};}});
 for(const body of [{...input(),scenario:'clonar-persona-real'},{...input(),tools:['shell']},{...input(),model:'qwen:cloud'},{...input(),projectVersion:'invalid'}])assert.throws(()=>engine.create(body));assert.equal(calls,0);
}));
test('una capacidad de medios o política desconocida se deniega antes de cualquier red',async()=>{
 let calls=0;const run={policyVersion:POLICY_VERSION,scenario:'coastal-studio',locale:'es-ES'};
 assert.throws(()=>authorizeCapability(run,'paid.video'),/no permitida/);
 await assert.rejects(ollamaSpecialist('brief',{...run,policyVersion:'unknown'},{fetcher:async()=>{calls++;}}),/bloqueada/);assert.equal(calls,0);
});
test('el guion debe sumar 15 segundos y la dirección debe conservar número y orden de escenas',()=>{
 assert.throws(()=>validateArtifact('script',{...script,scenes:[{...script.scenes[0],duration:14}]},{}));
 assert.throws(()=>validateArtifact('visual',{...visual,shots:[{...visual.shots[0],sceneIndex:1}]},{artifacts:{script:{value:script}}}));
});

test('una caída real del proceso marca el envío pendiente como interrumpido y no lo reenvía',async()=>sandbox(async(directory,open)=>{
 const {spawn}=await import('node:child_process');
 const moduleUrl=new URL('../scripts/agentic/engine.mjs',import.meta.url).href;
 const source=`import {createAgenticEngine} from ${JSON.stringify(moduleUrl)};const engine=await createAgenticEngine({directory:${JSON.stringify(directory)},generate:async(_,run)=>{console.log('STARTED '+run.id);await new Promise(()=>{});}});engine.create(${JSON.stringify(input())});setInterval(()=>{},1000);`;
 const child=spawn(process.execPath,['--input-type=module','-e',source],{stdio:['ignore','pipe','pipe']});
 const id=await new Promise((resolve,reject)=>{let output='';const timer=setTimeout(()=>{child.kill('SIGKILL');reject(new Error('Child did not start'));},10000);child.stdout.on('data',chunk=>{output+=chunk;const match=output.match(/STARTED ([0-9a-f-]+)/);if(match){clearTimeout(timer);resolve(match[1]);}});child.on('error',reject);});
 await new Promise(resolve=>{child.once('close',resolve);child.kill('SIGKILL');});
 let calls=0;const engine=await open({generate:async()=>{calls++;return {value:brief};}});
 assert.equal(engine.get(id).status,'interrupted');assert.equal(engine.get(id).attempts.brief,'started');assert.equal(calls,0);await assert.rejects(engine.approve(id,{approved:true}));assert.equal(calls,0);
}));
test('el adaptador solo consulta Ollama local y no expone herramientas al modelo',async()=>{
 const requests=[];const run={...input(),policyVersion:POLICY_VERSION,artifacts:{}};
 const response=await ollamaSpecialist('brief',run,{fetcher:async(url,options)=>{
  requests.push({url,options});return url.endsWith('/api/tags')?{ok:true,json:async()=>({models:[{name:'test-local'}]})}:{ok:true,json:async()=>({message:{content:JSON.stringify(brief)},eval_count:100,prompt_eval_count:50})};
 }});
 assert.equal(requests.length,2);assert.ok(requests.every(r=>r.url.startsWith('http://127.0.0.1:11434/')));
 const payload=JSON.parse(requests[1].options.body);assert.equal(payload.tools,undefined);assert.equal(payload.stream,false);assert.equal(payload.options.num_predict,2200);assert.deepEqual(response.value,brief);
});

const correction=(r,value)=>({stage:r.currentStage,version:r.artifacts[r.currentStage].version,projectVersion:r.projectVersion,value,confirmFictional:true});
test('una corrección versionada llega al siguiente especialista sin repetir la llamada anterior',async()=>sandbox(async(_,open)=>{
 const inputs=[],engine=await open({generate:async(stage,run)=>{inputs.push({stage,brief:run.artifacts.brief?.value});return {value:results[stage]};}});
 let r=engine.create(input());await engine.idle();r=engine.get(r.id);const stale=decision(r),newBrief={...brief,objective:'Mostrar cómo un estudio ficticio convierte una idea en bocetos y en una propuesta visual.'};
 r=await engine.revise(r.id,correction(r,newBrief));assert.equal(inputs.length,1);assert.equal(r.revisions.brief.length,1);assert.notEqual(r.artifacts.brief.version,stale.version);
 await assert.rejects(engine.approve(r.id,stale),/aprobación/);await engine.approve(r.id,decision(r));await engine.idle();r=engine.get(r.id);
 assert.equal(inputs.length,2);assert.equal(inputs[1].brief.objective,newBrief.objective);assert.equal(r.approvals.brief,decision({...r,currentStage:'brief'}).version);assert.equal(r.currentStage,'script');
}));
test('restaurar contenido anterior crea una versión nueva y el historial sobrevive al reinicio',async()=>sandbox(async(_,open)=>{
 const generate=async stage=>({value:results[stage]});let engine=await open({generate}),r=engine.create(input());await engine.idle();r=engine.get(r.id);const first=r.artifacts.brief.version;
 r=await engine.revise(r.id,correction(r,{...brief,message:'Las ideas ficticias se convierten en planos revisables.'}));r=await engine.revise(r.id,correction(r,brief));
 assert.notEqual(r.artifacts.brief.version,first);assert.equal(r.revisions.brief.length,2);const version=r.artifacts.brief.version;
 await engine.close();engine=await open({generate});const restored=engine.get(r.id);assert.equal(restored.artifacts.brief.version,version);assert.equal(restored.revisions.brief.length,2);assert.deepEqual(restored.artifacts.brief.value,brief);
}));
test('dos correcciones simultáneas no sobrescriben silenciosamente la primera',async()=>sandbox(async(_,open)=>{
 const engine=await open({generate:async stage=>({value:results[stage]})});let r=engine.create(input());await engine.idle();r=engine.get(r.id);
 const settled=await Promise.allSettled([engine.revise(r.id,correction(r,{...brief,message:'Una primera propuesta nueva.'})),engine.revise(r.id,correction(r,{...brief,message:'Una segunda propuesta nueva.'}))]);
 assert.equal(settled.filter(v=>v.status==='fulfilled').length,1);assert.equal(engine.get(r.id).revisions.brief.length,1);
}));
test('corregir exige contrato válido, etapa pendiente, versión y confirmación de alcance',async()=>sandbox(async(_,open)=>{
 let calls=0;const engine=await open({generate:async stage=>{calls++;return {value:results[stage]};}});let r=engine.create(input());await engine.idle();r=engine.get(r.id);
 for(const body of [{...correction(r,brief),confirmFictional:false},{...correction(r,brief),projectVersion:'f'.repeat(64)},correction(r,{...brief,tools:['shell']}),{...correction(r,brief),stage:'script'}])await assert.rejects(engine.revise(r.id,body));
 assert.equal(engine.get(r.id).artifacts.brief.version,r.artifacts.brief.version);assert.equal(calls,1);
 await engine.approve(r.id,decision(r));await engine.idle();r=engine.get(r.id);
 await assert.rejects(engine.revise(r.id,correction(r,{...script,scenes:[{...script.scenes[0],duration:14}]})));assert.equal(calls,2);assert.equal(engine.get(r.id).revisions,undefined);
}));
test('los avisos editoriales se reconocen explícitamente por versión antes de aprobar',async()=>sandbox(async(_,open)=>{
 const engine=await open({generate:async stage=>({value:stage==='brief'?{...brief,objective:'Breve',message:'Idea'}:results[stage]})});let r=engine.create(input());await engine.idle();r=engine.get(r.id);const d=decision(r);assert.equal(d.acknowledgedWarnings.length,2);
 for(const bad of [{...d,acknowledgedWarnings:[]},{...d,qualityVersion:'other'},{...d,acknowledgedWarnings:[d.acknowledgedWarnings[0],d.acknowledgedWarnings[0]]}])await assert.rejects(engine.approve(r.id,bad),/observaciones/);
 await engine.approve(r.id,d);await engine.idle();assert.equal(engine.get(r.id).qualityReviews.brief.artifactVersion,d.version);
}));
test('el historial acota el número de correcciones sin consumir llamadas de modelo',async()=>sandbox(async(_,open)=>{
 let calls=0;const engine=await open({generate:async()=>{calls++;return {value:brief};}});let r=engine.create(input());await engine.idle();r=engine.get(r.id);
 for(let i=0;i<10;i++)r=await engine.revise(r.id,correction(r,{...brief,message:'Mensaje ficticio de la revisión '+i}));
 await assert.rejects(engine.revise(r.id,correction(r,{...brief,message:'Otra versión'})),/diez/);assert.equal(calls,1);assert.equal(engine.get(r.id).revisions.brief.length,10);
}));
test('un recorrido completado sigue siendo de lectura y no acepta correcciones retroactivas',async()=>sandbox(async(_,open)=>{
 const engine=await open({generate:async stage=>({value:results[stage]})});let r=engine.create(input());await engine.idle();r=engine.get(r.id);
 for(let i=0;i<3;i++){await engine.approve(r.id,decision(r));await engine.idle();r=engine.get(r.id);}
 await assert.rejects(engine.revise(r.id,correction(r,visual)));assert.ok(isProject(proposalProject(engine.get(r.id)).project));
}));
