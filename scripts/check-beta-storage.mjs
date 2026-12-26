import {MongoClient} from 'mongodb';
import {randomUUID} from 'node:crypto';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {betaConfig} from './beta/config.mjs';
import {createProjectRepository} from './beta/projects.mjs';
import {demoProject} from '../studio/model.js';
const config=betaConfig();
if(config.database!=='tailorstudio_beta' || !config.mongoUri)throw Error('Configura la base dedicada tailorstudio_beta antes de comprobarla.');
const suffix=randomUUID().replaceAll('-',''),a={userId:'user_checkA'+suffix},b={userId:'user_checkB'+suffix};const ids=[];let client,id,removed=false;
try{
 client=new MongoClient(config.mongoUri,{maxPoolSize:2,serverSelectionTimeoutMS:8000,connectTimeoutMS:8000});await client.connect();
 const repo=createProjectRepository(client.db(config.database).collection('beta_projects'));await repo.ensureIndexes();
 const project=demoProject();project.name='Verificación temporal de almacenamiento';const created=await repo.create(a,project);id=created.project.id;ids.push(id);
 const extra=await Promise.allSettled([repo.create(a,project).then(r=>{ids.push(r.project.id);return r;}),repo.create(a,project).then(r=>{ids.push(r.project.id);return r;})]);assert.equal(extra.filter(r=>r.status==='fulfilled').length,2);
 assert.equal((await repo.list(a)).length,3);assert.deepEqual(await repo.list(b),[]);
 await assert.rejects(repo.get(b,id),e=>e.status===404);await assert.rejects(repo.rename(b,id,{name:'Otro propietario',baseRevision:1}),e=>e.status===404);
 const attempts=await Promise.allSettled([repo.rename(a,id,{name:'Revisión A',baseRevision:1}),repo.rename(a,id,{name:'Revisión B',baseRevision:1})]);
 assert.equal(attempts.filter(r=>r.status==='fulfilled').length,1);assert.equal(attempts.find(r=>r.status==='rejected').reason.status,409);
 await client.close();client=new MongoClient(config.mongoUri,{maxPoolSize:1,serverSelectionTimeoutMS:8000});await client.connect();
 const persisted=await createProjectRepository(client.db(config.database).collection('beta_projects')).get(a,id);assert.equal(persisted.revision,2);
 const result=await client.db(config.database).collection('beta_projects').deleteMany({id:{$in:ids},ownerId:a.userId});assert.equal(result.deletedCount,3);removed=true;
 const report={checkedAt:new Date().toISOString(),database:config.database,remoteMongo:true,ownerIsolation:true,concurrentRevision:true,concurrentProjectSlots:true,persistedAcrossConnections:true,fixtureRemoved:true,clerkSessionTested:false};await mkdir(new URL('../outputs/beta/',import.meta.url),{recursive:true});await writeFile(new URL('../outputs/beta/storage-check.json',import.meta.url),JSON.stringify(report,null,2));console.log(JSON.stringify(report));
}catch(e){console.error(JSON.stringify({storageCheck:'failed',errorType:e.name,code:e.code || null}));process.exitCode=1;}
finally{if(client && id && !removed)try{await client.db(config.database).collection('beta_projects').deleteMany({id:{$in:ids},ownerId:a.userId});}catch{}await client?.close();}
