import {test} from 'node:test';
import assert from 'node:assert/strict';
import {demoProject} from '../studio/model.js';
import {proposeTiming,timingChanges} from '../studio/narration-timing.js';

test('la propuesta cubre la duración medida sin mutar el proyecto y conserva límites por escena',()=>{
 const p=demoProject(),before=JSON.stringify(p),plan=proposeTiming(p,11.44);
 assert.equal(plan.total,12);assert.equal(plan.rows[0].start,0);assert.equal(plan.rows.at(-1).end,12);
 assert.equal(JSON.stringify(p),before);assert.ok(plan.rows.every(r=>Number.isInteger(r.duration)&&r.duration>=1&&r.duration<=60));
 assert.ok(plan.rows[0].duration<plan.rows[1].duration);
});
test('rechaza audio no medido, guiones vacíos y duraciones inviables antes de editar',()=>{
 const p=demoProject();for(const n of [0,-1,NaN,Infinity,121])assert.throws(()=>proposeTiming(p,n));
 assert.throws(()=>proposeTiming(p,1),/asignar/);p.scenes[0].narration='   ';assert.throws(()=>proposeTiming(p,12),/locución a todas/);
});
test('una propuesta no se puede aplicar tras editar, reordenar o sustituir audio',()=>{
 for(const change of [p=>p.scenes[0].narration+=' otra palabra',p=>p.scenes.reverse(),p=>p.scenes[0].duration++]){
  const p=demoProject(),plan=proposeTiming(p,11.44);change(p);assert.throws(()=>timingChanges(p,plan,11.44),/han cambiado/);
 }
 const p=demoProject(),plan=proposeTiming(p,11.44);assert.throws(()=>timingChanges(p,plan,12),/han cambiado/);
});
test('las duraciones aplicables se recalculan sin confiar en filas manipuladas',()=>{
 const p=demoProject(),plan=proposeTiming(p,11.44),expected=plan.rows.map(r=>r.duration);plan.rows[0].duration=999;
 assert.deepEqual(timingChanges(p,plan,11.44),expected);
});
test('reparte textos desiguales sin superar 60 segundos ni perder la cola',()=>{
 const p=demoProject();p.scenes[0].narration='palabra '.repeat(500);p.scenes[1].narration='hola';p.scenes[2].narration='adiós';
 const plan=proposeTiming(p,119.7);assert.equal(plan.total,120);assert.equal(plan.rows[0].duration,60);assert.equal(plan.rows.at(-1).end,120);
});
test('conserva recursos, música y textos al proponer nuevos tiempos',()=>{
 const p=demoProject();p.audio={musicVolume:.2};p.scenes[0].art={videoJobId:'unchanged'};const before=structuredClone(p);
 proposeTiming(p,15);assert.deepEqual(p,before);
});

test('la interfaz exige confirmar, aplica y deshace sin cambiar el guion ni los recursos',async()=>{
 const {NarrationTiming}=await import('../studio/narration-timing-ui.js');
 const prior=globalThis.document;let confirmed=false;
 globalThis.document={addEventListener(){},querySelector(){return {checked:confirmed};}};
 try {
  const p=demoProject(),original=structuredClone(p),track={duration:11.44};let saves=0;
  const ui=new NarrationTiming({current:()=>p,mixer:{get:()=>track},stop(){},changed(){saves++;},refresh(){}});
  ui.action('propose');assert.equal(ui.state(p).proposal,undefined);assert.equal(saves,0);
  confirmed=true;ui.action('propose');ui.action('apply');assert.equal(p.scenes.reduce((n,s)=>n+s.duration,0),12);assert.equal(saves,1);
  ui.action('undo');assert.deepEqual(p,original);assert.equal(saves,2);
 } finally {globalThis.document=prior;}
});
test('la interfaz bloquea sustitución de pista y deshacer sobre cambios posteriores',async()=>{
 const {NarrationTiming}=await import('../studio/narration-timing-ui.js');const prior=globalThis.document;
 globalThis.document={addEventListener(){},querySelector(){return {checked:true};}};
 try {
  const p=demoProject();let track={duration:11.44},saves=0;
  const ui=new NarrationTiming({current:()=>p,mixer:{get:()=>track},stop(){},changed(){saves++;},refresh(){}});
  ui.action('propose');track={duration:11.44};ui.action('apply');assert.equal(saves,0);
  ui.action('propose');ui.action('apply');p.scenes.reverse();const before=structuredClone(p);
  ui.action('undo');assert.deepEqual(p,before);assert.equal(saves,1);
 } finally {globalThis.document=prior;}
});
