import test from 'node:test';
import assert from 'node:assert/strict';
import {mailPreviews,isLocalMailPreview} from '../scripts/beta/mail-preview.mjs';
import {betaNodeHandler} from '../scripts/beta/http.mjs';

test('bilingual editorial previews are fictional, unsent and contain no security tokens',()=>{
 for(const language of ['es','en']){
  const previews=mailPreviews('http://localhost:3001',language);assert.equal(previews.length,18);assert.equal(new Set(previews.map(x=>x.id)).size,18);
  for(const item of previews){assert.equal(item.delivery,'preview');assert.equal(item.language,language);assert.match(item.html,/<!doctype html>/);assert.doesNotMatch(item.html+item.text,/Araceli|Fradejas/);assert.ok(item.subject&&item.text&&item.recipient);assert.doesNotMatch(item.html,/<script|<form|<img|https:\/\/|token=|code=/i);for(const [,href] of item.html.matchAll(/href="([^"]+)"/g))assert.equal(new URL(href).origin,'http://localhost:3001');}
 }
 assert.equal(mailPreviews('http://localhost:3001','xx')[0].language,'es');
 for(const origin of ['javascript:alert(1)','https://user:pass@example.com','https://example.com/path','https://example.com/?token=a'])assert.throws(()=>mailPreviews(origin));
});
test('mail lab requires both loopback peer and local development origin',()=>{
 assert.equal(isLocalMailPreview({origin:'http://localhost:3001'},{socket:{remoteAddress:'127.0.0.1'}}),true);
 assert.equal(isLocalMailPreview({origin:'http://localhost:3001'},{socket:{remoteAddress:'::1'}}),true);
 assert.equal(isLocalMailPreview({origin:'http://localhost:3001'},{socket:{remoteAddress:'198.51.100.1'}}),false);
 assert.equal(isLocalMailPreview({origin:'https://studio.example.com'},{socket:{remoteAddress:'127.0.0.1'}}),false);
 assert.equal(isLocalMailPreview({origin:'http://localhost:3001'},{}),false);
});
test('mail preview routes never invoke accounts or delivery and are unavailable remotely',async()=>{
 async function request(path,{origin='http://localhost:3001',peer='127.0.0.1',method='GET',site}={}){
  let result;const handler=betaNodeHandler({config:{origin,frontend:''},api:()=>{throw new Error('Must not access private API');}});
  await handler({url:path,method,headers:{host:new URL(origin).host,...(site?{'sec-fetch-site':site}:{})},socket:{remoteAddress:peer}},{writeHead(status,headers){result={status,headers};},end(body){result.body=body;}});return result;
 }
 for(const path of ['/mail-preview','/mail-preview.js','/mail-preview.css','/api/beta/mail-preview']){
  assert.equal((await request(path)).status,200);
  assert.equal((await request(path,{peer:'198.51.100.1'})).status,404);
  assert.equal((await request(path,{origin:'https://studio.example.com'})).status,404);
  assert.equal((await request(path,{method:'POST'})).status,404);
  assert.equal((await request(path,{site:'cross-site'})).status,404);
 }
 const data=JSON.parse((await request('/api/beta/mail-preview?language=en')).body);assert.equal(data.sendingEnabled,false);assert.equal(data.previews[0].language,'en');
});
