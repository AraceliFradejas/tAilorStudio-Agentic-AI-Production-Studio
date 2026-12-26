import {MongoClient} from 'mongodb';
import {randomUUID} from 'node:crypto';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {betaConfig} from './beta/config.mjs';
import {createCommunityRepository} from './beta/community.mjs';
const config=betaConfig();if(config.database!=='tailorstudio_beta'||!config.mongoUri)throw new Error('Configura la base dedicada de beta.');
const fixture='check-'+randomUUID()+'@example.test';let client,collection;
try{
 client=new MongoClient(config.mongoUri,{maxPoolSize:2,serverSelectionTimeoutMS:8000});await client.connect();
 collection=client.db(config.database).collection('beta_community');const repo=createCommunityRepository(collection,client.db(config.database).collection('beta_community_limits'));await repo.ensureIndexes();
 const idea={kind:'idea',name:'Prueba temporal · no publicar',email:fixture,message:'Propuesta ficticia de comprobación técnica',language:'es',consent:true,publishConsent:true};
 await repo.submit(idea);await repo.submit(idea);await repo.submit({...idea,kind:'question',publishConsent:false});
 const docs=await collection.find({email:fixture}).toArray();assert.equal(docs.length,2);const item=docs.find(x=>x.kind==='idea');
 assert.ok(!(await repo.published()).some(x=>x.id===item.id));
 // Check moderation CAS without publishing fixture content on the real home.
 const attempts=await Promise.allSettled([repo.moderate(item.id,{status:'reviewing',baseRevision:1}),repo.moderate(item.id,{status:'closed',baseRevision:1})]);assert.equal(attempts.filter(x=>x.status==='fulfilled').length,1);assert.equal(attempts.find(x=>x.status==='rejected').reason.status,409);
 const question=docs.find(x=>x.kind==='question');await assert.rejects(repo.moderate(question.id,{status:'published',baseRevision:1}),e=>e.status===400);
 await client.close();client=new MongoClient(config.mongoUri,{maxPoolSize:1,serverSelectionTimeoutMS:8000});await client.connect();collection=client.db(config.database).collection('beta_community');assert.equal(await collection.countDocuments({email:fixture}),2);
 const removed=await collection.deleteMany({email:fixture});assert.equal(removed.deletedCount,2);
 const report={checkedAt:new Date().toISOString(),remoteMongo:true,duplicateSuppression:true,concurrentModeration:true,privateQueryNotPublishable:true,persistedAcrossConnections:true,fixturesRemoved:true,emailSent:false,realSessionTested:false};await mkdir(new URL('../outputs/beta/',import.meta.url),{recursive:true});await writeFile(new URL('../outputs/beta/community-check.json',import.meta.url),JSON.stringify(report,null,2));console.log(JSON.stringify(report));
}catch(error){console.error(JSON.stringify({communityCheck:'failed',errorType:error.name,code:error.code||null}));process.exitCode=1;}
finally{if(collection)await collection.deleteMany({email:fixture}).catch(()=>{});await client?.close();}
