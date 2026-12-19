import {test} from 'node:test';
import assert from 'node:assert/strict';
import {LANGUAGE_KEY,UI_LANGUAGES,readLanguage,writeLanguage,normalizeLanguage,translateText,localize} from '../studio/i18n.js';

test('la interfaz admite solo castellano e inglés y usa castellano como alternativa',()=>{
 assert.deepEqual(UI_LANGUAGES.map(l=>l.id),['es','en']);
 assert.equal(normalizeLanguage('en'),'en');assert.equal(normalizeLanguage('fr'),'es');
 assert.equal(readLanguage({getItem:()=>null}),'es');
 assert.equal(readLanguage({getItem(){throw Error();}}),'es');
});
test('la preferencia de interfaz se guarda sin modificar el proyecto ni su idioma',()=>{
 const project={name:'Mi historia',locale:'es-ES',scenes:[{title:'Proyectos',narration:'Sin movimiento'}]};
 const storage=new Map([['tailorstudio.projects.v1',JSON.stringify(project)]]);
 const api={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)};
 const before=storage.get('tailorstudio.projects.v1');
 writeLanguage(api,'en');assert.equal(storage.get(LANGUAGE_KEY),'en');assert.equal(readLanguage(api),'en');
 assert.equal(storage.get('tailorstudio.projects.v1'),before);
 writeLanguage(api,'es');assert.equal(readLanguage(api),'es');assert.equal(storage.get('tailorstudio.projects.v1'),before);
 assert.equal(writeLanguage({setItem(){throw Error();}},'en'),'en');
});
test('los presupuestos traducidos mantienen importes, proveedores y condiciones',()=>{
 const consent='Autorizo enviar este prompt a Google Gemini para generar una imagen. Reserva de presupuesto: 0,50 USD por intento; no es una tarifa exacta.';
 const result=translateText(consent,'en');assert.ok(result.includes('Google Gemini'));assert.ok(result.includes('USD 0.50'));assert.ok(result.includes('not an exact price'));
 assert.equal(translateText(consent,'es'),consent);
 assert.ok(translateText('Comparar los dos modelos · 0,85 USD','en').includes('0.85'));
 assert.equal(translateText('Ir a escena 2: Mi historia','en'),'Go to scene 2: Mi historia');
 assert.equal(translateText('  ＋ Escena  ','en'),'  ＋ Scene  ');
 assert.equal(translateText('2 escenas','en'),'2 scenes');
});
test('localizar y volver a castellano preserva textos de usuario y valores de opciones',()=>{
 const previousDocument=globalThis.document,previousFilter=globalThis.NodeFilter;
 const fixed={nodeValue:'Proyectos',parentElement:{closest:()=>null,tagName:'BUTTON'}};
 const authored={nodeValue:'Proyectos',parentElement:{closest:()=>({}),tagName:'H3'}};
 const prompt={nodeValue:'Luz natural lateral suave',parentElement:{closest:()=>({}),tagName:'TEXTAREA'}};
 const optionAttrs=new Map();const option={closest:()=>null,tagName:'OPTION',hasAttribute:k=>optionAttrs.has(k),setAttribute:(k,v)=>optionAttrs.set(k,v),get textContent(){return optionText.nodeValue;}};
 const optionText={nodeValue:'Música propia',parentElement:option};
 const nodes=[fixed,authored,prompt,optionText];
 const root={querySelectorAll:()=>[]};
 globalThis.document={createTreeWalker(){let i=0;return {nextNode:()=>nodes[i++] || null};}};
 globalThis.NodeFilter={SHOW_TEXT:4};
 try{
  localize(root,'en');assert.equal(fixed.nodeValue,'Projects');assert.equal(authored.nodeValue,'Proyectos');assert.equal(prompt.nodeValue,'Luz natural lateral suave');
  assert.equal(optionText.nodeValue,'My own music');assert.equal(optionAttrs.get('value'),'Música propia');
  localize(root,'es');assert.equal(fixed.nodeValue,'Proyectos');assert.equal(optionText.nodeValue,'Música propia');assert.equal(authored.nodeValue,'Proyectos');
 }finally{if(previousDocument===undefined)delete globalThis.document;else globalThis.document=previousDocument;if(previousFilter===undefined)delete globalThis.NodeFilter;else globalThis.NodeFilter=previousFilter;}
});
