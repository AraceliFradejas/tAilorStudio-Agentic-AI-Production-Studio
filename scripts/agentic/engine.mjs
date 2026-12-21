import {Annotation,StateGraph,START,END,interrupt,Command} from '@langchain/langgraph';
import {SqliteSaver} from '@langchain/langgraph-checkpoint-sqlite';
import {mkdir,chmod} from 'node:fs/promises';
import {join} from 'node:path';
import {randomUUID,createHash} from 'node:crypto';
import {ApiError} from '../briefing-api.mjs';
import {POLICY_VERSION,STAGES,FIXTURES,validateArtifact,assertPilot,authorizeCapability} from './contracts.mjs';
import {ollamaSpecialist} from './provider.mjs';
const uuid=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
const revision=/^[0-9a-f]{64}$/;
export const artifactVersion=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
export async function createAgenticEngine({directory,generate=ollamaSpecialist}={}){
 await mkdir(directory,{recursive:true,mode:0o700});
 const path=join(directory,'runs.sqlite'),saver=SqliteSaver.fromConnString(path),db=saver.db;await chmod(path,0o600);
 db.pragma('journal_mode = WAL');db.pragma('busy_timeout = 5000');
 db.exec('CREATE TABLE IF NOT EXISTS studio_runs (id TEXT PRIMARY KEY, project_id TEXT NOT NULL, payload TEXT NOT NULL)');
 const read=db.prepare('SELECT payload FROM studio_runs WHERE id=?'),write=db.prepare('INSERT OR REPLACE INTO studio_runs VALUES (?,?,?)');
 const get=id=>{if(!uuid.test(id))throw new ApiError(400,'Referencia de recorrido no válida.');const row=read.get(id);if(!row)throw new ApiError(404,'Recorrido no encontrado.');const run=JSON.parse(row.payload);assertPilot(run);return run;};
 const save=run=>{run.updatedAt=new Date().toISOString();write.run(run.id,run.projectId,JSON.stringify(run));return run;};
 const event=(run,type,stage)=>run.events.push({type,stage:stage || null,at:new Date().toISOString()});
 for(const row of db.prepare('SELECT payload FROM studio_runs').all()){
  const run=JSON.parse(row.payload);if(run.status==='running'){run.status='interrupted';run.error='Ejecución interrumpida. No se reenviará automáticamente.';event(run,'interrupted');save(run);}
 }
 let active=null,closed=false;
 const State=Annotation.Root({runId:Annotation(),brief:Annotation(),script:Annotation(),visual:Annotation()});
 const builder=new StateGraph(State);
 for(const stage of STAGES){
  builder.addNode(`${stage}_generate`,async(state,config)=>{
   let run=get(state.runId);authorizeCapability(run,'local.text');
   if(run.status==='cancelled')throw new Error('Recorrido cancelado.');
   if(run.attempts[stage]==='completed')return {[stage]:run.artifacts[stage].value};
   if(run.attempts[stage] || Object.keys(run.attempts).length>=3)throw new Error('Etapa ya enviada o límite de llamadas alcanzado. No se repite.');
   const index=STAGES.indexOf(stage);if(index && !run.approvals[STAGES[index-1]])throw new Error('Falta la revisión de la etapa anterior.');
   run.attempts[stage]='started';run.currentStage=stage;event(run,'specialist_started',stage);save(run);
   const result=await generate(stage,structuredClone(run),{signal:config.signal});
   run=get(state.runId);if(run.status==='cancelled')throw new Error('Recorrido cancelado.');
   const value=validateArtifact(stage,result.value,run);
   run.artifacts[stage]={value,version:artifactVersion(value),usage:result.usage || {}};run.attempts[stage]='completed';event(run,'proposal_ready',stage);save(run);
   return {[stage]:value};
  },{retryPolicy:{maxAttempts:1}});
  builder.addNode(`${stage}_review`,state=>{
   const run=get(state.runId),artifact=run.artifacts[stage];
   const decision=interrupt({stage,version:artifact.version});
   if(decision?.approved!==true || decision.version!==artifact.version || run.approvals[stage]!==artifact.version)throw new Error('Aprobación no válida para esta versión.');
   return {};
  });
 }
 builder.addEdge(START,'brief_generate');
 STAGES.forEach((stage,i)=>{builder.addEdge(`${stage}_generate`,`${stage}_review`);builder.addEdge(`${stage}_review`,STAGES[i+1]?`${STAGES[i+1]}_generate`:END);});
 const graph=builder.compile({checkpointer:saver});
 const config=id=>({configurable:{thread_id:id},recursionLimit:20,signal:active?.controller.signal});
 async function drive(id,input){
  try{
   await graph.invoke(input,config(id));
   const run=get(id);if(run.status==='cancelled')return;
   const snapshot=await graph.getState(config(id));
   run.status=snapshot.next.length?'awaiting_review':'completed';event(run,run.status,run.currentStage);save(run);
  }catch(error){const run=get(id);if(run.status!=='cancelled'){run.status='failed';run.error=error instanceof ApiError?error.message:'La etapa no pudo completarse. No se repetirá automáticamente.';event(run,'failed',run.currentStage);save(run);}}
  finally{if(active?.id===id)active=null;}
 }
 function launch(id,input){if(active || closed)throw new ApiError(409,'Hay otro especialista trabajando. Espera a que termine.');active={id,controller:new AbortController()};active.promise=drive(id,input);}
 function validateCreate(body){
  const keys=['projectId','projectVersion','scenario','locale','format','model'];
  if(!body || Object.keys(body).some(k=>!keys.includes(k)) || !uuid.test(body.projectId) || !revision.test(body.projectVersion) || !Object.hasOwn(FIXTURES,body.scenario) || !['es-ES','en-US'].includes(body.locale) || !['16:9','9:16'].includes(body.format) || typeof body.model!=='string' || !body.model.trim() || body.model.length>200 || /cloud/i.test(body.model))throw new ApiError(400,'El piloto solo admite escenarios ficticios revisados y modelos locales.');
 }
 return {
  graph,
  info:()=>({framework:'LangGraph',policyVersion:POLICY_VERSION,scenarios:Object.entries(FIXTURES).map(([id,f])=>({id,label:f.label})),maxCalls:3,mediaGeneration:false}),
  get,
  list:projectId=>{if(!uuid.test(projectId))throw new ApiError(400,'Proyecto no válido.');return db.prepare('SELECT payload FROM studio_runs WHERE project_id=? ORDER BY rowid DESC LIMIT 10').all(projectId).map(row=>JSON.parse(row.payload));},
  create(body){validateCreate(body);if(active || closed)throw new ApiError(409,'Hay otro especialista trabajando. Espera a que termine.');if(db.prepare('SELECT count(*) AS n FROM studio_runs').get().n>=500)throw new ApiError(409,'Límite local de recorridos alcanzado.');
   const run={...body,id:randomUUID(),policyVersion:POLICY_VERSION,status:'running',currentStage:'brief',attempts:{},artifacts:{},approvals:{},events:[],createdAt:new Date().toISOString()};event(run,'created');save(run);launch(run.id,{runId:run.id});return get(run.id);
  },
  async approve(id,body){
   if(active || closed)throw new ApiError(409,'Hay otro especialista trabajando. Espera a que termine.');
   const run=get(id);if(!body || Object.keys(body).some(k=>!['stage','version','projectVersion','approved'].includes(k)) || body.approved!==true || run.status!=='awaiting_review' || body.stage!==run.currentStage || body.version!==run.artifacts[run.currentStage]?.version || body.projectVersion!==run.projectVersion)throw new ApiError(409,'La aprobación no corresponde a la propuesta o al proyecto actual.');
   // Reserve execution before awaiting checkpoint access; concurrent approvals cannot both resume.
   active={id,controller:new AbortController()};
   try{
    const snapshot=await graph.getState(config(id));if(!snapshot.next.includes(`${run.currentStage}_review`))throw new ApiError(409,'El checkpoint no coincide con la revisión pendiente.');
    const latest=get(id);if(latest.status!=='awaiting_review')throw new ApiError(409,'El recorrido ya no admite esta aprobación.');
    latest.approvals[body.stage]=body.version;latest.status='running';event(latest,'human_approved',body.stage);save(latest);
    active.promise=drive(id,new Command({resume:{approved:true,version:body.version}}));return get(id);
   }catch(error){active=null;throw error;}
  },
  cancel(id){const run=get(id);if(!['running','awaiting_review'].includes(run.status))throw new ApiError(409,'El recorrido ya está cerrado.');run.status='cancelled';event(run,'cancelled');save(run);if(active?.id===id)active.controller.abort();return run;},
  async idle(){if(active?.promise)await active.promise;},
  async close(){closed=true;if(active){active.controller.abort();await active.promise;}db.close();}
 };
}
