import {test} from 'node:test';
import assert from 'node:assert/strict';
import {watchMedia} from '../studio/agentic-media.js';
const flush=()=>new Promise(resolve=>setImmediate(resolve));
function setup(t){
 t.mock.timers.enable({apis:['setTimeout']});const previous=globalThis.document;
 const op={id:'operation',runId:'run',status:'submitted',kind:'image',scene:0,input:{},reservedCents:50,limitCents:100},s={run:{id:'run'},media:[op]},p={id:'project'};let replaced=0,refreshes=0;
 const article={replaceWith(){replaced++;}},flow={innerHTML:''},costs={innerHTML:'',querySelector:()=>null},root={dataset:{runId:'run'},querySelector:selector=>selector==='[data-media-cost]'?costs:article};
 globalThis.document={hidden:false,querySelector:selector=>selector==='[data-agentic-media-root]'?root:flow,createElement:()=>({innerHTML:'',content:{}})};
 t.after(()=>{globalThis.document=previous;t.mock.timers.reset();});
 const paths=[],ctx={h:{current:()=>p,refresh:()=>refreshes++},flow:state=>state.syncError?'stale':'updated',request:async path=>{paths.push(path);return path.endsWith('/media')?{operations:[op]}:{operation:{...op,status:'awaiting_review'}};}};
 return {p,s,ctx,flow,costs,paths,replaced:()=>replaced,refreshes:()=>refreshes};
}
test('la consulta automática solo usa lecturas y actualiza la tarjeta sin reconstruir formularios',async t=>{const f=setup(t);watchMedia(f.ctx,f.p,f.s);t.mock.timers.tick(4000);await flush();assert.deepEqual(f.paths,['runs/run/media','media/operation']);assert.equal(f.s.media[0].status,'awaiting_review');assert.equal(f.replaced(),1);assert.equal(f.refreshes(),0);assert.equal(f.s.mediaWatch,null);assert.equal(f.flow.innerHTML,'updated');assert.match(f.costs.innerHTML,/0.50 USD/);});
test('una respuesta de seguimiento anterior a una acción humana no sobrescribe la revisión',async t=>{const f=setup(t);let release;f.ctx.request=()=>new Promise(resolve=>release=resolve);watchMedia(f.ctx,f.p,f.s);t.mock.timers.tick(4000);f.s.mediaWatch=null;f.s.media[0]={...f.s.media[0],status:'accepted'};release({operations:[]});await flush();assert.equal(f.s.media[0].status,'accepted');assert.equal(f.replaced(),0);});
test('un fallo de consulta detiene el seguimiento y marca la información como no actualizada',async t=>{const f=setup(t);f.ctx.request=async()=>{throw new Error('offline');};watchMedia(f.ctx,f.p,f.s);t.mock.timers.tick(4000);await flush();assert.equal(f.s.syncError,true);assert.equal(f.s.mediaWatch,null);assert.equal(f.flow.innerHTML,'stale');assert.equal(f.s.media[0].status,'submitted');});
