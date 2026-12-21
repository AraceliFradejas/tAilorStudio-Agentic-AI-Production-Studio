import {test} from 'node:test';import assert from 'node:assert/strict';
import {assessQuality} from '../scripts/agentic/quality.mjs';
import {changeDraft,renderDraftFields} from '../studio/agentic-edit.js';
test('las comprobaciones editoriales señalan indicaciones sonoras, ritmo y notas visuales vagas',()=>{
 const script=assessQuality('script',{scenes:[{narration:'Se escucha un suspiro tranquilo.',duration:5},{narration:'palabra '.repeat(30),duration:2}]});assert.ok(script.issues.some(i=>i.code==='sound_direction'));assert.ok(script.issues.some(i=>i.code==='narration_pace'));
 const visual=assessQuality('visual',{continuity:'biblia_visual',palette:'cálido',shots:[{prompt:'Una mesa',avoid:'no',camera:'frontal',light:'suave'}]});assert.ok(visual.issues.some(i=>i.code==='continuity_detail'));assert.ok(visual.issues.some(i=>i.code==='palette_detail'));assert.equal(visual.issues.length,6);
});
test('las correcciones concretas eliminan los avisos sin afirmar seguridad o calidad garantizadas',()=>{
 assert.deepEqual(assessQuality('visual',{continuity:'Mantener el mismo abrigo marfil y el pelo oscuro. Conservar luz cálida lateral y madera de roble en todos los planos.',palette:'Azul pizarra, ámbar y marfil',shots:[{prompt:'Una creadora adulta ficticia vista de espaldas dibuja junto a una ventana, con luz cálida lateral y una mesa de roble.',avoid:'Texto incrustado, logos y manos deformadas.',camera:'Plano medio a la altura de los ojos.',light:'Luz natural lateral suave desde la derecha.'}]}).issues,[]);
});
test('el editor conserva originales, admite listas y números y rechaza rutas ajenas',()=>{
 const original={name:'Demo',assumptions:['Ficticio'],scenes:[{narration:'Hola',duration:5}],shots:[{sceneIndex:0,prompt:'Una mesa'}]};const edited=changeDraft(original,'scenes.0.duration','6');assert.equal(original.scenes[0].duration,5);assert.equal(edited.scenes[0].duration,6);
 assert.deepEqual(changeDraft(original,'assumptions','Adulto\nFicticio',{lines:true}).assumptions,['Adulto','Ficticio']);
 for(const path of ['__proto__.polluted','constructor.prototype','shots.0.sceneIndex','scenes.5.duration','name.extra'])assert.throws(()=>changeDraft(original,path,'x'));
 assert.equal({}.polluted,undefined);
});
test('el formulario escapa contenido y no ofrece editar identificadores de plano',()=>{
 const html=renderDraftFields({name:'<img src=x onerror=alert(1)>',shots:[{sceneIndex:0,prompt:'Una mesa'}]});assert.ok(html.includes('&lt;img'));assert.ok(!html.includes('<img'));assert.ok(!html.includes('data-agentic-edit="shots.0.sceneIndex"'));assert.ok(html.includes('shots.0.prompt'));
});

test('la lectura JSON conserva caracteres UTF-8 divididos entre chunks y mantiene límites por operación',async()=>{
 const {Readable}=await import('node:stream');const {readJson}=await import('../scripts/briefing-api.mjs');
 const value={text:'Iluminación cálida y creación ficticia'},bytes=Buffer.from(JSON.stringify(value));
 const req=Readable.from([...bytes].map(byte=>Buffer.from([byte])));req.headers={'content-type':'application/json'};assert.deepEqual(await readJson(req),value);
 const large=Readable.from([Buffer.from(JSON.stringify({text:'x'.repeat(17000)}))]);large.headers={'content-type':'application/json'};await assert.rejects(readJson(large),e=>e.status===413);
 const allowed=Readable.from([Buffer.from(JSON.stringify({text:'x'.repeat(17000)}))]);allowed.headers={'content-type':'application/json'};assert.equal((await readJson(allowed,128000)).text.length,17000);
});
