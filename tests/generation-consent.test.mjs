import {test} from 'node:test';
import assert from 'node:assert/strict';
import {demoProject} from '../studio/model.js';
import {artSettings} from '../studio/art.js';
import {imageGenerationRequest,videoConsentContext,videoGenerationRequest,recordRequestApproval,requestApproved,consumeRequestApproval,clearRequestApproval,defaultMotionPrompt} from '../studio/generation-consent.js';
function fixture(){const p=demoProject();p.scenes[0].art={...artSettings(p.scenes[0]),prompt:'An ivory paper star on a walnut table, soft light.',fileName:'scene-746c2fec-7c73-46ac-affa-2319abb6bb98.png',assetId:'local-a'};return p;}
test('la aprobación de imagen corresponde al contenido, proveedor, formato y atribución actuales',()=>{
 const p=fixture(),s=p.scenes[0],state={checkpoint:'one'},request=imageGenerationRequest(s,p,state),before=structuredClone(p);recordRequestApproval(state,'approvePaid',request,true);
 assert.equal(requestApproved(state,'approvePaid',imageGenerationRequest(s,p,state)),true);assert.deepEqual(p,before);
 for(const change of [p=>p.scenes[0].art.prompt+=' change',p=>p.scenes[0].art.avoid+=' logos',p=>p.scenes[0].art.provider='gemini',p=>p.format='9:16',p=>p.id=crypto.randomUUID(),p=>p.scenes[0].id=crypto.randomUUID()]){const next=structuredClone(p);change(next);assert.equal(requestApproved(state,'approvePaid',imageGenerationRequest(next.scenes[0],next,state)),false);}
 assert.equal(requestApproved(state,'approvePaid',imageGenerationRequest(s,p,{checkpoint:'two'})),false);
});
test('la aprobación de vídeo se invalida con otra imagen aplicada, acción o formato',()=>{
 const p=fixture(),s=p.scenes[0],state={motion:'sutil',prompt:'A slow push in.'};recordRequestApproval(state,'confirmed',videoConsentContext(s,p,state),true);
 assert.equal(requestApproved(state,'confirmed',videoConsentContext(s,p,state)),true);
 const other=structuredClone(s);other.art.assetId='local-b';assert.equal(requestApproved(state,'confirmed',videoConsentContext(other,p,state)),false);assert.equal(videoGenerationRequest(other,p,state).sourceImageJobId,videoGenerationRequest(s,p,state).sourceImageJobId);
 assert.equal(requestApproved(state,'confirmed',videoConsentContext(s,p,{...state,prompt:'Different action'})),false);assert.equal(requestApproved(state,'confirmed',videoConsentContext(s,{...p,format:'9:16'},state)),false);
 other.art.fileName='photo.png';assert.equal(videoGenerationRequest(other,p,state).sourceImageJobId,null);
});
test('la autorización se consume una sola vez y un booleano antiguo no autoriza solicitudes',()=>{
 const state={approvePaid:true},request={provider:'api',prompt:'reviewed'};assert.equal(consumeRequestApproval(state,'approvePaid',request),false);assert.equal(state.approvePaid,false);
 recordRequestApproval(state,'approvePaid',request,true);assert.equal(consumeRequestApproval(state,'approvePaid',request),true);assert.equal(consumeRequestApproval(state,'approvePaid',request),false);
 recordRequestApproval(state,'approvePaid',request,true);assert.equal(consumeRequestApproval(state,'approvePaid',{...request,prompt:'edited'}),false);assert.equal(state.approvePaid,false);
 recordRequestApproval(state,'approvePaid',request,true);clearRequestApproval(state,'approvePaid');assert.equal(state.approvedRequest,undefined);
});
test('el borrador de movimiento usa la dirección del plano sin inventar personas y respeta el límite',()=>{
 const prompt=defaultMotionPrompt({action:'La estrella empieza a brillar.',camera:'Plano detalle fijo.'});assert.match(prompt,/La estrella empieza a brillar/);assert.match(prompt,/Plano detalle fijo/);assert.doesNotMatch(prompt,/woman|colleague|breathing/i);
 assert.match(defaultMotionPrompt({},'en-US'),/source image/);assert.doesNotMatch(defaultMotionPrompt({}),/woman/);assert.ok(defaultMotionPrompt({action:'a'.repeat(3000),camera:'b'.repeat(3000)}).length<=1000);
});
