import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {betaConfig,BetaError} from '../scripts/beta/config.mjs';
import {createBetaAuth} from '../scripts/beta/auth.mjs';
import {createProjectRepository,cloudProject} from '../scripts/beta/projects.mjs';
import {createBetaApi} from '../scripts/beta/api.mjs';
import {demoProject} from '../studio/model.js';
import {artSettings} from '../studio/art.js';
import {defaultAudio} from '../studio/audio.js';
const env={BETA_ORIGIN:'http://localhost:3001',CLERK_SECRET_KEY:'sk_test_private',CLERK_PUBLISHABLE_KEY:'pk_test_public',CLERK_FRONTEND_API:'https://example.clerk.accounts.dev',MONGODB_URI:'mongodb+srv://PRIVATE',MONGODB_DB:'tailorstudio_beta',BETA_ALLOWED_USER_IDS:'user_A,user_B',BETA_ADMIN_USER_IDS:'user_A,user_other'};
const config=betaConfig(env),a={userId:'user_A',admin:true},b={userId:'user_B',admin:false};
// Query-contract double. A separate opt-in check runs these boundaries against Atlas.
function collection(){const docs=[];const matches=(doc,filter)=>Object.entries(filter).every(([k,v])=>doc[k]===v);return {docs,createIndex:async()=>{},async insertOne(doc){if(docs.some(d=>d.ownerId===doc.ownerId && d.slot===doc.slot)){const e=new Error('duplicate slot');e.code=11000;e.keyPattern={ownerId:1,slot:1};throw e;}docs.push(structuredClone(doc));},async findOne(filter){return structuredClone(docs.find(d=>matches(d,filter)) || null);},find(filter,{projection}={}){let result=docs.filter(d=>matches(d,filter));return {sort(){result.sort((a,b)=>b.savedAt.localeCompare(a.savedAt)||a.id.localeCompare(b.id));return this;},limit(n){result=result.slice(0,n);return this;},async toArray(){return result.map(d=>Object.fromEntries(Object.keys(projection).filter(k=>projection[k]===1).map(k=>[k,d[k]])));}};},async findOneAndUpdate(filter,update){const doc=docs.find(d=>matches(d,filter));if(!doc)return null;for(const [key,value]of Object.entries(update.$set)){if(key.startsWith('project.'))doc.project[key.slice(8)]=value;else doc[key]=value;}doc.revision+=update.$inc.revision;return structuredClone(doc);}};}
function authClient({signedIn=true,status='active',email='verified',banned=false,locked=false,subject='user_A',sessionUser=subject}={}){return {async authenticateRequest(req,options){assert.deepEqual(options.authorizedParties,[env.BETA_ORIGIN]);assert.equal(options.issuer,env.CLERK_FRONTEND_API);assert.equal(options.acceptsToken,'session_token');return {isSignedIn:signedIn,toAuth:()=>({userId:subject,sessionId:'sess_A'})};},users:{async getUser(){return {primaryEmailAddressId:'mail_A',emailAddresses:[{id:'mail_A',verification:{status:email}}],banned,locked};}},sessions:{async getSession(){return {status,userId:sessionUser};}}};}
const req=(path,body,{method=body?'POST':'GET',origin=config.origin,...headers}={})=>new Request(config.origin+path,{method,headers:{...(origin?{origin}:{}),...(body?{'Content-Type':'application/json'}:{}),...headers},...(body?{body:JSON.stringify(body)}:{})});
test('la configuración incompleta cierra el acceso y no filtra claves de servidor',async()=>{
 const missing=betaConfig({MONGODB_URI:env.MONGODB_URI});assert.equal(missing.ready,false);assert.equal(missing.publishableKey,'');
 const api=createBetaApi({config:missing,authenticate:createBetaAuth(missing),store:{projects(){throw Error('must not query');}}});
 const response=await api(req('/api/beta/config'));const json=await response.json();assert.equal(json.ready,false);assert.equal(JSON.stringify(json).includes('PRIVATE'),false);
 assert.equal((await api(req('/api/beta/me'))).status,503);
 for(const origin of ['http://evil.example','https://user:pass@example.com','https://example.com/path','https://example.com/?secret=1'])assert.throws(()=>betaConfig({...env,BETA_ORIGIN:origin}));
 assert.equal(config.admins.has('user_other'),false);
});
test('la autenticación exige sesión de Clerk, invitación, correo verificado y cuenta activa',async()=>{
 const authenticate=createBetaAuth(config,{client:authClient()});assert.deepEqual(await authenticate(req('/api/beta/me')),a);
 for(const options of [{signedIn:false},{subject:'user_notinvited'},{status:'revoked'},{email:'unverified'},{banned:true},{locked:true},{sessionUser:'user_B'}])await assert.rejects(createBetaAuth(config,{client:authClient(options)})(req('/api/beta/me')),e=>[401,403].includes(e.status));
 const broken=authClient();broken.sessions.getSession=async()=>{throw Error('SECRET');};await assert.rejects(createBetaAuth(config,{client:broken})(req('/api/beta/me')),e=>e.status===503&&!e.message.includes('SECRET'));
});
test('importar retira medios, aprobaciones e identificadores locales sin tocar el original',()=>{
 const p=demoProject(),id=randomUUID();p.ownerId='user_other';p.production={sourceRunId:id};p.scenes[0].art={...artSettings(p.scenes[0]),assetId:'local-only',fileName:`scene-${id}.png`,videoJobId:id,jobId:id,referenceBasis:'old'};p.audio={...defaultAudio(),voiceJobId:id,musicJobId:id};const before=structuredClone(p),copy=cloudProject(p);
 assert.deepEqual(p,before);assert.notEqual(copy.id,p.id);assert.notEqual(copy.scenes[0].id,p.scenes[0].id);assert.equal(copy.ownerId,undefined);assert.equal(copy.production,undefined);assert.equal(copy.scenes[0].art.videoJobId,undefined);assert.equal(copy.scenes[0].art.assetId,'');assert.equal(copy.audio.voiceJobId,undefined);assert.equal(copy.scenes[0].narration,p.scenes[0].narration);
});
test('todos los accesos a proyectos filtran por propietario y el renombrado usa una revisión atómica',async()=>{
 const c=collection(),repo=createProjectRepository(c),first=await repo.create(a,demoProject()),id=first.project.id;
 assert.equal((await repo.list(a)).length,1);assert.deepEqual(await repo.list(b),[]);
 await assert.rejects(repo.get(b,id),e=>e.status===404);await assert.rejects(repo.rename(b,id,{name:'Stolen',baseRevision:1}),e=>e.status===404);
 const attempts=await Promise.allSettled([repo.rename(a,id,{name:'Version A',baseRevision:1}),repo.rename(a,id,{name:'Version B',baseRevision:1})]);assert.equal(attempts.filter(r=>r.status==='fulfilled').length,1);assert.equal(attempts.find(r=>r.status==='rejected').reason.status,409);assert.equal((await repo.get(a,id)).revision,2);
 const summary=(await repo.list(a))[0];assert.equal(summary.ownerId,undefined);assert.equal(summary.project,undefined);assert.equal(c.docs[0].ownerId,'user_A');
 await assert.rejects(repo.get({},id),e=>e.status===401);await assert.rejects(repo.get(a,'../../.env'),e=>e.status===404);
});
test('la API bloquea falsificación de propietario, origen externo y todas las rutas de generación',async()=>{
 const c=collection(),repo=createProjectRepository(c);let authCalls=0,storeCalls=0;
 const api=createBetaApi({config,authenticate:async request=>{authCalls++;return request.headers.get('x-test-user')==='B'?b:a;},store:{async projects(){storeCalls++;return repo;}}});
 for(const path of ['/api/image/jobs','/api/video/comparison','/api/audio/jobs','/api/native-render/jobs','/api/christmas-production','/api/project-history','/api/agentic/runs'])assert.equal((await api(req(path,{confirmCost:true}))).status,404);
 assert.equal(authCalls,0);assert.equal(storeCalls,0);
 const bad=await api(req('/api/beta/projects',{project:demoProject()},{origin:'https://evil.example'}));assert.equal(bad.status,403);assert.equal(authCalls,0);
 assert.equal((await api(req('/api/beta/projects',{project:demoProject()},{origin:''}))).status,403);
 assert.equal((await api(req('/api/beta/projects',{project:demoProject(),ownerId:'user_B'}))).status,400);
 const project=demoProject();project.ownerId='user_B';const created=await api(req('/api/beta/projects',{project}));assert.equal(created.status,201);const data=await created.json(),id=data.project.id;
 assert.equal((await api(req('/api/beta/projects/'+id,undefined,{'x-test-user':'B'}))).status,404);
 assert.deepEqual((await (await api(req('/api/beta/projects',undefined,{'x-test-user':'B'}))).json()).projects,[]);
 const changed=await api(req('/api/beta/projects/'+id,{name:'Changed',baseRevision:1},{method:'PATCH'}));assert.equal(changed.status,200);
 assert.equal((await api(req('/api/beta/projects/'+id,{name:'Stale',baseRevision:1},{method:'PATCH'}))).status,409);
 assert.equal((await (await api(req('/api/beta/me'))).json()).generationEnabled,false);
});
test('la API limita el tamaño y devuelve errores de infraestructura sin detalles privados',async()=>{
 const api=createBetaApi({config,authenticate:async()=>a,store:{async projects(){throw Error('mongodb+srv://SECRET');}}});const response=await api(req('/api/beta/projects'));assert.equal(response.status,503);assert.equal((await response.text()).includes('SECRET'),false);
 const repo=createProjectRepository(collection()),working=createBetaApi({config,authenticate:async()=>a,store:{projects:async()=>repo}});
 assert.equal((await working(req('/api/beta/projects',{project:'x'.repeat(270000)}))).status,413);
 assert.equal((await working(req('/api/beta/projects',[]))).status,400);
});

test('la capacidad gratuita limita cada propietario a veinte proyectos incluso con altas concurrentes',async()=>{
 const c=collection(),repo=createProjectRepository(c);const results=await Promise.allSettled(Array.from({length:22},()=>repo.create(a,demoProject())));
 assert.equal(results.filter(r=>r.status==='fulfilled').length,20);assert.equal(results.filter(r=>r.status==='rejected'&&r.reason.status===409&&r.reason.code==='PROJECT_LIMIT').length,2);
 assert.equal(new Set(c.docs.map(d=>d.slot)).size,20);assert.equal((await repo.list(a)).length,20);await repo.create(b,demoProject());assert.equal((await repo.list(b)).length,1);
});
