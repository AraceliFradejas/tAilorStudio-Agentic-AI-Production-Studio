import test from 'node:test';
import assert from 'node:assert/strict';
import {betaNodeHandler,betaContentSecurityPolicy} from '../scripts/beta/http.mjs';

test('public presentation and dedicated auth routes do not expose local files or legacy endpoints',async()=>{
 let apiCalls=0;const config={origin:'http://127.0.0.1:0',frontend:''};
 config.origin='http://localhost:3001';const handle=betaNodeHandler({config,api:async()=>{apiCalls++;return new Response('not found',{status:404});}});
 const request=async(path,{method='GET',headers={}}={})=>{let result;await handle({url:path,method,headers:{host:'localhost:3001',...Object.fromEntries(Object.entries(headers).map(([k,v])=>[k.toLowerCase(),v]))}},{writeHead(status,headers){result={status,headers};},end(body){result.body=body;}});return new Response(result.body,{status:result.status,headers:result.headers});};
 {
  const get=request;
  const home=await (await get('/')).text();assert.match(home,/hero-film/);assert.doesNotMatch(home,/id="sign-in"|src="\/beta.js"/);assert.match(home,/href="#beta-access"/);
  for(const path of ['/sign-in','/sign-up','/workspace']){const res=await get(path);assert.equal(res.status,200);assert.match(await res.text(),/src="\/beta.js"/);}
  assert.equal(apiCalls,0);
  for(const path of ['/.env','/media/private.mp4','/outputs/romance/assets.json','/marks/not-a-brand.svg','/app.js'])assert.equal((await get(path)).status,404);
  const mark=await get('/marks/clerk.svg');assert.equal(mark.status,200);assert.match(mark.headers.get('content-type'),/image\/svg/);
  const video=await request('/media/coastal-hero.mp4',{headers:{Range:'bytes=0-31'}});assert.equal(video.status,206);assert.equal((await video.arrayBuffer()).byteLength,32);assert.match(video.headers.get('content-range'),/^bytes 0-31\//);
  const head=await request('/media/coastal-hero.mp4',{method:'HEAD'});assert.equal(head.status,200);assert.equal((await head.arrayBuffer()).byteLength,0);
  assert.equal((await request('/media/coastal-hero.mp4',{headers:{Range:'bytes=999999999-'}})).status,416);
 }
});


test('authentication CSP permits Clerk browser protection without exposing it on the public home',()=>{
 const policy=betaContentSecurityPolicy('https://auth.example.com',true);
 const directives=new Map(policy.split(';').map(part=>{const [key,...values]=part.trim().split(/\s+/);return [key,values];}));
 assert.ok(directives.get('script-src').includes('https://*.protect.clerk.com'));
 assert.ok(directives.get('frame-src').includes('https://*.protect.clerk.com'));
 assert.ok(directives.get('connect-src').includes('https://*.protect.clerk.com:*'));
 assert.ok(directives.get('script-src').includes('https://challenges.cloudflare.com'));
 assert.ok(directives.get('script-src').includes('https://auth.example.com'));
 assert.deepEqual(directives.get('object-src'),["'none'"]);
 assert.deepEqual(directives.get('frame-ancestors'),["'none'"]);
 assert.ok(!directives.get('script-src').includes("'unsafe-inline'"));
 assert.ok(!directives.get('script-src').includes("'unsafe-eval'"));
 assert.doesNotMatch(betaContentSecurityPolicy('https://auth.example.com',false),/clerk|cloudflare|auth\.example/);
});
