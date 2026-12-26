import test from 'node:test';
import assert from 'node:assert/strict';
import {createBetaAuth} from '../scripts/beta/auth.mjs';
import {createBetaApi} from '../scripts/beta/api.mjs';
import {createInvitationRepository} from '../scripts/beta/invitations.mjs';
const origin='http://localhost:3001';
test('a verified identity can accept an invitation without being admitted; membership grants no admin role',async()=>{
 let admitted=false;const config={ready:true,origin,frontend:'https://auth.example.com',allowed:new Set(['user_admin']),admins:new Set(['user_admin'])};
 const client={authenticateRequest:async()=>({isSignedIn:true,toAuth:()=>({userId:'user_test',sessionId:'session_test'})}),users:{getUser:async()=>({primaryEmailAddressId:'mail',emailAddresses:[{id:'mail',emailAddress:'Test@Example.test',verification:{status:'verified'}}]})},sessions:{getSession:async()=>({status:'active',userId:'user_test'})}};
 const authenticate=createBetaAuth(config,{client,member:async actor=>{assert.equal(actor.email,'test@example.test');return admitted;}});
 assert.deepEqual(await authenticate.identity(new Request(origin)),{userId:'user_test',email:'test@example.test'});
 await assert.rejects(authenticate(new Request(origin)),e=>e.status===403);admitted=true;assert.deepEqual(await authenticate(new Request(origin)),{userId:'user_test',admin:false});admitted=false;await assert.rejects(authenticate(new Request(origin)),e=>e.status===403);
 client.users.getUser=async()=>({primaryEmailAddressId:'mail',emailAddresses:[{id:'mail',emailAddress:'test@example.test',verification:{status:'unverified'}}]});await assert.rejects(authenticate.identity(new Request(origin)),e=>e.status===403);
});
test('invitation API distinguishes authenticated identity, admin permission and strict request bodies',async()=>{
 let admin=false,calls=0;const authenticate=async()=>({userId:'user_test',admin});authenticate.identity=async()=>({userId:'user_test',email:'test@example.test'});
 const api=createBetaApi({config:{origin,communityEnabled:true},authenticate,store:{invitations:async()=>({list:async()=>({}),issue:async()=>{calls++;return {emailSent:false};},accept:async(token,identity)=>{calls++;assert.equal(token,'test-token');assert.equal(identity.userId,'user_test');return {accessGranted:true};},revoke:async()=>({revoked:true})})}});
 const request=(path,body,method=body?'POST':'GET',otherOrigin=origin)=>api(new Request(origin+path,{method,headers:{Origin:otherOrigin,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})}));
 assert.equal((await request('/api/beta/invitations')).status,403);assert.equal(calls,0);
 assert.equal((await request('/api/beta/invitations/accept',{token:'test-token',admin:true})).status,400);
 assert.equal((await request('/api/beta/invitations/accept',{token:'test-token'},'POST','https://other.example')).status,403);
 assert.equal((await request('/api/beta/invitations/accept',{token:'test-token'})).status,200);
 admin=true;assert.equal((await request('/api/beta/invitations',{applicationId:'bad'})).status,400);
 assert.equal((await request('/api/beta/invitations',{applicationId:'a'.repeat(36),email:'other@example.test'})).status,400);
 assert.equal((await request('/api/beta/invitations',{applicationId:'a'.repeat(36)})).status,201);
 assert.equal((await request('/api/beta/invitations/'+ 'a'.repeat(36),null,'DELETE')).status,200);
});
test('invalid tokens and unselected applications never create access',async()=>{
 let touched=0;const repo=createInvitationRepository({findOne:async()=>null,updateMany:async()=>{touched++;}},{findOne:async()=>null},{origin,allowed:new Set()});
 for(const token of ['',null,'x'.repeat(500),'../secret'])await assert.rejects(repo.accept(token,{userId:'user_test',email:'test@example.test'}),e=>e.status===400);
 assert.equal(touched,0);await assert.rejects(repo.issue('missing'),e=>e.status===409);await assert.rejects(repo.accept('a'.repeat(43),{userId:'user_test',email:'test@example.test'}),e=>e.status===410);
});
