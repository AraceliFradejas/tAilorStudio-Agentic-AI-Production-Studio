import {assembleProject} from './assembly.mjs';
import {SqliteSaver} from '@langchain/langgraph-checkpoint-sqlite';
import {mkdir,chmod} from 'node:fs/promises';
import {join} from 'node:path';
import {randomUUID} from 'node:crypto';
import {ApiError} from '../briefing-api.mjs';
import {artifactVersion} from './engine.mjs';
import {proposalProject} from './service.mjs';
import {audioCents} from '../../studio/audio-generation.js';
export async function createMediaOrchestrator({directory,getRun,adapters}){
 await mkdir(directory,{recursive:true,mode:0o700});const path=join(directory,'media.sqlite'),db=SqliteSaver.fromConnString(path).db;await chmod(path,0o600);
 db.exec('CREATE TABLE IF NOT EXISTS operations (id TEXT PRIMARY KEY, payload TEXT NOT NULL)');
 const save=o=>{db.prepare('INSERT OR REPLACE INTO operations VALUES (?,?)').run(o.id,JSON.stringify(o));return o;};
 const get=id=>{const row=db.prepare('SELECT payload FROM operations WHERE id=?').get(id);if(!row)throw new ApiError(404,'Operación no encontrada.');return JSON.parse(row.payload);};
 const list=id=>db.prepare('SELECT payload FROM operations ORDER BY rowid').all().map(r=>JSON.parse(r.payload)).filter(o=>o.runId===id);
 for(const row of db.prepare('SELECT payload FROM operations').all()){const o=JSON.parse(row.payload);if(o.status==='submitting'){o.status='uncertain';save(o);}}
 function plan(runId,body){
  const run=getRun(runId);proposalProject(run);
  if(!body || Object.keys(body).some(k=>!['kind','scene','provider','sourceId','limitCents'].includes(k)) || !['image','voice','music','video'].includes(body.kind) || !Number.isInteger(body.limitCents) || body.limitCents<1 || body.limitCents>1000)throw new ApiError(400,'Selecciona operación y límite del recorrido (1–1000 céntimos).');
  const script=run.artifacts.script.value,visual=run.artifacts.visual.value,scene=body.scene ?? 0;
  if(!Number.isInteger(scene) || scene<0 || scene>=script.scenes.length)throw new ApiError(400,'Plano no válido.');
  let input,reservedCents,sourceVersion=null;
  if(body.kind==='image'){
   if(!['api','gemini'].includes(body.provider))throw new ApiError(400,'Elige OpenAI o Gemini.');
   input={provider:body.provider,prompt:visual.shots[scene].prompt,avoid:visual.shots[scene].avoid,format:run.format,approvePaid:true};reservedCents=50;
  }else if(body.kind==='voice' || body.kind==='music'){
   input={kind:body.kind,projectId:run.projectId,text:body.kind==='voice'?script.scenes.map(s=>s.narration.trim()).filter(Boolean).join('\n\n'):script.musicPrompt,confirmCost:true,...(body.kind==='voice'?{voice:'Claudia',language:run.locale==='es-ES'?'es':'en',speed:1}:{duration:15})};reservedCents=audioCents(input)+2;
  }else{
   const source=get(body.sourceId || '');if(source.runId!==runId || source.kind!=='image' || source.scene!==scene || source.status!=='accepted')throw new ApiError(409,'Revisa y acepta una imagen de este plano antes de animarla.');
   sourceVersion=source.version;input={projectId:run.projectId,prompt:visual.shots[scene].prompt.slice(0,1000),format:run.format,sourceImageJobId:source.jobId,confirmCost:true};reservedCents=85;
  }
  const data={runId,kind:body.kind,scene,input,reservedCents,limitCents:body.limitCents,sourceId:body.kind==='video'?body.sourceId:null,sourceVersion,artifactVersions:Object.fromEntries(Object.entries(run.artifacts).map(([s,a])=>[s,a.version]))};
  return {...data,version:artifactVersion(data)};
 }
 return {
  list,
  async assemble(runId,selection){return assembleProject({run:getRun(runId),operations:list(runId),selection,verify:async(op,variantId)=>{
   const adapter=adapters[op.kind],job=await adapter.get(op.jobId);if(job.state!=='completed')throw new ApiError(409,'Un medio aceptado ya no está disponible.');
   if(op.kind==='video' && !job.variants?.some(v=>v.id===variantId && v.state==='completed'))throw new ApiError(409,'Selecciona una variante de vídeo completada.');
   await adapter.file(op.kind==='video'?variantId:op.jobId);return job;
  }});},
  prepare(runId,body){const p=plan(runId,body);if(list(runId).length>=50)throw new ApiError(409,'Límite de operaciones alcanzado.');return save({...p,id:randomUUID(),status:'planned',createdAt:new Date().toISOString()});},
  async submit(id,body){
   const o=get(id);if(o.status!=='planned' || body?.version!==o.version || body?.approvePaid!==true || body?.confirmFictional!==true)throw new ApiError(409,'Revisa la operación, su versión, coste y alcance ficticio.');
   const fresh=plan(o.runId,{kind:o.kind,scene:o.scene,provider:o.input.provider,sourceId:o.sourceId,limitCents:o.limitCents});if(fresh.version!==o.version)throw new ApiError(409,'La propuesta cambió.');
   const used=list(o.runId).filter(x=>x.status!=='planned').reduce((n,x)=>n+x.reservedCents,0);if(used+o.reservedCents>o.limitCents)throw new ApiError(409,'Se superaría el límite de este recorrido.');
   // Persist before the first await: concurrent clicks and uncertain submissions never resend.
   o.status='submitting';o.approvedAt=new Date().toISOString();save(o);
   try{const job=await adapters[o.kind].submit(o.input);o.jobId=job.id;o.status='submitted';save(o);}catch{ o.status='uncertain';save(o);throw new ApiError(409,'No se confirmó el envío. No se repetirá; revisa el proveedor y sus límites.');}return o;
  },
  async refresh(id){let o=get(id);if(o.status==='submitted'){const job=await adapters[o.kind].get(o.jobId);o=get(id);if(o.status!=='submitted')return o;o.job=job;if(job.state==='completed')o.status='awaiting_review';else if(['failed','interrupted'].includes(job.state))o.status=job.state;save(o);}return o;},
  review(id,body){const o=get(id);if(o.status!=='awaiting_review' || body?.version!==o.version || !['accept','reject'].includes(body?.decision))throw new ApiError(409,'El resultado no admite esta revisión.');o.status=body.decision==='accept'?'accepted':'rejected';o.reviewedAt=new Date().toISOString();return save(o);},
  close(){db.close();}
 };
}
