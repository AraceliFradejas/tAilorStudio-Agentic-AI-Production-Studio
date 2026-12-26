import test from 'node:test';
import assert from 'node:assert/strict';
import {communityInput,communityPatch,createCommunityRepository} from '../scripts/beta/community.mjs';
import {createBetaApi} from '../scripts/beta/api.mjs';
const input={kind:'beta',name:'Alex',email:'alex@example.test',message:'Una historia de prueba',language:'es',consent:true,website:''};
test('community input bounds fields, preserves originals and cannot grant roles or publish without consent',()=>{
 const clean=communityInput({...input,email:'Alex@Example.Test',publishConsent:false});assert.equal(clean.email,'alex@example.test');assert.equal(clean.publishConsent,false);assert.equal(communityInput({...input,kind:'question',publishConsent:true}).publishConsent,false);
 for(const patch of [{consent:false},{message:'x'.repeat(2001)},{email:'invalid'},{website:'spam'},{ownerId:'user_other'},{status:'published'},{rating:6,kind:'testimonial'}])assert.throws(()=>communityInput({...input,...patch}));
 assert.throws(()=>communityInput({...input,kind:'testimonial',rating:5}),e=>e.status===401);
 const review=communityInput({...input,kind:'testimonial',rating:1,publishConsent:true},{userId:'user_alex'});assert.equal(review.rating,1);assert.equal(review.userId,'user_alex');
 assert.throws(()=>communityPatch({status:'published',baseRevision:1},'question'));
 assert.throws(()=>communityPatch({status:'published',baseRevision:1,message:'edited'},'testimonial'));
 assert.throws(()=>communityPatch({status:'planned',baseRevision:0},'idea'));
});
test('repository acknowledges duplicates, enforces quota and does not change content when moderating',async()=>{
 const docs=[],date=new Date('2026-12-26T10:00:00Z');let budget=0,deny=false;
 const collection={async insertOne(doc){if(docs.some(x=>x.dedupe===doc.dedupe))throw Object.assign(new Error(),{code:11000});docs.push(doc);},async findOne({id}){return docs.find(x=>x.id===id);},async findOneAndUpdate(query,update){const item=docs.find(x=>x.id===query.id&&x.revision===query.revision);if(!item)return null;Object.assign(item,update.$set);item.revision++;return item;}};
 const buckets={async findOneAndUpdate(){budget++;if(deny)throw Object.assign(new Error(),{code:11000});return {count:budget};}};
 const repo=createCommunityRepository(collection,buckets,{now:()=>date});
 assert.deepEqual(await repo.submit(input),{received:true,emailSent:false});await repo.submit(input);assert.equal(docs.length,1);assert.equal(budget,2);assert.equal(docs[0].status,'received');assert.equal(docs[0].expiresAt-date,90*86400000);
 await assert.rejects(repo.moderate(docs[0].id,{status:'published',baseRevision:1}));
 const review={...input,kind:'testimonial',rating:1,publishConsent:true};await repo.submit(review,{userId:'user_alex'});const item=docs[1];const result=await repo.moderate(item.id,{status:'published',baseRevision:1});assert.equal(result.message,input.message);assert.equal(result.rating,1);assert.equal(result.revision,2);
 await assert.rejects(repo.moderate(item.id,{status:'hidden',baseRevision:1}),e=>e.status===409);deny=true;await assert.rejects(repo.submit({...input,email:'new@example.test'}),e=>e.status===429);
});
test('public community projection exposes only authorised public fields',async()=>{
 let filter,projection;const repo=createCommunityRepository({find(query,options){filter=query;projection=options.projection;return {sort(){return this;},limit(n){assert.equal(n,12);return this;},async toArray(){return [];}};}},{});
 await repo.published();assert.equal(filter.publishConsent,true);assert.ok(filter.expiresAt.$gt instanceof Date);assert.deepEqual(filter.$or,[{kind:'testimonial',status:'published'},{kind:'idea',status:{$in:['planned','available']}}]);assert.deepEqual(Object.keys(projection).sort(),['_id','id','kind','message','name','rating','status']);
});
test('community API enforces admin sessions, participant evidence, same origin and read-only public projection',async()=>{
 let actor={userId:'user_alex',admin:false},hasProjects=false,calls=0;
 const config={origin:'http://localhost:3001',communityEnabled:true},store={async community(){return {async submit(value,principal){calls++;communityInput(value,principal);return {received:true,emailSent:false};},async list(){calls++;return [];},async moderate(){calls++;return {};},async published(){return [];}};},async projects(){return {async list(){return hasProjects?[{}]:[];}};}};
 const api=createBetaApi({config,store,authenticate:async()=>actor});
 const request=(path,body,method=body?'POST':'GET',origin=config.origin)=>api(new Request(config.origin+path,{method,headers:{Origin:origin,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})}));
 assert.equal((await request('/api/beta/community',input)).status,202);
 assert.equal((await request('/api/beta/community')).status,403);assert.equal(calls,1);
 assert.equal((await request('/api/beta/community',{...input,kind:'testimonial',rating:4})).status,403);
 hasProjects=true;assert.equal((await request('/api/beta/community',{...input,kind:'testimonial',rating:4})).status,202);
 assert.equal((await request('/api/beta/community',input,'POST','https://other.example')).status,403);
 actor={...actor,admin:true};assert.equal((await request('/api/beta/community')).status,200);
 assert.equal((await request('/api/beta/community/'+ 'a'.repeat(36),{status:'reviewing',baseRevision:1},'PATCH')).status,200);
 assert.equal((await request('/api/beta/community',{...input,message:'a'.repeat(15000)})).status,413);
 const pub=await request('/api/beta/community/public');assert.deepEqual(await pub.json(),{items:[],enabled:true});
 config.communityEnabled=false;assert.equal((await request('/api/beta/community',input)).status,503);assert.deepEqual(await (await request('/api/beta/community/public')).json(),{items:[],enabled:false});
});
