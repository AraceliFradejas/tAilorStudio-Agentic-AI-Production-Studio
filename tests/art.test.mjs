import {test} from 'node:test';
import assert from 'node:assert/strict';
import {artSettings,imageInput,imagePrompt,validArt,validateImageDirection} from '../studio/art.js';
import {generateImageDirection} from '../scripts/art-api.mjs';
import {demoProject,isProject,loadProjects} from '../studio/model.js';
test('la ficha visual conserva sujeto, luz, óptica, foco y formato',()=>{
 const p=demoProject(),s=p.scenes[0];s.art={...artSettings(s),lighting:'Luz natural lateral suave',lens:'85 mm · Retrato y detalle',focus:'Foco selectivo en un detalle'};
 const input=imageInput(s,p),prompt=imagePrompt(input);
 for(const field of ['subject','lighting','lens','focus'])assert.ok(prompt.includes(input[field]));
 assert.ok(prompt.includes('horizontal 16:9'));assert.ok(prompt.includes('Sin texto'));
 assert.equal(isProject(p),true);assert.deepEqual(loadProjects({getItem:()=>JSON.stringify([p])})[0].scenes[0].art,s.art);
});
test('rechaza parámetros y respuestas de dirección visual inválidos',()=>{
 assert.equal(validArt(undefined),true);assert.equal(validArt({...artSettings({}),positionX:101}),false);
 assert.throws(()=>validateImageDirection({prompt:'corto',avoid:'',notes:''}));
});
test('el LLM local recibe las decisiones fotográficas sin llamar a generación de imágenes',async()=>{
 const p=demoProject(),input=imageInput(p.scenes[0],p),calls=[];
 const fakeFetch=async(url,options)=>{calls.push({url,options});return {ok:true,json:async()=>url.endsWith('/tags')?{models:[{name:'qwen-local'}]}:{message:{content:JSON.stringify({prompt:'Una imagen de estudio con luz lateral suave y encuadre frontal.',avoid:'Texto',notes:'Revisar el resultado.'})}}};};
 const result=await generateImageDirection({input,model:'qwen-local'},fakeFetch);assert.ok(result.prompt.length>20);assert.equal(calls.length,2);
 const body=JSON.parse(calls[1].options.body);assert.deepEqual(JSON.parse(body.messages[1].content),input);assert.equal(body.tools,undefined);assert.equal(calls[1].url,'http://127.0.0.1:11434/api/chat');
});

test('las escenas antiguas conservan los recursos al pasar del motor local a OpenAI',async()=>{
 const {artSettings,validArt}=await import('../studio/art.js');
 const old=artSettings({art:{provider:'local',assetId:'keep-image',fileName:'scene-old.png',videoJobId:'keep-video',prompt:'keep prompt'}});
 assert.equal(old.provider,'api');assert.equal(old.assetId,'keep-image');assert.equal(old.videoJobId,'keep-video');assert.equal(old.prompt,'keep prompt');
 assert.ok(validArt(old));assert.equal(artSettings({art:{provider:'gemini'}}).provider,'gemini');
});
