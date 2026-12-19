import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validBriefInput,validateProposal} from '../studio/briefing.js';
import {generateBrief,checkOrigin,listModels} from '../scripts/briefing-api.mjs';
const input={idea:'Presentar mi estudio creativo',audience:'Visitantes',tone:'Cálido',duration:15,locale:'es-ES',format:'16:9'};
const proposal={name:'Mi estudio',objective:'Presentar el estudio',audience:'Visitantes',musicPrompt:'Piano suave',assumptions:[],questions:[],scenes:[{title:'Bienvenidos',narration:'Un espacio para tus ideas.',duration:15,subject:'Tarjeta',action:'Se revela',style:'Editorial',camera:'Frontal',light:'Contraste alto'}]};
test('valida entradas y rechaza duraciones o ideas incompletas',()=>{
 assert.equal(validBriefInput(input),true);assert.equal(validBriefInput({...input,duration:1}),false);assert.equal(validBriefInput({...input,idea:'Hola'}),false);
});
test('valida cinco campos visuales y duración total; elimina propiedades externas',()=>{
 assert.deepEqual(validateProposal({...proposal,untrusted:'extra'},15),proposal);
 assert.throws(()=>validateProposal(proposal,30));
 assert.throws(()=>validateProposal({...proposal,scenes:[{...proposal.scenes[0],camera:null}]},15));
});
test('rechaza solicitudes de otros orígenes antes de usar el modelo',()=>{
 assert.doesNotThrow(()=>checkOrigin({headers:{host:'localhost:3000',origin:'http://localhost:3000'}}));
 assert.throws(()=>checkOrigin({headers:{host:'localhost:3000',origin:'https://example.com'}}));
 assert.throws(()=>checkOrigin({headers:{host:'example.com'}}));
});
test('genera con Ollama usando esquema y sin habilitar herramientas',async()=>{
 const calls=[];
 const fakeFetch=async(url,options)=>{calls.push({url,options});return {ok:true,json:async()=>url.endsWith('/tags')?{models:[{name:'local-model'}]}:{message:{content:JSON.stringify(proposal)}}};};
 const result=await generateBrief({input,model:'local-model'},fakeFetch);assert.deepEqual(result,proposal);
 const body=JSON.parse(calls[1].options.body);assert.equal(body.stream,false);assert.equal(body.tools,undefined);assert.equal(body.format.type,'object');assert.equal(body.messages.length,2);
});
test('no solicita un modelo que no esté instalado y no reintenta JSON inválido',async()=>{
 let count=0;
 const fakeFetch=async url=>{count++;return {ok:true,json:async()=>url.endsWith('/tags')?{models:[{name:'local-model'},{name:'remote:cloud'}]}:{message:{content:'invalid'}}};};
 assert.deepEqual(await listModels(fakeFetch),['local-model']);count=0;
 await assert.rejects(generateBrief({input,model:'unknown'},fakeFetch));assert.equal(count,1);count=0;
 await assert.rejects(generateBrief({input,model:'local-model'},fakeFetch));assert.equal(count,2);
});
