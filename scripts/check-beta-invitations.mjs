import {MongoClient} from 'mongodb';import {randomUUID} from 'node:crypto';import assert from 'node:assert/strict';import {mkdir,writeFile} from 'node:fs/promises';
import {betaConfig} from './beta/config.mjs';import {createInvitationRepository} from './beta/invitations.mjs';
const config=betaConfig();if(config.database!=='tailorstudio_beta'||!config.mongoUri)throw new Error('Configura la base dedicada de beta.');
const suffix=randomUUID().replaceAll('-',''),admin='user_check'+suffix,testUser='user_test'+suffix,ids=Array.from({length:8},()=>randomUUID());let client,invites,apps;let time=new Date();
try{
 client=new MongoClient(config.mongoUri,{serverSelectionTimeoutMS:8000});await client.connect();const db=client.db(config.database);invites=db.collection('beta_invitation_checks');apps=db.collection('beta_invitation_application_checks');
 const repo=createInvitationRepository(invites,apps,{origin:config.origin,allowed:new Set([admin])},{now:()=>time});await repo.ensureIndexes();
 await apps.insertMany(ids.map((id,i)=>({id,kind:'beta',status:'selected',email:`check-${suffix}-${i}@example.test`,language:'es',expiresAt:new Date(time.getTime()+90*86400000)})));
 const first=await repo.issue(ids[0]),token=first.link.split('#token=')[1];assert.equal(token.length,43);assert.equal(first.emailSent,false);
 const stored=await invites.findOne({id:first.id});assert.notEqual(stored.tokenHash,token);assert.equal(JSON.stringify(stored).includes(token),false);const listed=await repo.list();assert.equal(JSON.stringify(listed).includes(stored.tokenHash),false);assert.equal(JSON.stringify(listed).includes(token),false);
 const identity={userId:testUser,email:`check-${suffix}-0@example.test`};await assert.rejects(repo.accept(token,{...identity,email:'wrong@example.test'}),e=>e.status===403);
 await repo.accept(token,identity);assert.equal(await repo.member(identity),true);await repo.accept(token,identity);await repo.revoke(first.id);assert.equal(await repo.member(identity),false);await assert.rejects(repo.accept(token,identity),e=>e.status===410);
 const expiring=await repo.issue(ids[1]);time=new Date(time.getTime()+8*86400000);await assert.rejects(repo.accept(expiring.link.split('#token=')[1],{userId:testUser,email:`check-${suffix}-1@example.test`}),e=>e.status===410);
 const results=await Promise.allSettled(ids.slice(2).map(id=>repo.issue(id)));assert.equal(results.filter(x=>x.status==='fulfilled').length,4);assert.equal(await invites.countDocuments({active:true}),5);
 const report={checkedAt:new Date().toISOString(),isolatedCheckCollections:true,hashOnlyStorage:true,noTokenInList:true,emailBound:true,acceptanceIdempotent:true,revocationRemovesAccess:true,expiryEnforced:true,concurrentFiveSeatCap:true,emailSent:false,realSessionAcceptanceTested:false};
 await invites.deleteMany({$or:[{userId:admin},{applicationId:{$in:ids}}]});await apps.deleteMany({id:{$in:ids}});report.fixturesRemoved=true;
 await mkdir(new URL('../outputs/beta/',import.meta.url),{recursive:true});await writeFile(new URL('../outputs/beta/invitations-check.json',import.meta.url),JSON.stringify(report,null,2));console.log(JSON.stringify(report));
}catch(e){console.error(JSON.stringify({invitationCheck:'failed',errorType:e.name,code:e.code||null}));process.exitCode=1;}
finally{await invites?.deleteMany({$or:[{userId:admin},{applicationId:{$in:ids}}]}).catch(()=>{});await apps?.deleteMany({id:{$in:ids}}).catch(()=>{});await client?.close();}
